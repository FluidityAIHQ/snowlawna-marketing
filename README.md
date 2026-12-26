# Snowlawna marketing site

The public website for **Snowlawna**, lawn and snow operations software: dispatch, live maps,
satellite measure-to-quote, seasonal contracts and multi-company branding.

It includes a landing page, contact, privacy and terms pages, a lead endpoint for "Book a demo",
and "Contact sales", and generated social images. The product itself lives in a
separate app; this site links to the app at <https://app.snowlawna.com> and has no runtime
dependency on it.

**Stack:** Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 ·
`lucide-react` icons. No animation library: motion is CSS plus a single IntersectionObserver.

## Run locally

Requires Node.js 20.9 or newer (22 LTS recommended).

```sh
npm install
npm run dev          # http://localhost:3000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build (also type-checks) |
| `npm start` | Serve the production build |
| `npm run lint` | ESLint (flat config, `eslint-config-next`) |
| `npm run typecheck` | Generates route types (`next typegen`), then `tsc --noEmit` |

Archivo and IBM Plex Mono load from app/fonts. The local build includes the fonts and their licences. Photography is documented in ASSETS.md.

## Deploy to Vercel

1. Push this repository to GitHub.
2. In Vercel, choose **Add New → Project** and import the repository. The framework preset is
   **Next.js**; keep the default build command (`npm run build`), output settings and install
   command.
3. Add the required production storage variables below (**Settings → Environment Variables**).
4. Deploy. Every push to the default branch deploys to production; other branches get preview URLs.

With the Vercel CLI instead: `npx vercel` for a preview, `npx vercel --prod` for production.

Set `NEXT_PUBLIC_SITE_URL=https://snowlawna.com` for production. Both domains serve the
same English pages. Vercel routes Canadian visits to .ca and US visits to .com.
Every public page identifies the preferred .com URL and its regional alternatives.
Each domain serves its own robots.txt and sitemap with matching regional URLs.
Use `npm run check:search -- https://snowlawna.ca` in Canada, or the .com host in the US.
For local checks build and start with that same environment variable and pass the local origin.
The test checks anonymous HTML without executing client scripts.

### Environment variables

Production storage credentials are required; see `.env.example`.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for metadata, OG images, robots and sitemap |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Shown on `/contact`, and offered as a prefilled `mailto:` if a form submission fails. Defaults to team@fluidityai.com |
| `SUPABASE_URL` | Supabase project URL for durable lead storage |
| `SUPABASE_SECRET_KEY` | Server-only production storage credential |
| `LEADS_FILE` | Local-development JSONL file only |

## Leads: `/api/leads`

The lead form (home page `#get-started` and `/contact`) supports two intents: `demo`
and `contact`. The browser and the server validate with the same code (`lib/lead-schema.ts`).

- **JSON** (the form, with JavaScript): `201 { ok, id }`, `422 { ok: false, errors }` with
  per-field messages, `429` with `Retry-After` when rate limited, `413`/`415`/`400` for oversized,
  non-JSON/form or unreadable bodies.
- **Form posts** (the same form without JavaScript): `303` redirect to `/thanks?intent=…`, or back
  to `/contact?error=invalid|rate|storage`.
- **Spam:** a hidden honeypot field (`website`). Bots that fill it get a normal success response,
  but nothing is stored. There's also a best-effort limit of 5 submissions per IP per 10 minutes,
  kept in memory per server instance. The endpoint rejects foreign browser origins (403)
  and enforces a 16 KiB body limit for all submission formats, including streamed requests.

```sh
curl -X POST http://localhost:3000/api/leads -H 'Content-Type: application/json' \
  -d '{"intent":"demo","name":"Jordan Tremblay","email":"jordan@example.com","company":"Northline Snow Co.","fleetSize":"4-10","services":["snow"]}'
```

### Production storage

Production requires `SUPABASE_URL` and the server-only `SUPABASE_SECRET_KEY`.
Apply `durable_marketing_leads` from the Snowlawna application repository before deploying.
The `marketing_leads` table has RLS enabled and no browser-access policies. The website
inserts via the server only and waits for Supabase confirmation before answering 201.

Database or network failure answers 503 (or redirects a non-JavaScript form back with an
error). There is no production fallback to `/tmp` or runtime logs. Customer details are
not logged.

### Sales follow-up

The application repository's `marketing_lead_alerts` migration queues new enquiries when
Supabase saves them. The dashboard's five-minute job sends an internal digest of queued
enquiries using its existing email configuration. The marketing site needs no mail credentials.
Keep the alert recipient and any mail credentials in the dashboard project only.

Review `marketing_leads` in the Supabase table editor, newest first, and reply directly to
the requester. Existing rows from before the migration do not generate alerts. If a digest
does not arrive, check the table, dashboard jobs and mail delivery status before asking a
visitor to resubmit. A successful form submission records a request. It does not reserve
a meeting time, send an automated reply or create a trial workspace. The separate **Start
free trial** link opens the dashboard signup page.

Without database credentials, local development uses `.data/leads.jsonl` (or `LEADS_FILE`).
A partial configuration fails instead of silently switching storage.

Run `npm test`, `npm run lint`, `npm run typecheck`, and `npm run build` before deployment.

## Local design preview

The seasonal homepage and supporting pages share the navigation and footer. Winter and summer switch on demand. The interactive tour runs once per play and pauses on interaction. Its edits live in React state until reset or reload. Route locations and property images are illustrative, and dispatch actions cannot contact drivers. The map comparison supports pointer, touch and keyboard input.

The calculator and FAQ share the monthly rates in lib/content.ts. Transaction fees appear separately. Placeholder testimonials are omitted. The privacy and terms text retains its draft status.

Global tokens live in app/globals.css. The seasonal photography, layout, responsive styles, scroll effects and extended palette live in app/seasonal.css. Form and supporting page styles live in components/support.css. Motion respects the system preference for reduced motion.

## Project structure

```
app/
  page.tsx              Landing page (hero → tour → features → how it works → branding
                        → testimonials → pricing → FAQ → get started)
  contact/  thanks/  privacy/  terms/  not-found.tsx
  api/leads/route.ts    Lead endpoint (JSON + no-JS form posts)
  opengraph-image.tsx  apple-icon.tsx  icon.svg  robots.ts  sitemap.ts
  globals.css           Tokens, utilities, motion
components/
  home/                 Landing page sections
  demo/                 Interactive Dispatch, Routes, Contracts and Quotes with shared sample records
  illustrations/        Property scene, its winter and summer comparison, and street
                        map, as SVG
  brand/logo.tsx        Mark and wordmark
  lead-form.tsx  intent-link.tsx  site-header.tsx  site-footer.tsx  …
lib/
  site.ts               URLs and site constants
  content.ts            FAQ and monthly pricing
  lead-schema.ts        Lead validation shared by client and server
  lead-request.ts       Server-side origin, request format and size checks
  leads.ts              Lead storage for local and production modes
  rate-limit.ts  sample-quote.ts  og-art.ts
public/brand/           Logo SVGs
assets/fonts/           Static Archivo TTFs for OG images (OFL)
```
