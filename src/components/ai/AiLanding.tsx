"use client";

// =============================================================================
// /ai — an editorial, near-black product page.
//
// The visual system is deliberately restrained: one typeface, one accent, a
// 12-column grid, hairline borders, and large product stages. All copy and
// product mockups are TrapKiller's own; no third-party assets are used.
// =============================================================================

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  GitBranch,
  Menu,
  Shield,
  X,
} from "lucide-react";
import { Reveal } from "@/components/ui/motion";
import { cn } from "@/lib/utils";
import styles from "./AiLanding.module.css";
import {
  ApprovalPreview,
  AuditPreview,
  BoundedActions,
  BrowserPreview,
  DetectionPreview,
  FeatureVisual,
  LiveChip,
  NetworkIsolation,
  type FeatureVisualKind,
} from "./previews";

const REPO =
  "https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent";
const EXTENSION = `${REPO}/tree/main/extension`;
const ISSUES = `${REPO}/issues`;

const NAV = [
  { label: "Detection", href: "#detection" },
  { label: "Approval", href: "#approval" },
  { label: "Audit", href: "#audit" },
  { label: "Safety", href: "#safety" },
];

const MARKS = ["Local-first detection", "Human approval", "Auditable runs"];

const FEATURES: {
  title: string;
  copy: string;
  kind: FeatureVisualKind;
}[] = [
  {
    title: "Nine pattern families",
    copy: "Confirmshaming, false urgency, drip pricing, roach motel, forced continuity, and more. A conservative local ruleset, with a server-side model for the ambiguous cases.",
    kind: "patterns",
  },
  {
    title: "Local-first by default",
    copy: "Page text is scanned on your device. Nothing is uploaded until you explicitly start a run or submit a page to the scanner.",
    kind: "local",
  },
  {
    title: "Goals, never guesses",
    copy: "Every run declares cancel or inspect before it begins. The URL never decides what the agent is allowed to do.",
    kind: "goals",
  },
  {
    title: "Evidence you can point to",
    copy: "Each finding keeps the phrase, the rule, and the severity, so you can see why the page was flagged instead of trusting a score.",
    kind: "evidence",
  },
];

const APPROVAL_FEATURES: {
  title: string;
  copy: string;
  kind: FeatureVisualKind;
}[] = [
  {
    title: "A real human gate",
    copy: "The final confirmation is frozen. Approve it and the click lands; reject it and the session aborts cleanly.",
    kind: "approval",
  },
  {
    title: "A proof, not a promise",
    copy: "A screenshot is captured at verification and kept for seven days, so the outcome can be reviewed later.",
    kind: "proof",
  },
  {
    title: "Accounts stay yours",
    copy: "Service, plan, price, and a sanitized URL. No card numbers, no passwords, no session cookies in your account record.",
    kind: "accounts",
  },
  {
    title: "Stop on your terms",
    copy: "End a run from the side panel, the web app, or the in-page pill. The browser is released and the account lock is cleared.",
    kind: "stop",
  },
];

