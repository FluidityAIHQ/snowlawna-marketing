import type { Metadata } from "next";
import { Check } from "lucide-react";
import { ButtonLink, DemoAppLink } from "@/components/ui/button";
import { intentCopy, isLeadIntent } from "@/lib/lead-schema";
import { site } from "@/lib/site";
import "@/components/support.css";

// Landing page for the lead form when it's submitted without JavaScript.
export const metadata: Metadata = {
  title: "Thanks",
  robots: { index: false },
};

export default async function ThanksPage({ searchParams }: PageProps<"/thanks">) {
  const { intent } = await searchParams;
  const value = isLeadIntent(intent) ? intent : "demo";

  return (
    <section aria-labelledby="thanks-title" className="sl-outcome wrap">
      <Check aria-hidden className="sl-received mb-5 size-14 text-spruce" strokeWidth={2.4} />
      <h1 id="thanks-title" className="sl-page-title anim-rise">
        {intentCopy[value].successTitle}
      </h1>
      <p className="sl-page-summary">{intentCopy[value].success}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <DemoAppLink href={site.demoAppUrl + "/signup"} variant="primary" size="lg">
          Start free trial
        </DemoAppLink>
        <ButtonLink href="/" variant="secondary" size="lg">
          Back to the homepage
        </ButtonLink>
      </div>
    </section>
  );
}
