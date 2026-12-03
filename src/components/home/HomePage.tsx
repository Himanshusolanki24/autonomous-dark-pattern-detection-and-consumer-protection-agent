"use client";

// =============================================================================
// Homepage — near-black editorial marketing page.
//
// Design notes:
//   • One typeface, one accent (amber), hairline borders, no gradient cards.
//   • Product stages carry the page; copy stays concrete and short.
//   • All mockups are illustrative and aria-hidden.
// =============================================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Ban,
  Check,
  Clock3,
  FileCheck2,
  Globe2,
  Hand,
  KeyRound,
  Menu,
  MousePointerClick,
  Network,
  ScanLine,
  Shield,
  X,
  type LucideIcon,
} from "lucide-react";
import { Reveal } from "@/components/ui/motion";
import { cn } from "@/lib/utils";
import s from "./home.module.css";
import { ApprovalStage, AuditStage, DetectionStage, RunConsole } from "./mockups";

const REPO =
  "https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent";
const EXTENSION = `${REPO}/tree/main/extension#install`;

const NAV = [
  { label: "Detection", href: "#detection" },
  { label: "Cancellation", href: "#cancellation" },
  { label: "Audit", href: "#audit" },
  { label: "Patterns", href: "#patterns" },
  { label: "Security", href: "#security" },
  { label: "Pricing", href: "#pricing" },
];

const RECORD = [
  {
    figure: "75.7%",
    copy: "of subscription sites used at least one dark pattern.",
    source: "ICPEN sweep · 2024",
  },
  {
    figure: "13",
    copy: "deceptive design categories are banned in India.",
    source: "CCPA guidelines · 2023",
  },
  {
    figure: "$2.5B",
    copy: "paid by Amazon to settle hard-to-cancel Prime claims.",
    source: "US FTC · 2025",
  },
];

const DETECTION_FEATURES: { title: string; copy: string; icon: LucideIcon }[] = [
  {
    title: "Phrase-level evidence",
    copy: "Every finding keeps the exact copy, the pattern family, and the severity. No unexplained score.",
    icon: ScanLine,
  },
  {
    title: "Thirteen categories",
    copy: "Mapped to the CCPA list, from confirmshaming and false urgency to drip pricing and roach motel.",
    icon: FileCheck2,
  },
  {
    title: "Local-first by default",
    copy: "Page text is scanned on your device. Nothing is uploaded until you start a run or submit a URL.",
    icon: Globe2,
  },
];

const CANCELLATION_FEATURES: { title: string; copy: string; icon: LucideIcon }[] = [
  {
    title: "A declared goal",
    copy: "Every run starts with cancel or inspect. The URL never decides what the agent is allowed to do.",
    icon: Clock3,
  },
  {
    title: "Four bounded actions",
    copy: "Click, type, scroll, wait. No purchases, no new subscriptions, no password changes.",
    icon: Ban,
  },
  {
    title: "A real stop",
    copy: "End a run from the side panel, the app, or the in-page pill. The browser is released immediately.",
    icon: MousePointerClick,
  },
];

const PATTERNS = [
  { name: "Confirmshaming", example: "“No thanks, I like paying more.”", tag: "Copy" },
  { name: "False urgency", example: "“Offer ends in 04:59.”", tag: "Pressure" },
  { name: "Scarcity", example: "“Only 2 left at this price.”", tag: "Pressure" },
  { name: "Forced continuity", example: "“Your free trial converts automatically.”", tag: "Billing" },
  { name: "Roach motel", example: "“Cancel by phone, weekdays 9–5.”", tag: "Friction" },
  { name: "Drip pricing", example: "“Service fee added at checkout.”", tag: "Pricing" },
  { name: "Bait and switch", example: "“Advertised price, different product.”", tag: "Misleading" },
  { name: "Disguised ads", example: "“Sponsored result styled as editorial.”", tag: "Misleading" },
  { name: "Nagging", example: "“Ask again on every page load.”", tag: "Friction" },
  { name: "Obstruction", example: "“Six screens to reach cancel.”", tag: "Friction" },
  { name: "Sneaking", example: "“Item added to cart by default.”", tag: "Default" },
  { name: "Social proof", example: "“12 people are viewing this.”", tag: "Pressure" },
  { name: "Privacy zuckering", example: "“Share data with 847 partners.”", tag: "Privacy" },
];