export function AiLanding() {
  return (
    <div className={cn(styles.root, styles.grain)}>
      <SiteNav />
      <main id="main-content">
        <Hero />

        <Section
          id="detection"
          label="01 / Detection"
          title={
            <>
              Catch what the page
              <br />
              is doing.
            </>
          }
          copy="Manipulation rarely announces itself. TrapKiller marks the phrase, names the pattern, and explains the pressure it is applying — without leaving your browser."
          link={{ label: "See the detector", href: "/scanner" }}
        >
          <Stage>
            <DetectionPreview />
          </Stage>
          <FeatureGrid features={FEATURES} />
        </Section>

        <Section
          id="approval"
          label="02 / Approval"
          title={
            <>
              Stop before the
              <br />
              point of no return.
            </>
          }
          copy="The agent can click, type, scroll, and wait. The one action that ends your subscription stays frozen until you say so."
          link={{ label: "Read the safety model", href: "/security" }}
        >
          <Stage className="md:py-10">
            <ApprovalPreview />
          </Stage>
          <FeatureGrid features={APPROVAL_FEATURES} />
        </Section>

        <Section
          id="audit"
          label="03 / Audit"
          title={
            <>
              Every run leaves
              <br />
              a record.
            </>
          }
          copy="Events, findings, approvals, and outcomes are written as the agent works. Replay the decisions, not just the result."
          link={{ label: "Open the run console", href: "/dashboard" }}
        >
          <Stage>
            <AuditPreview />
          </Stage>
          <div className="grid border-x border-b border-white/[0.08] sm:grid-cols-3">
            {[
              ["100%", "of final clicks approved by a human"],
              ["7 days", "proof retention, then automatic cleanup"],
              ["0", "plaintext passwords stored"],
            ].map(([figure, copy]) => (
              <div
                key={figure}
                className="border-b border-white/[0.08] px-6 py-8 last:border-0 sm:border-b-0 sm:border-r sm:px-8 sm:py-10 sm:last:border-r-0"
              >
                <p className="text-[30px] font-medium tracking-[-0.03em] text-white/90">{figure}</p>
                <p className="mt-2 max-w-[230px] text-[12px] leading-relaxed text-white/35">{copy}</p>
              </div>
            ))}
          </div>
        </Section>

        <Section
          id="safety"
          label="04 / Open"
          title={
            <>
              Guardrails,
              <br />
              not black boxes.
            </>
          }
          copy="The agent is deliberately narrow. Four actions, an SSRF firewall, and no secret retention — all visible in the source."
          link={{ label: "Browse the repository", href: REPO, external: true }}
        >
          <div className="grid overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b0d0f] md:grid-cols-2">
            <div className="border-b border-white/[0.08] md:border-b-0 md:border-r">
              <BoundedActions />
            </div>
            <div>
              <NetworkIsolation />
            </div>
          </div>
          <div className="mt-3 grid overflow-hidden rounded-xl border border-white/[0.08] bg-[#0b0d0f] sm:grid-cols-3">
            {[
              ["No credential store", "Passwords and card numbers are never written to the account record."],
              ["Proof expires", "Verification screenshots are deleted automatically after seven days."],
              ["Keys stay server-side", "The service-role key never reaches the browser bundle."],
            ].map(([title, copy]) => (
              <div
                key={title}
                className="border-b border-white/[0.08] px-6 py-6 last:border-0 sm:border-b-0 sm:border-r sm:last:border-r-0"
              >
                <div className="flex items-center gap-2">
                  <Check className="h-3 w-3 text-[#ffd54a]/80" strokeWidth={2.5} aria-hidden="true" />
                  <p className="text-[12px] font-medium text-white/80">{title}</p>
                </div>
                <p className="mt-2 max-w-[280px] pl-5 text-[11.5px] leading-relaxed text-white/32">{copy}</p>
              </div>
            ))}
          </div>
        </Section>

        <EvidenceBand />
        <Prefooter />
      </main>
      <SiteFooter />
    </div>
  );
}

/* ── Navigation ──────────────────────────────────────────────────────────── */

function SiteNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  // Overscroll on mobile exposes the document canvas, which is light in the
  // rest of the app. Keep the page's own near-black behind the whole viewport.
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

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={cn(styles.nav, (scrolled || open) && styles.navScrolled)}>
      <div className="mx-auto flex h-[72px] max-w-[1344px] items-center gap-8 px-6 md:px-12">
        <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="TrapKiller home">
          <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#ffd54a] shadow-[0_8px_24px_-10px_rgba(255,213,74,0.65)]">
            <Shield className="h-4 w-4 text-[#111827]" strokeWidth={2.4} aria-hidden="true" />
          </span>
          <span className="text-[15px] font-semibold tracking-[-0.01em]">TrapKiller</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Sections">
          {NAV.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-md px-2.5 py-1.5 text-[13px] text-white/55 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffd54a]"
            >
              {item.label}
            </a>
          ))}
          <Link
            href="/pricing"
            className="rounded-md px-2.5 py-1.5 text-[13px] text-white/55 transition-colors hover:text-white"
          >
            Pricing
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <a
            href={REPO}
            target="_blank"
            rel="noreferrer"
            aria-label="TrapKiller on GitHub"
            className="hidden h-8 w-8 items-center justify-center rounded-md text-white/40 transition-colors hover:bg-white/[0.05] hover:text-white sm:flex"
          >
            <GitBranch className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link
            href="/sign-in"
            className="hidden rounded-md px-2.5 py-1.5 text-[13px] text-white/55 transition-colors hover:text-white sm:block"
          >
            Log in
          </Link>
          <a
            href={EXTENSION}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center rounded-full bg-[#e7e7e8] px-3 text-[12.5px] font-semibold text-[#08090a] transition-colors hover:bg-white"
          >
            Get the extension
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="ai-mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-8 w-8 items-center justify-center rounded-md text-white/60 md:hidden"
          >
            {open ? <X className="h-4 w-4" aria-hidden="true" /> : <Menu className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="ai-mobile-menu" className="border-t border-white/[0.07] bg-[#08090a] px-6 py-4 md:hidden">
          <nav className="flex flex-col" aria-label="Mobile sections">
            {NAV.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="border-b border-white/[0.06] py-3 text-[14px] text-white/65 last:border-0"
              >
                {item.label}
              </a>
            ))}
            <Link href="/pricing" onClick={() => setOpen(false)} className="py-3 text-[14px] text-white/65">
              Pricing
            </Link>
            <Link href="/sign-in" onClick={() => setOpen(false)} className="py-3 text-[14px] text-white/65">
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
    <section className={styles.hero} aria-labelledby="ai-hero-title">
      <div className={styles.heroScene} aria-hidden="true">
        <div className={styles.heroGrid} />
        <div className={styles.heroPreview}>
          <BrowserPreview />
        </div>
        <div className={styles.heroFade} />
      </div>

      <div className="relative mx-auto max-w-[1344px] px-6 pb-24 pt-[300px] sm:pt-[400px] md:px-12 md:pt-[452px]">
        <Reveal>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#ffd54a]">Dark pattern defense</p>
          <h1
            id="ai-hero-title"
            className="mt-5 max-w-[940px] text-[clamp(42px,6vw,76px)] font-medium leading-[0.99] tracking-[-0.03em]"
          >
            The agent finds the trap.
            <br />
            You make the call.
          </h1>
          <p className="mt-7 max-w-[560px] text-[16px] leading-[1.65] text-white/50 sm:text-[17px]">
            TrapKiller reads the page, names the manipulation, and walks a cancellation right up to the final click —
            then stops and waits for you.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              href={EXTENSION}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-full bg-[#e7e7e8] px-5 text-[13.5px] font-semibold text-[#08090a] transition-all hover:-translate-y-0.5 hover:bg-white"
            >
              Get the extension
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <Link
              href="/#private"
              className="group inline-flex h-11 items-center gap-2 rounded-full border border-white/12 px-5 text-[13.5px] text-white/65 transition-colors hover:border-white/25 hover:text-white"
            >
              See it cancel
              <ArrowUpRight
                className={cn("h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5")}
                aria-hidden="true"
              />
            </Link>
          </div>

          <ul className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2">
            {MARKS.map((mark) => (
              <li key={mark} className="flex items-center gap-1.5 text-[11.5px] text-white/35">
                <Check className="h-3 w-3 text-[#ffd54a]/80" strokeWidth={2.5} aria-hidden="true" />
                {mark}
              </li>
            ))}
          </ul>
        </Reveal>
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
  link: { label: string; href: string; external?: boolean };
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-20 border-t border-white/[0.07]">
      <div className="mx-auto max-w-[1344px] px-6 md:px-12">
        <div className="grid gap-8 py-20 md:grid-cols-12 md:py-32">
          <div className="md:col-span-7">
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/25">{label}</p>
            <h2 className="mt-5 max-w-[620px] text-[clamp(34px,4.2vw,50px)] font-medium leading-[1.02] tracking-[-0.026em]">
              {title}
            </h2>
          </div>
          <div className="md:col-span-5 md:pt-9">
            <p className="max-w-[420px] text-[14.5px] leading-[1.7] text-white/42">{copy}</p>
            <SectionLink {...link} />
          </div>
        </div>

        <div className="pb-16 md:pb-24">{children}</div>
      </div>
    </section>
  );
}

