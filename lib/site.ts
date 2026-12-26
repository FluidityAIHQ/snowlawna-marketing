const configuredUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const site = {
  name: "Snowlawna",
  tagline: "Two seasons. One operation.",
  description:
    "Snowlawna helps snow removal and lawn care crews measure properties, send seasonal quotes, manage contracts and dispatch trucks. Try it free for 14 days.",
  url: configuredUrl.replace(/\/+$/, ""),
  loginUrl: "https://app.snowlawna.com/login",
  demoAppUrl: "https://app.snowlawna.com",
  // Optional. When set, the contact page lists it and failed form posts offer a mailto: fallback.
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "team@fluidityai.com",
} as const;

export const mainNav = [
  { label: "Product", href: "/#product" },
  { label: "Features", href: "/#features" },
  { label: "Pricing", href: "/#pricing" },
  { label: "FAQ", href: "/#faq" },
  { label: "Contact", href: "/contact" },
] as const;
