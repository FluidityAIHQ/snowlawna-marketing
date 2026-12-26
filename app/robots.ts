import type { MetadataRoute } from "next";
import { discoveryOrigin } from "@/lib/discovery";

export default async function robots(): Promise<MetadataRoute.Robots> {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${await discoveryOrigin()}/sitemap.xml`,
  };
}
