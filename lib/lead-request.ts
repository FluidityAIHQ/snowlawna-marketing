// Apply the same limit to JSON, urlencoded and multipart submissions, including
// chunked requests with no Content-Length. Do this before parsing any form data.
const MAX_BODY_BYTES = 16 * 1024;

async function readBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return new Uint8Array(0);
  const bytes = new Uint8Array(MAX_BODY_BYTES);
  let used = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) return bytes.subarray(0, used);
      if (value.byteLength > MAX_BODY_BYTES - used) {
        await reader.cancel().catch(() => {});
        return null;
      }
      bytes.set(value, used);
      used += value.byteLength;
    }
  } finally {
    reader.releaseLock();
  }
}

function error(status: number, message: string) {
  return Response.json({ ok: false, error: message }, { status });
}

export async function readLeadRequest(request: Request) {
  // Block submissions from other websites. Direct API clients can omit Origin.
  const origin = request.headers.get("origin");
  // Next can normalise the request URL to localhost even on a 127.0.0.1 host.
  const url = new URL(request.url);
  const host = request.headers.get("host") || url.host;
  if (request.headers.get("sec-fetch-site") === "cross-site" ||
      (origin !== null && origin !== `${url.protocol}//${host}`)) {
    return error(403, "Please use the form on our website.");
  }

  const contentType = request.headers.get("content-type") ?? "";
  const type = contentType.split(";")[0].trim().toLowerCase();
  const isForm = type === "application/x-www-form-urlencoded" || type === "multipart/form-data";
  if (!isForm && type !== "application/json") return error(415, "Send the lead as JSON or form data.");

  const tooLarge = () => error(413, "That request is too large.");
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return tooLarge();
  try {
    const bytes = await readBody(request);
    if (!bytes) return tooLarge();
    const body = new Response(bytes, { headers: { "Content-Type": contentType } });
    if (isForm) {
      const form = await body.formData();
      const raw = { ...Object.fromEntries(form.entries()), services: form.getAll("services") };
      return { isForm, raw: raw as Record<string, unknown> };
    }
    const raw: unknown = await body.json();
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      return { isForm, raw: raw as Record<string, unknown> };
    }
  } catch {
    // Never include customer data or parser errors in the response or logs.
  }
  return error(400, "We couldn't read that request.");
}
