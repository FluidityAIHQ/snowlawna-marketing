import { NextResponse } from "next/server";
import { isLeadIntent, validateLead } from "@/lib/lead-schema";
import { saveLead } from "@/lib/leads";
import { rateLimit } from "@/lib/rate-limit";
import { readLeadRequest } from "@/lib/lead-request";

const RATE_LIMIT = { limit: 5, windowMs: 10 * 60 * 1000 };

function clientKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || request.headers.get("x-real-ip") || "unknown";
}

/**
 * Accepts leads from the site's forms.
 * - JSON (the enhanced form): 201 `{ ok, id }`, 422 `{ ok: false, errors }`, 429 when rate limited.
 * - Form posts (the same form without JavaScript): 303 redirect to /thanks, or back to /contact.
 */
export async function POST(request: Request) {
  const parsed = await readLeadRequest(request);
  if (parsed instanceof Response) return parsed;
  const { raw, isForm } = parsed;
  const intent = isLeadIntent(raw.intent) ? raw.intent : "demo";
  // Relative locations preserve the public host behind a reverse proxy.
  const redirect = (location: string) => new Response(null, { status: 303, headers: { Location: location } });
  const backToForm = (error: string) => redirect(`/contact?intent=${intent}&error=${error}#lead-form`);

  const limited = rateLimit(clientKey(request), RATE_LIMIT);
  if (!limited.ok) {
    if (isForm) return backToForm("rate");
    return NextResponse.json(
      { ok: false, error: "Too many submissions. Please try again in a few minutes." },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSeconds) } },
    );
  }

  // Honeypot: the "website" field is hidden from people, so anything in it came from a bot.
  // Answer as if it worked so the bot has nothing to learn from.
  const isBot = raw.website != null && (typeof raw.website !== "string" || raw.website.trim() !== "");

  const result = validateLead(raw);
  if (!result.ok && !isBot) {
    if (isForm) return backToForm("invalid");
    return NextResponse.json({ ok: false, errors: result.errors }, { status: 422 });
  }

  let id: string;
  try {
    id = result.ok && !isBot ? (await saveLead(result.lead)).id : crypto.randomUUID();
  } catch {
    console.error("[leads] persistence unavailable");
    if (isForm) return backToForm("storage");
    return NextResponse.json(
      { ok: false, error: "We couldn't save your request. Please try again shortly." },
      { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "30" } },
    );
  }

  if (isForm) return redirect(`/thanks?intent=${intent}`);
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
