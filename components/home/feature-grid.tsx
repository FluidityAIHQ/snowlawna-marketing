"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowUpRight, Building2, Leaf, Plus, Snowflake, X } from "lucide-react";
import { BrandingSwitcher } from "./branding-switcher";

const work = [
  {
    job: "Lawn care", href: "/lawn-care-software", photo: "/audiences/lawn-landscaping.webp", Icon: Leaf,
    copy: "Trace each lawn, price the season and send a printable estimate. Keep the agreed service with the client’s property record.",
  },
  {
    job: "Snow removal", href: "/snow-removal-software", photo: "/features/dispatch.webp", Icon: Snowflake,
    copy: "Check the weather, dispatch plows and follow the storm route on a full-screen map. See which driveways still need a pass.",
  },
  {
    job: "Commercial sites", href: "/commercial-property-maintenance", photo: "/audiences/commercial-seasons.webp", Icon: Building2,
    copy: "Keep the contract, service notes and dispatch status for every site together. Export contract lists and summaries as CSV or text.",
  },
];

export function FeatureGrid() {
  const [active, setActive] = useState(0);
  const overlay = useRef<HTMLDialogElement>(null);
  return (
    <section className="services page-gutter" id="features" aria-labelledby="work-title">
      <div data-reveal>
        <p className="section-tag">Features</p>
        <h2 className="display-title" id="work-title">What’s on your route?</h2>
      </div>
      <div className="work-scenes" data-reveal>
        {work.map(({ job, photo, Icon, copy }, i) => (
          <button key={job} type="button" aria-pressed={active === i} onClick={() => setActive(i)} aria-label={job}
            aria-describedby={active === i ? "service-copy-" + i : undefined}>
            <Image unoptimized fill src={photo} alt="" />
            <span className="service-icon"><Icon size={23} aria-hidden /></span>
            <span className="service-name">{job}<Plus size={23} aria-hidden /></span>
            <span className="service-copy" id={"service-copy-" + i}>{copy}</span>
          </button>
        ))}
      </div>
      <nav aria-label="Explore solutions" className="service-links">
        {work.map(({ job, href }) => (
          <Link key={href} className="text-link" href={href}>{job} <ArrowUpRight size={16} aria-hidden /></Link>
        ))}
      </nav>
      <div className="brand-row" id="branding" data-anchor>
        <h3>Your name on every quote.</h3>
        <p>Use your logo, colours and tagline on quotes, maps and your sign-in page.</p>
        <button className="text-link" aria-haspopup="dialog" onClick={() => overlay.current?.showModal()}>
          Try sample brands <ArrowUpRight aria-hidden size={17} />
        </button>
      </div>
      <dialog className="brand-example" ref={overlay} aria-labelledby="brand-title"
        onClick={e => { if (e.target === e.currentTarget) overlay.current?.close(); }}>
        <div>
          <button className="close-demo" onClick={() => overlay.current?.close()} aria-label="Close brand preview">
            <X aria-hidden size={24} />
          </button>
          <h3 id="brand-title">Your company colours</h3>
          <BrandingSwitcher />
        </div>
      </dialog>
    </section>
  );
}
