"use client";

// =============================================================================
// Shared chrome for the public marketing pages.
//
// Every page gets the same fixed nav and footer. The pages in the menu are built
// from the landing page's pieces (components/home) through Page.tsx.
// =============================================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Shield, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SiteFooter } from "./SiteFooter";
import s from "./site.module.css";

export { EXTENSION, REPO } from "./links";

export const MARKETING_NAV = [
  { label: "Detection", href: "/detection" },
  { label: "Cancellation", href: "/cancellation" },
  { label: "Audit", href: "/audit" },
  { label: "Patterns", href: "/patterns" },
  { label: "Security", href: "/security" },
  { label: "Pricing", href: "/pricing" },
];

export function SiteShell({ children, className }: { children: React.ReactNode; className?: string }) {
  // Keep the document canvas dark behind every marketing page, including the
  // mobile overscroll area, without changing the signed-in app.
  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prev = {
      bodyBg: body.style.backgroundColor,
      bodyImage: body.style.backgroundImage,
      htmlBg: html.style.backgroundColor,
    };
    body.style.backgroundColor = "#08090a";
    body.style.backgroundImage = "none";
    html.style.backgroundColor = "#08090a";
    return () => {
      body.style.backgroundColor = prev.bodyBg;
      body.style.backgroundImage = prev.bodyImage;
      html.style.backgroundColor = prev.htmlBg;
    };
  }, []);

  return (
    <div className={cn(s.root, s.grain, className)}>
      <SiteNav />
      <main id="main-content">{children}</main>
      <SiteFooter />
    </div>
  );
}

function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cn(s.nav, (scrolled || open) && s.navScrolled)}>
      <div className={cn(s.container, s.navInner)}>
        <Link href="/" className={s.brand} aria-label="TrapKiller home" onClick={() => setOpen(false)}>
          <span className={s.mark}>
            <Shield size={15} strokeWidth={2.5} aria-hidden="true" />
          </span>
          TrapKiller
        </Link>

        <nav className={s.navLinks} aria-label="Sections">
          {MARKETING_NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(s.navLink, active && s.navLinkActive)}
                aria-current={active ? "page" : undefined}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className={s.navRight}>
          <Link href="/sign-in" className={s.navGhost}>
            Log in
          </Link>
          <Link href="/dashboard" className={s.navCta}>
            Open app
          </Link>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="site-mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={s.mobileToggle}
          >
            {open ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="site-mobile-menu" className={s.mobileMenu}>
          <nav aria-label="Mobile sections">
            {MARKETING_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(s.mobileLink, pathname === item.href && s.mobileLinkActive)}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Link href="/sign-in" className={s.mobileLink} onClick={() => setOpen(false)}>
              Log in
            </Link>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
