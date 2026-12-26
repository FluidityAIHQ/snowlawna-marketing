// Run against a production-configured build or the regional host for your location.
// Read only the supplied origin, even when testing the .com canonicals on localhost.
import assert from "node:assert/strict";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3087").origin;
const globalSite = "https://snowlawna.com";
const canada = "https://snowlawna.ca";
const sitemapOrigin = origin === canada ? canada : globalSite;
const unique = { title: new Set(), description: new Set() };
const linked = new Set(["/"]);

async function get(path) {
  const response = await fetch(origin + path, { redirect: "manual", signal: AbortSignal.timeout(15000) });
  assert.equal(response.status, 200, `${path} returned ${response.status} on ${origin}`);
  if (path !== "/thanks") assert.doesNotMatch(response.headers.get("x-robots-tag") ?? "", /noindex|\bnone\b/i, path);
  return response.text();
}

// Parse the quoted attributes emitted by Next without depending on their order.
const attrs = tag => Object.fromEntries([...tag.matchAll(/([\w:-]+)=(["'])(.*?)\2/g)].map(([, k, , v]) => [k.toLowerCase(), v]));
const tags = (html, name) => (html.match(new RegExp(`<${name}\\b[^>]*>`, "gi")) ?? []).map(attrs);
const clean = text => text.replace(/<[^>]*>/g, "").replace(/&(?:#x27|#39|apos);/gi, "'")
  .replaceAll("&quot;", '"').replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();

const robots = await get("/robots.txt");
assert.match(robots, /^user-agent:\s*\*\s*\nallow:\s*\/\s*$/im);
assert.doesNotMatch(robots, /^disallow:\s*\/\s*$/im);
assert.ok(robots.includes("Sitemap: " + sitemapOrigin + "/sitemap.xml"), "Sitemap host must match this site");
assert.ok(tags(await get("/thanks"), "meta").some(m => m.name === "robots" && /noindex/i.test(m.content)), "/thanks needs noindex");

const index = await get("/llms.txt");
const sitemap = await get("/sitemap.xml");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc.trim()));
const paths = new Set(urls.map(url => url.pathname));
assert.ok(paths.has("/") && !paths.has("/thanks") && paths.size === urls.length, "Check sitemap paths");

for (const url of urls) {
  const path = url.pathname;
  assert.equal(url.href, sitemapOrigin + path, `Unexpected sitemap host for ${url}`);
  const canonical = globalSite + path;
  assert.ok(index.includes("(" + canonical + ")"), `Missing index link for ${url}`);
  const raw = await get(path);
  const html = raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const links = tags(html, "link");
  const meta = tags(html, "meta");
  const property = key => meta.filter(m => (m.property ?? m.name) === key).map(m => m.content);
  const checkUrl = (values, expected, label) => {
    assert.deepEqual(values.map(value => new URL(value).href), [expected], `${path} ${label}`);
  };
  checkUrl(links.filter(l => l.rel === "canonical").map(l => l.href), canonical, "canonical");
  checkUrl(property("og:url"), canonical, "og:url");
  assert.match(property("og:image")[0] ?? "", /^https:\/\/.+/, `${path} og:image`);
  for (const [lang, host] of [["en-CA", canada], ["en-US", globalSite], ["x-default", globalSite]]) {
    checkUrl(links.filter(l => l.rel === "alternate" && l.hreflang === lang).map(l => l.href), host + path, lang);
  }
  assert.doesNotMatch([...property("robots"), ...property("googlebot")].join(), /noindex|\bnone\b/i, path);
  assert.equal(tags(html, "h1").length, 1, `${path} h1 count`);
  const titles = [...html.matchAll(/<title>(.*?)<\/title>/gi)].map(match => match[1]);
  for (const [name, values] of Object.entries({ title: titles, description: property("description") })) {
    assert.equal(values.length, 1, `${path} ${name} count`);
    const value = clean(values[0]);
    assert.ok(value && !unique[name].has(value), `${path} missing or duplicate ${name}`);
    unique[name].add(value);
  }

  const graph = [...raw.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
    .filter(([, tag]) => attrs(tag).type === "application/ld+json")
    .flatMap(([, , body]) => JSON.parse(body)["@graph"] ?? []);
  const entity = type => graph.find(node => [node["@type"]].flat().includes(type));
  assert.ok(entity("WebPage") || entity("ContactPage"), `${path} missing page schema`);
  if (path === "/" || path === "/pricing") {
    const offer = entity("SoftwareApplication")?.offers;
    assert.equal(offer?.priceCurrency, "CAD");
    assert.equal(offer.price, 128);
    assert.match(clean(html), /C\$128 per month/);
  }
  if (path === "/" || /id="faq"/.test(html)) {
    const faq = html.match(/<section\b[^>]*id="faq"[^>]*>([\s\S]*?)<\/section>/i)?.[1] ?? "";
    const questions = [...faq.matchAll(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi)].map(([, q]) => clean(q));
    assert.ok(questions.length, "No server-rendered questions");
    assert.deepEqual(entity("FAQPage")?.mainEntity.map(q => clean(q.name)).sort(), questions.sort(), "FAQ schema mismatch");
    const answers = [...faq.matchAll(/<details\b[^>]*>[\s\S]*?<p>([\s\S]*?)<\/p>/gi)].map(([, a]) => clean(a));
    assert.deepEqual(entity("FAQPage").mainEntity.map(q => clean(q.acceptedAnswer.text)), answers, path + " FAQ answers");
  }
  if (path === "/") {
    for (const { href } of tags(html, "a")) {
      const link = new URL(href, origin);
      if ([origin, globalSite, canada].includes(link.origin)) linked.add(link.pathname);
    }
  }
}
for (const path of paths) assert.ok(linked.has(path), `Homepage needs a link to ${path}`);
console.log(`Search checks passed for ${paths.size} public pages at ${origin}`);
