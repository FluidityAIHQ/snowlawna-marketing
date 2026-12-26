import { guides } from "@/lib/guides";
import { contact, home, pageUrl, pricing, privacy, terms, type SearchPage } from "@/lib/search";
import { site } from "@/lib/site";

export const dynamic = "force-static";

const entry = ({ path, title, description }: SearchPage) =>
  `- [${title}](${pageUrl(path)}) — ${description}`;

// A compact reading list for tools that request plain text. The public pages
// remain the original source for each answer and the XML sitemap for crawling.
export function GET() {
  const index = [
    "# " + site.name,
    "> " + site.description,
    "## Software",
    [home, ...guides].map(entry).join("\n"),
    "## Subscription and demos",
    [pricing, contact].map(entry).join("\n"),
    "## Optional",
    [privacy, terms].map(entry).join("\n"),
  ];
  return new Response(index.join("\n\n") + "\n", {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
