import type { Metadata } from "next";
import { ButtonArrow, ButtonLink } from "@/components/ui/button";
import "@/components/support.css";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section aria-labelledby="not-found-title" className="sl-outcome wrap">
      <svg viewBox="0 0 264 92" className="sl-lost" aria-hidden fill="none" stroke="currentColor" strokeWidth="4">
        <path d="M6 70H62Q72 70 72 60V30Q72 20 82 20H134Q144 20 144 30V60Q144 70 154 70H238" strokeOpacity=".18" />
        <path className="sl-lost-path" pathLength="1" d="M6 70H62Q72 70 72 60V30Q72 20 82 20H134Q144 20 144 30V60Q144 70 154 70H184" />
        <path d="M188 70H238" strokeDasharray="1 9" strokeLinecap="round" />
        <circle cx="6" cy="70" r="5" fill="var(--color-canvas)" />
        <circle cx="108" cy="20" r="5" fill="var(--color-canvas)" />
        <g className="sl-lost-pin" transform="translate(238 70)">
          <path d="M0 0C-6 -7 -20 -22 -20 -34A20 20 0 1 1 20 -34C20 -22 6 -7 0 0Z" strokeLinejoin="round" fill="var(--color-canvas)" />
          <circle cx="0" cy="-34" r="6" />
        </g>
      </svg>
      <p className="eyebrow">Error 404</p>
      <h1 id="not-found-title" className="sl-page-title anim-rise">
        This stop isn’t on the route.
      </h1>
      <p className="sl-page-summary">The page you’re looking for doesn’t exist or has moved.</p>
      <div className="mt-8">
        <ButtonLink href="/" size="lg">
          Back to the homepage
          <ButtonArrow />
        </ButtonLink>
      </div>
    </section>
  );
}
