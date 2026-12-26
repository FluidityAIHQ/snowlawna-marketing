"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Check, Minus, Plus, Truck } from "lucide-react";
import { site } from "@/lib/site";
import { monthlyCost, priceSummary, subscription } from "@/lib/content";

export function Pricing({ standalone = false }: { standalone?: boolean }) {
  const [count, setCount] = useState(3);
  const [limit, setLimit] = useState(30);
  function addLicence() {
    if (count >= limit) setLimit(Math.min(limit + 30, subscription.maxLicences));
    setCount(count + 1);
  }
  const total = monthlyCost(count);
  return (
    <section id="pricing" className="page-gutter cost" aria-labelledby="pricing-title">
      <div className="cost-left" data-reveal>
        {standalone ? (
          <>
            <Link className="text-link" href="/">Snowlawna</Link>
            <h1 className="display-title" id="pricing-title">Pricing &amp; fleet cost calculator</h1>
          </>
        ) : (
          <>
            <p className="section-tag">Pricing</p>
            <h2 className="display-title" id="pricing-title">What will your <br />fleet cost?</h2>
          </>
        )}
        <p>{priceSummary}</p>
        <ul>
          {["All features included", "14-day free trial", "No setup fee. Cancel anytime."].map(text => (
            <li key={text}><Check size={18} aria-hidden />{text}</li>
          ))}
        </ul>
        {!standalone && <Link href="/pricing" className="text-link">Compare fleet costs <ArrowRight size={17} aria-hidden /></Link>}
      </div>
      <div className="estimate" data-reveal>
        <div className="truck-line">
          <label htmlFor="trucks"><Truck aria-hidden size={22} /> Trucks / drivers</label>
          <div className="steppers">
            <button type="button" aria-label="Remove a licence" disabled={count === 1} onClick={() => setCount(count - 1)}><Minus size={18} /></button>
            <strong aria-hidden>{count}</strong>
            <button type="button" aria-label="Add a licence" disabled={count >= subscription.maxLicences} onClick={addLicence}><Plus size={18} /></button>
          </div>
        </div>
        <input type="range" min="1" max={limit} step="1" id="trucks" value={count} onChange={e => setCount(e.target.valueAsNumber)} />
        <div className="cost-details">
          <div>Workspace <span>C${subscription.workspace}</span></div>
          <div>{count} {count === 1 ? "licence" : "licences"} × C${subscription.license} <span>C${subscription.license * count}</span></div>
        </div>
        <div className="cost-total">
          <output htmlFor="trucks" aria-live="polite">C${total.toLocaleString("en-CA")}</output>
          <span>per month <br />before tax</span>
        </div>
        <a href={site.demoAppUrl + "/signup"} className="action">Start your 14-day trial <ArrowRight size={19} aria-hidden /></a>
        <details className="faq-item fee-info">
          <summary>Customer payment fees<Plus size={15} aria-hidden /></summary>
          <p>On each successful CAD customer payment, Snowlawna deducts C$0.10 from your proceeds. Stripe processing fees also apply. Your customer’s total stays the same. Bank payouts and offline payments carry no Snowlawna fee.</p>
        </details>
      </div>
    </section>
  );
}