const GUARDRAILS: { title: string; copy: string; icon: LucideIcon }[] = [
  {
    title: "Human approval",
    copy: "The irreversible action is frozen until you click Approve. Reject, and the session aborts cleanly.",
    icon: Hand,
  },
  {
    title: "Bounded actions",
    copy: "The agent can click, type, scroll, and wait. It cannot purchase, subscribe, or change credentials.",
    icon: MousePointerClick,
  },
  {
    title: "Network isolation",
    copy: "DNS validation blocks private IPs and cloud metadata endpoints before the browser opens a page.",
    icon: Network,
  },
  {
    title: "No secret retention",
    copy: "Passwords and card numbers are never written to the account record. Session data wipes on exit.",
    icon: KeyRound,
  },
];

const PLANS = [
  {
    name: "Free",
    price: "₹0",
    per: "/ forever",
    desc: "Scan any page for manipulative design.",
    features: ["Unlimited page scans", "13 pattern categories", "Demo run on StreamVault", "Extension pairing"],
    cta: "Start free",
    href: "/dashboard",
  },
  {
    name: "Day Pass",
    price: "₹149",
    per: "/ 24 hours",
    desc: "Cancel everything you need in one day.",
    features: ["Unlimited cancellations", "Cloud browser access", "Proof export", "Human approval gate"],
    cta: "Get a day pass",
    href: "/pricing",
    badge: "One-time",
  },
  {
    name: "Pro",
    price: "₹249",
    per: "/ month",
    desc: "Ongoing protection for active subscribers.",
    features: ["Unlimited cancellations", "Priority browser queue", "Permanent proof archive", "Path memory insights"],
    cta: "Start Pro",
    href: "/pricing",
    pro: true,
  },
  {
    name: "B2B & API",
    price: "₹2,499",
    per: "/ month",
    desc: "For fintech, commerce, and compliance teams.",
    features: ["Cancel-for-me API", "Checkout compliance scanner", "Webhooks and SIEM logs", "Dedicated support"],
    cta: "Contact sales",
    href: "/pricing",
  },
];

const FAQ = [
  {
    q: "Does TrapKiller cancel the subscription for me?",
    a: "It does the navigation, fills the forms, and handles retention offers. The final confirmation is yours. You approve the click; the agent executes it.",
  },
  {
    q: "What data leaves my browser?",
    a: "The local scan stays on your device. Page text is sent only when you start an agent run or submit a URL to the scanner.",
  },
  {
    q: "Which sites work?",
    a: "Sites with a standard web cancellation flow. Phone-only or in-person cancellations are out of scope for now.",
  },
  {
    q: "How long are screenshots kept?",
    a: "Verification screenshots are retained for seven days, then deleted automatically.",
  },
  {
    q: "Is this legal advice?",
    a: "No. TrapKiller produces evidence and automates a process. It does not provide legal advice or guarantee an outcome.",
  },
];

