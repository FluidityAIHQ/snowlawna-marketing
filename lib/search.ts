import type { Metadata } from "next";
import { priceSummary } from "@/lib/content";
import { site } from "@/lib/site";

export type SearchPage = {
  path: string;
  title: string;
  description: string;
};

export const home = {
  path: "/",
  title: "Snow Removal & Lawn Care Software",
  description: site.description,
};

export const pricing = {
  path: "/pricing",
  title: "Pricing & Fleet Cost Calculator",
  description: priceSummary,
};

export const contact = {
  path: "/contact",
  title: "Book a Demo or Contact Sales",
  description: "Bring a property to a Snowlawna demo. See how to measure it, build a seasonal quote and dispatch a crew, or ask our team about pricing and setup.",
};

export const privacy = {
  path: "/privacy",
  title: "Website Privacy Policy",
  description: "Learn what information the Snowlawna website collects when you request a demo or contact us, how we use it and how to ask about your data.",
};

export const terms = {
  path: "/terms",
  title: "Website Terms of Use",
  description: "Read the terms for using the Snowlawna website, including its pricing examples and product information. Find the separate terms for the app.",
};

export function pageUrl(path: string) {
  return new URL(path, site.url).href;
}

// The two domains serve identical English content. Vercel routes Canadian visits
// to .ca and US visits to .com. Use one preferred URL and reciprocal regional links.
export function regions(path: string) {
  if (site.url !== "https://snowlawna.com") return undefined;
  return {
    "en-CA": new URL(path, "https://snowlawna.ca").href,
    "en-US": pageUrl(path),
    "x-default": pageUrl(path),
  };
}

export function pageMetadata({ path, title, description }: SearchPage): Metadata {
  const url = pageUrl(path);
  const fullTitle = path === "/" ? `${site.name} | ${title}` : `${title} | ${site.name}`;
  const images = [{
    url: pageUrl("/opengraph-image"),
    width: 1200,
    height: 630,
    alt: "Snowlawna · Snow removal and lawn care software",
  }];
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url, languages: regions(path) },
    openGraph: {
      type: "website", siteName: site.name, locale: "en_CA", alternateLocale: "en_US",
      url, title: fullTitle, description, images,
    },
    twitter: { card: "summary_large_image", title: fullTitle, description, images },
  };
}
