import Link from "next/link";
import { ArrowUpRight, MoveHorizontal } from "lucide-react";
import { SeasonSplit } from "./season-split";

const steps = [
  ["Measure the property", "Find the address on the satellite map. Trace the driveway, walkways and lawn to calculate the areas."],
  ["Send one link", "Share a quote with your logo, the marked-up property and a price for each service."],
  ["Put the work on a route", "Once payment is confirmed, the contract becomes active. Assign the property to a crew for the season."],
];

export function Workflow() {
  return (
    <section id="how-it-works" className="property-strip page-gutter" aria-labelledby="process-title">
      <div className="process-copy" data-reveal>
        <p className="section-tag">How it works</p>
        <h2 id="process-title" className="display-title">One address.<br />Two seasons of work.</h2>
        <ol>
          {steps.map(([title, detail]) => (
            <li key={title}>
              <h3>{title}</h3>
              <p>{detail}</p>
            </li>
          ))}
        </ol>
        <Link className="text-link" href="/property-measurement">See a measured quote <ArrowUpRight size={17} aria-hidden /></Link>
      </div>
      <figure data-reveal>
        <SeasonSplit />
        <figcaption><MoveHorizontal size={17} aria-hidden /> Drag to compare winter and summer</figcaption>
      </figure>
    </section>
  );
}
