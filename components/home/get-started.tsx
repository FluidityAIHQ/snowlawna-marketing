import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { LeadForm } from "@/components/lead-form";
import { site } from "@/lib/site";

export function GetStarted() {
  return (
    <section id="get-started" aria-labelledby="get-started-title" className="page-gutter invitation">
      <Image unoptimized fill src="/hero/hero-snowfall-poster.jpg" alt="" />
      <div data-reveal>
        <p className="section-tag">Book a demo</p>
        <h2 className="display-title" id="get-started-title">Bring us <br />an address.</h2>
        <p>We’ll measure one of your properties together, build a quote and show you how to get it on a crew’s route.</p>
        <a className="text-link" href={site.demoAppUrl + "/signup"}>Or start a free trial <ArrowRight size={17} aria-hidden /></a>
      </div>
      <div data-reveal id="lead-form" data-anchor>
        <LeadForm />
      </div>
    </section>
  );
}
