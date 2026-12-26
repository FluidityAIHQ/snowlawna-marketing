import type { MetadataRoute } from "next";
import { guides } from "@/lib/guides";
import { contact, home, pageUrl, pricing, privacy, regions, terms } from "@/lib/search";

export default function sitemap(): MetadataRoute.Sitemap {
  return [home, ...guides, pricing, contact, privacy, terms].map(({ path }) => ({
    url: pageUrl(path),
    alternates: { languages: regions(path) },
  }));
}
