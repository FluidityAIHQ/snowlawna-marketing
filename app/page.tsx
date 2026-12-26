import { SearchData } from "@/components/search-data";
import { faqs } from "@/lib/content";
import { home, pageMetadata } from "@/lib/search";
import { Faq } from "@/components/home/faq";
import { FeatureGrid } from "@/components/home/feature-grid";
import { GetStarted } from "@/components/home/get-started";
import { Hero } from "@/components/home/hero";
import { Pricing } from "@/components/home/pricing";
import { ProductTour } from "@/components/home/product-tour";
import { Workflow } from "@/components/home/workflow";

export const metadata = pageMetadata(home);

export default function HomePage() {
  return (
    <>
      <SearchData page={home} questions={faqs} />
      <Hero />
      <ProductTour />
      <Workflow />
      <FeatureGrid />
      <Pricing />
      <Faq />
      <GetStarted />
    </>
  );
}
