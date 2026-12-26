import { Children, cloneElement, isValidElement, type ReactNode } from "react";
import { ArrowUp, ChevronDown } from "lucide-react";
import "./support.css";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  // Derive the table of contents from each policy so its links stay in sync with the text.
  const sections: { id: string; label: string }[] = [];
  const content = Children.map(children, (child) => {
    if (!isValidElement<{ children?: ReactNode; id?: string }>(child) || child.type !== "h2") return child;
    const label = child.props.children;
    if (typeof label !== "string") return child;
    const id = child.props.id ?? label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    sections.push({ id, label });
    return cloneElement(child, { id });
  });
  const links = (
    <ol>
      {sections.map(({ id, label }) => (
        <li key={id}>
          <a href={`#${id}`}>{label}</a>
        </li>
      ))}
    </ol>
  );

  return (
    <article aria-labelledby="legal-title" className="sl-policy wrap">
      <header className="anim-rise">
        <p className="eyebrow">Legal</p>
        <h1 id="legal-title" className="sl-page-title">{title}</h1>
        <p className="mt-4 text-sm text-fg-3">Last updated {updated}</p>
      </header>
      <div className="sl-policy-grid">
        <nav className="sl-policy-nav" aria-label="On this page">
          <div className="hidden lg:block">
            <p className="font-semibold">On this page</p>
            {links}
          </div>
          <details className="lg:hidden">
            <summary>On this page <ChevronDown aria-hidden size={18} /></summary>
            {links}
          </details>
        </nav>
        <div className="min-w-0">
          <p className="sl-draft">
            <strong className="font-semibold text-warning">Draft.</strong> This page is a starting template for
            Snowlawna&apos;s pre-launch website, not legal advice. It will be reviewed and finalised before general
            availability.
          </p>
          <div className="legal-prose">{content}</div>
          <a href="#legal-title" className="sl-top-link">
            Back to top <ArrowUp aria-hidden size={16} />
          </a>
        </div>
      </div>
    </article>
  );
}
