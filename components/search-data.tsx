import { monthlyCost, priceSummary } from "@/lib/content";
import { pageUrl, type SearchPage } from "@/lib/search";
import { site } from "@/lib/site";

type Question = { question: string; answer: string };
type Props = {
  page: SearchPage;
  questions?: ReadonlyArray<Question>;
};

const publisher = { "@id": pageUrl("/#organization") };
const website = { "@id": pageUrl("/#website") };
const software = { "@id": pageUrl("/#software") };

export function SearchData({ page, questions }: Props) {
  const url = pageUrl(page.path);
  const isHome = page.path === "/";
  const isProduct = isHome || page.path === "/pricing";
  const breadcrumbs = { "@id": url + "#breadcrumbs" };
  const webpage = { "@id": url + "#page" };

  const graph: object[] = [
    {
      ...publisher,
      "@type": "Organization",
      name: site.name,
      legalName: "17673108 Canada Inc.",
      url: pageUrl("/"),
      logo: pageUrl("/apple-icon"),
      contactPoint: { "@type": "ContactPoint", contactType: "sales", url: pageUrl("/contact") },
    },
    {
      ...website,
      "@type": "WebSite",
      url: pageUrl("/"), name: site.name, publisher, inLanguage: "en",
    },
    {
      ...webpage,
      "@type": page.path === "/contact" ? "ContactPage" : "WebPage",
      url, name: page.title, description: page.description, inLanguage: "en",
      isPartOf: website, publisher,
      ...(isHome ? { mainEntity: software } : { breadcrumb: breadcrumbs }),
      ...(!["/contact", "/privacy", "/terms"].includes(page.path) && { about: software }),
      ...(questions && { hasPart: { "@id": url + "#faq" } }),
    },
  ];

  if (!isHome) graph.push({
    ...breadcrumbs,
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: site.name, item: pageUrl("/") },
      { "@type": "ListItem", position: 2, name: page.title, item: url },
    ],
  });

  if (isProduct) graph.push({
    ...software,
    "@type": "SoftwareApplication",
    name: site.name, url: pageUrl("/"), description: site.description, publisher,
    operatingSystem: "Web", applicationCategory: "BusinessApplication",
    inLanguage: ["en", "fr-CA"],
    featureList: [
      "Satellite property measurement", "Seasonal quotes", "Contract management",
      "Crew dispatch", "Route maps",
    ],
    offers: {
      "@type": "Offer", url: pageUrl("/pricing"),
      name: "Monthly workspace with one truck or driver licence",
      description: priceSummary, price: monthlyCost(1), priceCurrency: "CAD",
      priceSpecification: {
        "@type": "UnitPriceSpecification", price: monthlyCost(1),
        priceCurrency: "CAD", billingDuration: "P1M",
      },
    },
  });

  if (questions?.length) graph.push({
    "@type": "FAQPage",
    "@id": url + "#faq",
    isPartOf: webpage,
    mainEntity: questions.map(({ question, answer }) => ({
      "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer },
    })),
  });

  const data = { "@context": "https://schema.org", "@graph": graph };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
