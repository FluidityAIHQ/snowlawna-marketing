import { TourTabs } from "@/components/home/tour-tabs";
import { AppFrame } from "@/components/mockups/app-frame";
import { ContractsPanel, DispatchPanel, MapPanel, MeasurePanel } from "@/components/mockups/panels";

export function ProductTour() {
  return (
    <section id="product" aria-labelledby="product-title" className="page-gutter tour-block">
      <div data-reveal>
        <TourTabs
          panels={[
            <AppFrame key="dispatch" path="/operations/dispatch" active="dispatch" section="Operations" title="Dispatch">
              <DispatchPanel />
            </AppFrame>,
            <AppFrame key="map" path="/operations/map" active="map" section="Operations" title="Live map">
              <MapPanel />
            </AppFrame>,
            <AppFrame key="contracts" path="/contracts" active="contracts" section="Sales" title="Contracts">
              <ContractsPanel />
            </AppFrame>,
            <AppFrame key="quotations" path="/quotations/new" active="quotations" section="Sales · Quotations" title="New measure">
              <MeasurePanel />
            </AppFrame>,
          ]}
        />
      </div>
    </section>
  );
}
