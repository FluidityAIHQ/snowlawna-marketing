"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";
import { Signature } from "@/components/brand/signature";
import { IntentLink } from "@/components/intent-link";

import { mainNav, site } from "@/lib/site";

const THEME_EVENT = "snowlawna:theme";

function subscribeToScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  return () => window.removeEventListener("scroll", onChange);
}

function subscribeToTheme(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  return () => {
    window.removeEventListener(THEME_EVENT, onChange);
  };
}

function getIsDarkSnapshot(): boolean {
  return document.documentElement.dataset.theme === "dark";
}

export function ThemeToggle() {
  const isDark = useSyncExternalStore(subscribeToTheme, getIsDarkSnapshot, () => false);

  const toggleTheme = () => {
    const nextDark = !isDark;
    const next = nextDark ? "dark" : "light";
    const root = document.documentElement;
    root.dataset.theme = next;
    root.classList.toggle("dark", nextDark);
    root.classList.toggle("light", !nextDark);
    root.style.colorScheme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Ignore storage write errors in restricted contexts
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="theme-button"
    >
      {isDark ? <Sun aria-hidden size={17} /> : <Moon aria-hidden size={17} />}
      {isDark ? "Light mode" : "Dark mode"}
    </button>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const scrolled = useSyncExternalStore(subscribeToScroll, () => window.scrollY > 8, () => false);
  const [open, setOpen] = useState(false);
  const menuId = useId();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    const onResize = () => {
      if (window.matchMedia("(width > 64rem)").matches) setOpen(false);
    };
    const root = document.documentElement;
    const content = document.querySelectorAll<HTMLElement>("main,body > footer");
    content.forEach(element => { element.inert = true; });
    root.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize);
    return () => {
      root.style.overflow = "";
      content.forEach(element => { element.inert = false; });
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  const close = () => setOpen(false);
  const solid = scrolled || open || pathname !== "/";
  const nav = mainNav.map((item) => (
    <Link key={item.href} href={item.href} onClick={close} aria-current={pathname === item.href ? "page" : undefined}>
      {item.label}
    </Link>
  ));

  return (
    <header className="mast" data-solid={solid}>
      <div className="page-gutter mast-row">
        <Signature onClick={close} />
        <nav aria-label="Main" className="mast-links">{nav}</nav>
        <div className="mast-actions">
          <a className="log-in" href={site.demoAppUrl}>Log in</a>
          <IntentLink intent="demo" onNavigate={close} className="action mast-demo">
            Book a demo <ArrowUpRight size={17} aria-hidden />
          </IntentLink>
          <button ref={toggleRef} type="button" className="menu-trigger" aria-expanded={open}
            aria-controls={menuId} onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>
      <div id={menuId} hidden={!open} className="mobile-panel">
        <nav aria-label="Mobile" className="page-gutter">
          {nav}
          <a href={site.demoAppUrl} onClick={close}>Log in <ArrowUpRight size={26} aria-hidden /></a>
          <a href={site.demoAppUrl + "/signup"} onClick={close}>Start free trial <ArrowUpRight size={26} aria-hidden /></a>
        </nav>
      </div>
    </header>
  );
}