export function HomePage() {
  // Keep the document canvas dark behind the page, including mobile overscroll.
  useEffect(() => {
    const html = document.documentElement;
    const prevBody = document.body.style.backgroundColor;
    const prevHtml = html.style.backgroundColor;
    document.body.style.backgroundColor = "#08090a";
    html.style.backgroundColor = "#08090a";
    return () => {
      document.body.style.backgroundColor = prevBody;
      html.style.backgroundColor = prevHtml;
    };
  }, []);

  return (
    <div className={cn(s.root, s.grain)}>
      <SiteNav />
      <main id="main-content">
        <Hero />
        <RecordStrip />

        <Section
          id="detection"
          label="01 / Detection"
          title={
            <>
              The page says one thing.
              <br />
              The markup says another.
            </>
          }
          copy="Manipulation is rarely a single lie. It is a layout, a default, a sentence that makes saying no feel unreasonable. TrapKiller marks the phrase, names the pattern, and shows the rule behind the call."
          link={{ label: "Open the scanner", href: "/scanner" }}
        >
          <Reveal y={18}>
            <DetectionStage />
          </Reveal>
          <FeatureRow features={DETECTION_FEATURES} />
        </Section>

        <Section
          id="cancellation"
          label="02 / Cancellation"
          title={
            <>
              A maze built to exhaust you.
              <br />
              An agent that never tires.
            </>
          }
          copy="The agent opens the account, follows the cancellation path, and handles the retention offers. It can click, type, scroll, and wait — nothing else. The final confirmation stays frozen until you approve it."
          link={{ label: "Watch a run", href: "/demo" }}
        >
          <Reveal y={18}>
            <ApprovalStage />
          </Reveal>
          <FeatureRow features={CANCELLATION_FEATURES} />
        </Section>

        <Section
          id="audit"
          label="03 / Audit"
          title={
            <>
              Every click leaves
              <br />
              a receipt.
            </>
          }
          copy="Events, findings, approvals, and outcomes are written as the agent works. Replay the decisions, not just the result — and keep a screenshot for the moments that matter."
          link={{ label: "Open the run console", href: "/dashboard" }}
        >
          <Reveal y={18}>
            <AuditStage />
          </Reveal>
          <div className={s.stats}>
            {[
              ["100%", "of final clicks approved by a human"],
              ["7 days", "of proof retention, then automatic cleanup"],
              ["0", "plaintext passwords written to your account"],
            ].map(([figure, copy]) => (
              <div key={figure} className={s.stat}>
                <p className={s.statFigure}>{figure}</p>
                <p className={s.statCopy}>{copy}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="patterns"
          label="04 / Patterns"
          title={
            <>
              Thirteen ways the web
              <br />
              pushes back.
            </>
          }
          copy="The CCPA names thirteen categories of deceptive design. TrapKiller detects each one with a conservative ruleset, plus a server-side model for the ambiguous cases."
          link={{ label: "Scan a page", href: "/scanner" }}
        >
          <div className={s.patternGrid}>
            {PATTERNS.map((pattern, index) => (
              <div key={pattern.name} className={s.patternRow}>
                <span className={s.patternNum}>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <p className={s.patternName}>{pattern.name}</p>
                  <p className={s.patternExample}>{pattern.example}</p>
                </div>
                <span className={s.patternTag}>{pattern.tag}</span>
              </div>
            ))}
            <Link href="/scanner" className={cn(s.patternRow, s.patternCta)}>
              <span className={s.patternNum}>↗</span>
              <div>
                <p className={s.patternName}>See the full taxonomy</p>
                <p className={s.patternExample}>How each category is detected, scored, and cited.</p>
              </div>
              <span className={s.patternTag}>Open scanner</span>
            </Link>
          </div>
        </Section>

        <section id="security" className={s.security}>
          <div className={cn(s.container, s.securityInner)}>
            <div className={s.securityGrid}>
              <Reveal>
                <p className={s.sectionLabel}>05 / Safety</p>
                <h2 className={s.sectionTitle}>
                  Powerful by design.
                  <br />
                  Limited on purpose.
                </h2>
                <p className={s.securityCopy}>
                  The agent is deliberately narrow. Four actions, an SSRF firewall, and no secret retention — all
                  visible in the source.
                </p>
                <Link href="/ai#safety" className={s.sectionLink}>
                  Read the safety model
                  <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
                </Link>

                <div className={s.terminal} aria-label="Allowed and blocked agent actions">
                  <div className={s.termRow}>
                    <span className={s.termKey}>allow</span>
                    <span className={s.allow}>click · type · scroll · wait</span>
                  </div>
                  <div className={s.termRow}>
                    <span className={s.termKey}>blocked</span>
                    <span className={s.deny}>purchase · subscribe · change_password</span>
                  </div>
                  <div className={s.termRow}>
                    <span className={s.termKey}>logged</span>
                    <span className={s.termComment}>every action, every approval</span>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={0.08}>
                <div className={s.guardrails}>
                  {GUARDRAILS.map((guardrail) => {
                    const Icon = guardrail.icon;
                    return (
                      <div key={guardrail.title} className={s.guardrail}>
                        <Icon className={s.guardrailIcon} size={16} strokeWidth={1.9} aria-hidden="true" />
                        <h3 className={s.guardrailTitle}>{guardrail.title}</h3>
                        <p className={s.guardrailCopy}>{guardrail.copy}</p>
                      </div>
                    );
                  })}
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        <Section
          id="pricing"
          label="06 / Pricing"
          title={
            <>
              Pay for the exit,
              <br />
              not the trap.
            </>
          }
          copy="Start free. Cancel what you need today with a one-time pass, or keep protection running month to month. Prices in INR."
          link={{ label: "Compare plans", href: "#pricing" }}
        >
          <div className={s.pricingGrid}>
            {PLANS.map((plan) => (
              <div key={plan.name} className={cn(s.plan, plan.pro && s.planPro)}>
                <div className={s.planTop}>
                  <span className={s.planName}>{plan.name}</span>
                  {plan.badge ? <span className={s.planBadge}>{plan.badge}</span> : null}
                  {plan.pro ? <span className={s.planBadge}>Most popular</span> : null}
                </div>
                <p className={s.planPrice}>
                  {plan.price}
                  <span className={s.planPer}>{plan.per}</span>
                </p>
                <p className={s.planDesc}>{plan.desc}</p>
                <ul className={s.planList}>
                  {plan.features.map((feature) => (
                    <li key={feature} className={s.planItem}>
                      <Check className={s.planCheck} size={11} strokeWidth={2.4} aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Link
                  href={plan.href}
                  className={cn(s.planCta, plan.pro && s.planCtaPrimary)}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </Section>

        <section className={s.section}>
          <div className={s.container}>
            <div className={s.sectionHead}>
              <Reveal>
                <p className={s.sectionLabel}>07 / Questions</p>
                <h2 className={s.sectionTitle}>
                  Answers, before
                  <br />
                  you start.
                </h2>
              </Reveal>
              <Reveal delay={0.08}>
                <p className={s.sectionCopy}>
                  The short version: the agent does the work, you keep the final call, and the evidence stays
                  reviewable.
                </p>
                <Link href="/ai" className={s.sectionLink}>
                  Read the product overview
                  <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
                </Link>
              </Reveal>
            </div>

            <div className={s.faqList}>
              {FAQ.map((item) => (
                <details key={item.q} className={s.faqItem}>
                  <summary className={s.faqSummary}>
                    {item.q}
                    <span className={s.faqPlus} aria-hidden="true">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M6 1v10M1 6h10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                      </svg>
                    </span>
                  </summary>
                  <p className={s.faqAnswer}>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={s.cta}>
          <div className={cn(s.container, s.ctaInner)}>
            <Reveal>
              <h2 className={s.ctaTitle}>The exit should be as easy to find as the sign-up.</h2>
              <p className={s.ctaCopy}>
                Start with a scan. Keep the evidence. Cancel on your terms.
              </p>
              <div className={s.ctaActions}>
                <Link href="/dashboard" className={s.btnPrimary}>
                  Open TrapKiller
                  <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                </Link>
                <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.btnGhost}>
                  Install from source
                  <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
                </a>
              </div>
              <p className={s.ctaNote}>Free to start · No card required</p>
            </Reveal>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

/* ── Navigation ──────────────────────────────────────────────────────────── */

function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cn(s.nav, (scrolled || open) && s.navScrolled)}>
      <div className={cn(s.container, s.navInner)}>
        <Link href="/" className={s.brand} aria-label="TrapKiller home">
          <span className={s.mark}>
            <Shield size={15} strokeWidth={2.5} aria-hidden="true" />
          </span>
          TrapKiller
        </Link>

        <nav className={s.navLinks} aria-label="Sections">
          {NAV.map((item) => (
            <a key={item.href} href={item.href} className={s.navLink}>
              {item.label}
            </a>
          ))}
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
            aria-controls="home-mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className={s.mobileToggle}
          >
            {open ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="home-mobile-menu" className={s.mobileMenu}>
          <nav aria-label="Mobile sections">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className={s.mobileLink}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </a>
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

/* ── Hero ────────────────────────────────────────────────────────────────── */

function Hero() {
  return (
    <section className={s.hero} aria-labelledby="home-hero-title">
      <div className={s.heroScene} aria-hidden="true">
        <div className={s.heroGrid} />
      </div>

      <div className={cn(s.container, s.heroInner)}>
        <Reveal>
          <p className={s.eyebrow}>
            <span className={s.eyebrowDot} />
            Open source · Chrome &amp; Edge
          </p>
          <h1 id="home-hero-title" className={s.heroTitle}>
            Leaving should be
            <br />
            <span className={s.heroMuted}>as easy as joining.</span>
          </h1>
          <p className={s.heroCopy}>
            TrapKiller reads the page for manipulative design, walks the cancellation maze in a real browser, and
            freezes before the final click. You approve. It acts.
          </p>
          <div className={s.heroActions}>
            <Link href="/dashboard" className={s.btnPrimary}>
              Open TrapKiller
              <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
            </Link>
            <a href={EXTENSION} target="_blank" rel="noreferrer" className={s.btnGhost}>
              Install from source
              <ArrowUpRight size={14} strokeWidth={2} aria-hidden="true" />
            </a>
          </div>
          <ul className={s.heroMarks}>
            {["No card required", "Human-approved clicks", "Local-first detection"].map((mark) => (
              <li key={mark}>
                <Check size={11} strokeWidth={2.6} aria-hidden="true" />
                {mark}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={0.1} y={22}>
          <div className={s.heroStage}>
            <div className={s.stageGlow} aria-hidden="true" />
            <RunConsole />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ── Record strip ────────────────────────────────────────────────────────── */

function RecordStrip() {
  return (
    <section className={s.record} aria-label="The regulatory record">
      <div className={cn(s.container, s.recordInner)}>
        <p className={s.recordLabel}>The record</p>
        <div className={s.recordGrid}>
          {RECORD.map((item) => (
            <div key={item.figure} className={s.recordItem}>
              <p className={s.recordFigure}>{item.figure}</p>
              <p className={s.recordCopy}>{item.copy}</p>
              <p className={s.recordSource}>{item.source}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Section scaffold ────────────────────────────────────────────────────── */

function Section({
  id,
  label,
  title,
  copy,
  link,
  children,
}: {
  id: string;
  label: string;
  title: React.ReactNode;
  copy: string;
  link: { label: string; href: string };
  children: React.ReactNode;
}) {
  return (
    <section id={id} className={s.section}>
      <div className={s.container}>
        <div className={s.sectionHead}>
          <Reveal>
            <p className={s.sectionLabel}>{label}</p>
            <h2 className={s.sectionTitle}>{title}</h2>
          </Reveal>
          <Reveal delay={0.08}>
            <p className={s.sectionCopy}>{copy}</p>
            <Link href={link.href} className={s.sectionLink}>
              {link.label}
              <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
            </Link>
          </Reveal>
        </div>
        <div className={s.sectionBody}>{children}</div>
      </div>
    </section>
  );
}

function FeatureRow({ features }: { features: { title: string; copy: string; icon: LucideIcon }[] }) {
  return (
    <div className={s.featureRow}>
      {features.map((feature) => {
        const Icon = feature.icon;
        return (
          <div key={feature.title} className={s.feature}>
            <Icon className={s.featureIcon} size={15} strokeWidth={1.9} aria-hidden="true" />
            <h3 className={s.featureTitle}>{feature.title}</h3>
            <p className={s.featureCopy}>{feature.copy}</p>
          </div>
        );
      })}
    </div>
  );
}

/* ── Footer ──────────────────────────────────────────────────────────────── */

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
              <Link href="/scanner" className={s.footerLink}>Scanner</Link>
              <Link href="/dashboard" className={s.footerLink}>Dashboard</Link>
              <Link href="/connections" className={s.footerLink}>Connections</Link>
              <Link href="#pricing" className={s.footerLink}>Pricing</Link>
            </div>
          </div>

          <div>
            <p className={s.footerColTitle}>Resources</p>
            <div className={s.footerLinks}>
              <Link href="/ai" className={s.footerLink}>Product overview</Link>
              <Link href="#security" className={s.footerLink}>Security</Link>
              <a href={REPO} target="_blank" rel="noreferrer" className={s.footerLink}>GitHub</a>
              <a href={`${REPO}/issues`} target="_blank" rel="noreferrer" className={s.footerLink}>Issues</a>
            </div>
          </div>

          <div>
            <p className={s.footerColTitle}>Legal</p>
            <div className={s.footerLinks}>
              <Link href="/privacy" className={s.footerLink}>Privacy</Link>
              <Link href="/ai#safety" className={s.footerLink}>Safety model</Link>
              <a href={REPO} target="_blank" rel="noreferrer" className={s.footerLink}>Source</a>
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
