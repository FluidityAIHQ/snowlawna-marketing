import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { LeadForm } from "@/components/lead-form";
import { isLeadIntent } from "@/lib/lead-schema";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Book a Snowlawna demo or ask the team a question.",
  alternates: { canonical: "/contact" },
};

const NOTICES: Record<string, string> = {
  storage: "We couldn't save your request. Please try again shortly.",
  invalid: "Some details were missing or didn't look right. Please check the form and try again.",
  rate: "We've received several messages from your connection. Please wait a few minutes and try again.",
};

export default async function ContactPage({ searchParams }: PageProps<"/contact">) {
  const params = await searchParams;
  const intent = isLeadIntent(params.intent) ? params.intent : "contact";
  const notice = typeof params.error === "string" ? NOTICES[params.error] : undefined;

  return (
    <section aria-labelledby="contact-title" className="sl-contact wrap">
      <div className="sl-contact-copy anim-rise">
        <p className="eyebrow">Contact</p>
        <h1 id="contact-title" className="sl-page-title">
          Talk to the Snowlawna team.
        </h1>
        <p className="sl-page-summary">
          Bring a property to a live demo and we’ll measure it and build a quote together. Or ask us about pricing,
          your fleet or how to get started. We’ll reply by email.
        </p>
        {site.contactEmail && (
          <a className="sl-email" href={`mailto:${site.contactEmail}`}>
            {site.contactEmail}
            <ArrowUpRight aria-hidden size={17} />
          </a>
        )}
        <div className="sl-contact-photo">
          <Image
            src="/audiences/residential-plowing.webp"
            alt="A compact red tractor clearing a snow-covered driveway"
            fill
            loading="eager"
            sizes="(min-width: 1280px) 520px, (min-width: 1024px) 44vw, 1px"
            className="object-cover"
          />
        </div>
      </div>
      <div id="lead-form" data-anchor className="anim-rise min-w-0 [--delay:100ms]">
        <LeadForm key={intent} initialIntent={intent} notice={notice} />
      </div>
    </section>
  );
}
