import { TourTabs } from "@/components/home/tour-tabs";

export function ProductTour() {
  return (
    <section id="product" aria-labelledby="product-title" className="page-gutter tour-block">
      <div data-reveal>
        <TourTabs />
      </div>
    </section>
  );
}