function SectionLink({
  label,
  href,
  external,
}: {
  label: string;
  href: string;
  external?: boolean;
}) {
  const className =
    "group mt-6 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-white/55 transition-colors hover:text-white";
  const inner = (
    <>
      {label}
      <ArrowUpRight
        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
        aria-hidden="true"
      />
    </>
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noreferrer" className={className}>
        {inner}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {inner}
    </Link>
  );
}

function Stage({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn(styles.stage, className)}>
      <div className={styles.stageInner}>{children}</div>
    </div>
  );
}

function FeatureGrid({
  features,
}: {
  features: { title: string; copy: string; kind: FeatureVisualKind }[];
}) {
  return (
    <div className={cn("mt-3 grid md:grid-cols-2", styles.featureGrid)}>
      {features.map((feature) => (
        <div key={feature.title} className={cn("flex flex-col p-5 sm:p-7 md:p-8", styles.featureCell)}>
          <FeatureVisual kind={feature.kind} />
          <div className="mt-auto pt-6 md:pt-8">
            <h3 className="text-[13px] font-medium text-white/85">{feature.title}</h3>
            <p className="mt-2 max-w-[380px] text-[12.5px] leading-[1.65] text-white/35">{feature.copy}</p>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ── Proof band ──────────────────────────────────────────────────────────── */

function EvidenceBand() {
  return (
    <section className="border-t border-white/[0.07]" aria-labelledby="evidence-title">
      <div className="mx-auto max-w-[1344px] px-6 py-20 md:px-12 md:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/25">05 / Evidence</p>
            <h2
              id="evidence-title"
              className="mt-4 text-[clamp(28px,3.4vw,40px)] font-medium tracking-[-0.025em]"
            >
              The problem is not theoretical.
            </h2>
          </div>
          <a
            href="/security"
            className="group inline-flex items-center gap-1.5 text-[12.5px] text-white/45 transition-colors hover:text-white"
          >
            Read the safety model
            <ArrowUpRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </a>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2">
          <article className={cn(styles.proofWhite, "flex min-h-[340px] flex-col rounded-xl p-7 md:p-10")}>
            <p className="text-[clamp(54px,6.4vw,80px)] font-medium leading-none tracking-[-0.045em]">75.7%</p>
            <p className="mt-6 max-w-[390px] text-[19px] leading-[1.25] tracking-[-0.015em]">
              of 642 subscription sites and apps used at least one dark pattern.
            </p>
            <div className="mt-auto flex items-center justify-between gap-4 pt-12 text-[10.5px] text-black/45">
              <span>ICPEN global sweep</span>
              <span className="font-mono">2024</span>
            </div>
          </article>

          <article className={cn(styles.proofAmber, "flex min-h-[340px] flex-col rounded-xl p-7 md:p-10")}>
            <p className="text-[clamp(54px,6.4vw,80px)] font-medium leading-none tracking-[-0.045em]">$2.5B</p>
            <p className="mt-6 max-w-[390px] text-[19px] leading-[1.25] tracking-[-0.015em]">
              paid by Amazon to settle FTC claims over hard-to-cancel Prime flows.
            </p>
            <div className="mt-auto flex items-center justify-between gap-4 pt-12 text-[10.5px] text-black/50">
              <span>US Federal Trade Commission</span>
              <span className="font-mono">2025</span>
            </div>
          </article>
        </div>

        <p className="mt-4 text-[10.5px] text-white/25">
          Figures from public consumer-protection research. Automated findings are informational, not legal advice.
        </p>
      </div>
    </section>
  );
}

/* ── Prefooter and footer ────────────────────────────────────────────────── */

function Prefooter() {
  return (
    <section className="border-t border-white/[0.07]" aria-labelledby="prefooter-title">
      <div className="mx-auto max-w-[980px] px-6 py-24 text-center md:py-36">
        <h2
          id="prefooter-title"
          className="text-[clamp(40px,6vw,76px)] font-medium leading-[0.98] tracking-[-0.035em]"
        >
          Browse with a second
          <br />
          pair of eyes.
        </h2>
        <p className="mx-auto mt-6 max-w-[430px] text-[14.5px] leading-relaxed text-white/40">
          Detect the manipulation. Keep the decision. Leave with a record.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <a
            href={EXTENSION}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-[#e7e7e8] px-5 text-[13.5px] font-semibold text-[#08090a] transition-all hover:-translate-y-0.5 hover:bg-white"
          >
            Get the extension
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <a
            href={REPO}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-full border border-white/12 px-5 text-[13.5px] text-white/60 transition-colors hover:border-white/25 hover:text-white"
          >
            <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
            Read the source
          </a>
        </div>
        <div className="mt-8 flex justify-center">
          <LiveChip />
        </div>
      </div>
    </section>
  );
}

function SiteFooter() {
  const columns: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
    {
      title: "Product",
      links: [
        { label: "Browser extension", href: EXTENSION, external: true },
        { label: "Web app", href: "/dashboard" },
        { label: "See it cancel", href: "/#private" },
        { label: "Pricing", href: "/pricing" },
      ],
    },
    {
      title: "Safety",
      links: [
        { label: "Safety model", href: "/security" },
        { label: "Privacy", href: "/privacy" },
        { label: "Threat model", href: `${EXTENSION}#security-model`, external: true },
        { label: "Report an issue", href: ISSUES, external: true },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Documentation", href: `${REPO}#readme`, external: true },
        { label: "API", href: `${REPO}#api`, external: true },
        { label: "Changelog", href: `${REPO}/commits/main`, external: true },
        { label: "Source", href: REPO, external: true },
      ],
    },
  ];

  return (
    <footer className="border-t border-white/[0.07]">
      <div className="mx-auto max-w-[1344px] px-6 py-14 md:px-12 md:py-16">
        <div className="grid gap-12 md:grid-cols-[1.6fr_repeat(3,1fr)]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label="TrapKiller home">
              <span className="flex h-7 w-7 items-center justify-center rounded-[8px] bg-[#ffd54a]">
                <Shield className="h-4 w-4 text-[#111827]" strokeWidth={2.4} aria-hidden="true" />
              </span>
              <span className="text-[15px] font-semibold">TrapKiller</span>
            </Link>
            <p className="mt-4 max-w-[280px] text-[11.5px] leading-relaxed text-white/30">
              An independent consumer-protection agent. Detect the pattern, keep the decision, leave with a record.
            </p>
            <a
              href={REPO}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-1.5 text-[11.5px] text-white/40 transition-colors hover:text-white"
            >
              <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
              Source on GitHub
            </a>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/25">{column.title}</p>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-[11.5px] text-white/40 transition-colors hover:text-white"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-[11.5px] text-white/40 transition-colors hover:text-white"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] pt-6 text-[10.5px] text-white/22">
          <p>© 2026 TrapKiller. Automated findings are informational, not legal advice.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="transition-colors hover:text-white/60">
              Privacy
            </Link>
            <Link href="/security" className="transition-colors hover:text-white/60">
              Security
            </Link>
            <span className="font-mono text-white/15">/ai</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
