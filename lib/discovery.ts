import { headers } from "next/headers";
import { site } from "@/lib/site";

// Only the crawler endpoints need the incoming domain. Keep the landing pages
// static and never reflect an arbitrary Host header in generated URLs.
export async function discoveryOrigin() {
  const host = (await headers()).get("host")?.toLowerCase().split(":")[0];
  if (host === "snowlawna.ca" || host === "www.snowlawna.ca") {
    return "https://snowlawna.ca";
  }
  return site.url;
}
