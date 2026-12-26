"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { LeadIntent } from "@/lib/lead-schema";

/** Fired on window so the lead form on the current page can switch tabs. */
export const LEAD_INTENT_EVENT = "snowlawna:lead-intent";

/**
 * A call to action for one lead intent (book a demo or contact sales).
 * The home page opens in demo mode. Elsewhere, include the intent in the
 * link so the right fields appear even before hydration.
 */
export function IntentLink({
  intent,
  className,
  children,
  onNavigate,
}: {
  intent: LeadIntent;
  className?: string;
  children: ReactNode;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const destination = `/contact?intent=${intent}#lead-form`;
  if (pathname === "/contact" || (pathname === "/" && intent === "demo")) {
    const anchor = pathname === "/" ? "#get-started" : "#lead-form";
    return (
      <a
        href={pathname === "/" ? anchor : destination}
        className={className}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
          // Avoid remounting the contact form and dropping details already typed.
          if (pathname === "/contact") {
            event.preventDefault();
            window.history.replaceState(null, "", destination);
            document.getElementById("lead-form")?.scrollIntoView();
          }
          window.dispatchEvent(new CustomEvent<LeadIntent>(LEAD_INTENT_EVENT, { detail: intent }));
          onNavigate?.();
        }}
      >
        {children}
      </a>
    );
  }

  return (
    <Link href={destination} className={className} onClick={onNavigate}>
      {children}
    </Link>
  );
}
