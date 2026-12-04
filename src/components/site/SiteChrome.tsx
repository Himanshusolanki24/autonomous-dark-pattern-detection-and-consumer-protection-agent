"use client";

// =============================================================================
// Shared chrome for the public marketing pages.
//
// Every page gets the same fixed nav, footer, page-hero scaffold, and section
// rhythm. Page-specific layouts live in the page component and its CSS module.
// =============================================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ArrowUpRight, Check, Menu, Shield, X } from "lucide-react";
import { Reveal } from "@/components/ui/motion";
import { cn } from "@/lib/utils";
import s from "./site.module.css";

export const REPO =
  "https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent";
export const EXTENSION = `${REPO}/tree/main/extension#install`;

export const MARKETING_NAV = [
  { label: "Detection", href: "/detection" },
  { label: "Cancellation", href: "/cancellation" },
  { label: "Audit", href: "/audit" },
  { label: "Patterns", href: "/patterns" },
  { label: "Security", href: "/security" },
  { label: "Pricing", href: "/pricing" },
];

export function SiteShell({ children }: { children: React.ReactNode }) {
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
    <div className={cn(s.root, s.grain)}>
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

export function PageHero({
  label,
  title,
  copy,
  actions,
  aside,
  note,
  children,
  center = false,
}: {
  label: string;
  title: React.ReactNode;
  copy: string;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  note?: string[];
  children?: React.ReactNode;
  center?: boolean;
}) {
  return (
    <section className={cn(s.pageHero, center && s.pageHeroCenter)}>
      <div className={s.heroGlow} aria-hidden="true" />
      <div className={s.heroGrid} aria-hidden="true" />
      <div className={cn(s.container, s.pageHeroInner)}>
        <Reveal className={s.pageHeroCopy}>
          <p className={s.eyebrow}>
            <span className={s.eyebrowDot} />
            {label}
          </p>
          <h1 className={s.pageTitle}>{title}</h1>
          <p className={s.pageLede}>{copy}</p>
          {actions ? <div className={s.pageActions}>{actions}</div> : null}
          {note?.length ? (
            <ul className={s.pageNote}>
              {note.map((item) => (
                <li key={item}>
                  <Check size={11} strokeWidth={2.6} aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}
        </Reveal>

        {aside ? (
          <Reveal delay={0.1} y={22} className={s.pageHeroAside}>
            {aside}
          </Reveal>
        ) : null}

        {children ? <div className={s.pageHeroWide}>{children}</div> : null}
      </div>
    </section>
  );
}

export function PageSection({
  id,
  label,
  title,
  copy,
  link,
  children,
  className,
}: {
  id?: string;
  label: string;
  title: React.ReactNode;
  copy: string;
  link?: { label: string; href: string; external?: boolean };
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={cn(s.section, className)}>
      <div className={cn(s.container, s.sectionInner)}>
        <div className={s.sectionHead}>
          <Reveal>
            <p className={s.sectionLabel}>{label}</p>
            <h2 className={s.sectionTitle}>{title}</h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className={s.sectionCopy}>{copy}</p>
            {link ? (
              link.external ? (
                <a href={link.href} target="_blank" rel="noreferrer" className={s.sectionLink}>
                  {link.label}
                  <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
                </a>
              ) : (
                <Link href={link.href} className={s.sectionLink}>
                  {link.label}
                  <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
                </Link>
              )
            ) : null}
          </Reveal>
        </div>
        <div className={s.sectionBody}>{children}</div>
      </div>
    </section>
  );
}

export function PageCTA({
  title,
  copy,
  actions,
  note = "Free to start · No card required",
}: {
  title: React.ReactNode;
  copy: string;
  actions?: React.ReactNode;
  note?: string;
}) {
  return (
    <section className={s.cta}>
      <div className={cn(s.container, s.ctaInner)}>
        <Reveal>
          <h2 className={s.ctaTitle}>{title}</h2>
          <p className={s.ctaCopy}>{copy}</p>
          <div className={s.ctaActions}>
            {actions ?? (
              <>
                <Link href="/dashboard" className={s.btnPrimary}>
                  Open TrapKiller
                  <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                </Link>
                <Link href="/sign-in" className={s.btnGhost}>
                  Create an account
                  <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                </Link>
              </>
            )}
          </div>
          <p className={s.ctaNote}>{note}</p>
        </Reveal>
      </div>
    </section>
  );
}

function SiteFooter() {
  return (
    <footer className={s.footer}>
      <div className={s.container}>
        <div className={s.footerInner}>
          <div>
            <Link href="/" className={s.footerBrand}>
              <span className={s.mark}>
                <Shield size={15} strokeWidth={2.5} aria-hidden="true" />
              </span>
              TrapKiller
            </Link>
            <p className={s.footerTagline}>
              An autonomous consumer protection agent. It finds the trap, prepares the exit, and waits for your
              approval.
            </p>
          </div>

          <div>
            <p className={s.footerColTitle}>Product</p>
            <div className={s.footerLinks}>
              <Link href="/detection" className={s.footerLink}>Detection</Link>
              <Link href="/cancellation" className={s.footerLink}>Cancellation</Link>
              <Link href="/audit" className={s.footerLink}>Audit trail</Link>
              <Link href="/patterns" className={s.footerLink}>Pattern library</Link>
            </div>
          </div>

          <div>
            <p className={s.footerColTitle}>Use it</p>
            <div className={s.footerLinks}>
              <Link href="/scanner" className={s.footerLink}>Scanner</Link>
              <Link href="/dashboard" className={s.footerLink}>Dashboard</Link>
              <Link href="/pricing" className={s.footerLink}>Pricing</Link>
              <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.footerLink}>Extension</a>
            </div>
          </div>

          <div>
            <p className={s.footerColTitle}>Trust</p>
            <div className={s.footerLinks}>
              <Link href="/security" className={s.footerLink}>Security model</Link>
              <Link href="/privacy" className={s.footerLink}>Privacy</Link>
              <Link href="/#detection" className={s.footerLink}>How it works</Link>
              <a href={REPO} target="_blank" rel="noreferrer" className={s.footerLink}>Source on GitHub</a>
            </div>
          </div>
        </div>

        <div className={s.footerBottom}>
          <p className={s.footerLegal}>
            © 2026 TrapKiller. Automated findings are informational, not legal advice.
          </p>
          <p className={s.footerStatus}>
            <span className={s.statusDot} />
            Open source · Built in India
          </p>
        </div>
      </div>
    </footer>
  );
}
