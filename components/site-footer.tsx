import Link from "next/link";
import { ArrowUp } from "lucide-react";
import { Signature } from "@/components/brand/signature";
import { ThemeToggle } from "@/components/site-header";
import { IntentLink } from "@/components/intent-link";
import { site } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="outro">
      <div className="page-gutter">
        <div className="outro-top">
          <div className="outro-brand" data-reveal>
            <Signature />
            <p>Software for snow removal and lawn care crews.</p>
          </div>
          <nav aria-label="Product">
            <h2>Product</h2>
            <Link href="/#product">Product tour</Link>
            <Link href="/#features">Features</Link>
            <Link href="/#how-it-works">How it works</Link>
            <Link href="/pricing">Pricing</Link>
          </nav>
          <nav aria-label="Solutions">
            <h2>Solutions</h2>
            <Link href="/snow-removal-software">Snow removal</Link>
            <Link href="/lawn-care-software">Lawn care</Link>
            <Link href="/commercial-property-maintenance">Commercial sites</Link>
            <Link href="/property-measurement">Property measurement</Link>
          </nav>
          <nav aria-label="Get started">
            <h2>Get started</h2>
            <a href={site.demoAppUrl + "/signup"}>Start free trial</a>
            <IntentLink intent="demo">Book a demo</IntentLink>
            <a href={site.loginUrl}>Log in</a>
          </nav>
          <nav aria-label="Help and legal">
            <h2>Resources</h2>
            <Link href="/contact">Contact</Link>
            <Link href="/#faq">FAQ</Link>
            <Link href="/privacy">Privacy policy</Link>
            <Link href="/terms">Terms of service</Link>
          </nav>
          <a href="#main" className="to-top" aria-label="Back to top"><ArrowUp size={18} /></a>
        </div>
        <div className="credits">
          <span>© {new Date().getFullYear()} Snowlawna</span>
          <span>Designed &amp; built by <a href="https://fluidityai.com/">FluidityAI</a>.</span>
          <ThemeToggle />
        </div>
      </div>
    </footer>
  );
}
