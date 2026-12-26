import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Faq } from "@/components/home/faq";
import { SeasonSplit } from "@/components/home/season-split";
import { IntentLink } from "@/components/intent-link";
import { SearchData } from "@/components/search-data";
import { findGuide, guides } from "@/lib/guides";
import { sampleQuote } from "@/lib/sample-quote";
import { pageMetadata } from "@/lib/search";

export const dynamicParams = false;

export function generateStaticParams() {
  return guides.map(({ path }) => ({ guide: path.slice(1) }));
}

async function readGuide({ params }: PageProps<"/[guide]">) {
  return findGuide((await params).guide) ?? notFound();
}

export async function generateMetadata(props: PageProps<"/[guide]">) {
  return pageMetadata(await readGuide(props));
}

function QuoteExample() {
  return (
    <section className="guide-example page-gutter" aria-labelledby="quote-example">
      <div>
        <p className="section-tag">Worked example</p>
        <h2 id="quote-example" className="display-title">What does a two-season quote look like?</h2>
        <p>In this example, the contractor measures the lawn and driveway by area and the walkway by length. The customer gets a 10% discount for booking both seasons.</p>
        <p>These are sample contractor rates in Canadian dollars. They’re separate from the <Link href="/pricing">Snowlawna subscription</Link>.</p>
      </div>
      <table>
        <caption>Example seasonal quote before tax</caption>
        <thead><tr><th scope="col">Service</th><th scope="col">Amount</th></tr></thead>
        <tbody>
          {sampleQuote.lines.map(line => (
            <tr key={line.label}>
              <th scope="row">{line.label}<small>{line.qty} × {line.rate}</small></th>
              <td>{line.amount}</td>
            </tr>
          ))}
          <tr><th scope="row">{sampleQuote.discount.label}</th><td>{sampleQuote.discount.amount}</td></tr>
        </tbody>
        <tfoot><tr><th scope="row">Seasonal total</th><td>{sampleQuote.total}</td></tr></tfoot>
      </table>
    </section>
  );
}

export default async function GuidePage(props: PageProps<"/[guide]">) {
  const guide = await readGuide(props);
  const related = guides.find(item => guide.related === item.path);
  return (
    <>
      <SearchData page={guide} questions={guide.questions} />
      <article>
        <header className="guide-intro page-gutter">
          <div>
            <nav aria-label="Breadcrumb">
              <Link href="/">Snowlawna</Link><ChevronRight size={14} aria-hidden />
              <span aria-current="page">{guide.subject}</span>
            </nav>
            <h1 className="display-title">{guide.title}</h1>
            <p>{guide.introduction}</p>
            <div className="guide-actions">
              <IntentLink intent="demo" className="action">Book a demo <ArrowRight size={18} aria-hidden /></IntentLink>
              <Link href="/pricing" className="text-link">View pricing</Link>
            </div>
          </div>
          {guide.photo ? (
            <div className="guide-photo">
              <Image src={guide.photo.src} alt={guide.photo.alt} fill preload sizes="(max-width: 960px) 90vw, (min-width: 1650px) 690px, 44vw" />
            </div>
          ) : (
            <figure>
              <SeasonSplit />
              <figcaption>Drag to compare the areas marked for winter and summer.</figcaption>
            </figure>
          )}
        </header>
        <section className="guide-steps page-gutter" aria-labelledby="steps-title">
          <div>
            <p className="section-tag">How it works</p>
            <h2 className="display-title" id="steps-title">{guide.heading}</h2>
          </div>
          <ol>
            {guide.steps.map(([title, detail]) => (
              <li key={title}><h3>{title}</h3><p>{detail}</p></li>
            ))}
          </ol>
        </section>
        {guide.path === "/property-measurement" && <QuoteExample />}
        <Faq questions={guide.questions} />
      </article>
      {related && <nav className="guide-next page-gutter" aria-label="Related solution">
        <span>Explore next</span>
        <Link href={related.path}>{related.title}<ArrowRight aria-hidden /></Link>
      </nav>}
    </>
  );
}
