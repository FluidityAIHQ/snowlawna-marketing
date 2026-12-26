import type { MetadataRoute } from "next";
import { discoveryOrigin } from "@/lib/discovery";
import { guides } from "@/lib/guides";
import { contact, home, pricing, privacy, regions, terms } from "@/lib/search";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const origin = await discoveryOrigin();
  return [home, ...guides, pricing, contact, privacy, terms].map(({ path }) => ({
    url: new URL(path, origin).href,
    alternates: { languages: regions(path) },
  }));
}
