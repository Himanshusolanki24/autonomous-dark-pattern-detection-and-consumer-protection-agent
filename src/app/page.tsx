import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Hand,
  Lock,
  PlayCircle,
  Shield,
  ShieldCheck,
  Sparkles,
  StopCircle,
  type LucideIcon,
} from "lucide-react";
import { HeroCase } from "@/components/landing/HeroCase";
import { SystemMap } from "@/components/landing/SystemMap";
import { PipelineWalkthrough } from "@/components/landing/PipelineWalkthrough";
import { PatternShowcase } from "@/components/landing/PatternShowcase";
import { AutoPayComparison } from "@/components/landing/AutoPayComparison";
import { PricingSection } from "@/components/landing/PricingSection";
import { Marquee, Reveal, ScrollProgress, SpotlightCard, Stagger, StaggerItem } from "@/components/ui/motion";

const REPO = "https://github.com/Himanshusolanki24/autonomous-dark-pattern-detection-and-consumer-protection-agent";

const EVIDENCE = [
  {
    figure: "75.7%",
    text: "of 642 subscription sites and apps used at least one dark pattern",
    source: "ICPEN global sweep, 2024",
    glow: "rgba(99,102,241,0.16)",
  },
  {
    figure: "13",
    text: "dark pattern categories are banned in India under CCPA guidelines",
    source: "Central Consumer Protection Authority, 2023",
    glow: "rgba(251,191,36,0.14)",
  },
  {
    figure: "$2.5B",
    text: "paid by Amazon to settle FTC claims over hard-to-cancel Prime flows",
    source: "US Federal Trade Commission, 2025",
    glow: "rgba(56,189,248,0.14)",
  },
];

const PATTERNS = [
  "Confirmshaming",
  "Roach motel",
  "Forced continuity",
  "False urgency",
  "Hidden costs",
  "Bait and switch",
  "Drip pricing",
  "Nagging",
  "Obstruction",
  "Sneaking",
  "Social proof",
  "Scarcity",
  "Disguised ads",
];

const GUARDRAILS: { title: string; body: string; tag: string; icon: LucideIcon; accent: string }[] = [
  {
    title: "Never makes the final click alone",
    body: "The irreversible confirm button is architecturally frozen until you click Approve. Reject, and the session aborts cleanly.",
    tag: "Human-in-the-loop",
    icon: Hand,
    accent: "text-amber-400",
  },
  {
    title: "Immune to prompt injection",
    body: "Website copy is treated strictly as untrusted evidence. The agent can only invoke four safe primitives: click, type, scroll, and wait.",
    tag: "4 bounded actions",
    icon: FileCheck2,
    accent: "text-indigo-400",
  },
  {
    title: "SSRF firewall & zero secret retention",
    body: "DNS validation blocks private IPs and cloud metadata endpoints. Session credentials stay in memory only and wipe on exit.",
    tag: "Network isolation",
    icon: Lock,
    accent: "text-sky-400",
  },
  {
    title: "Emergency stop checked every step",
    body: "Before every browser click, TrapKiller checks your live abort state in storage and logs every step for tamper-proof audits.",
    tag: "Instant kill switch",
    icon: StopCircle,
    accent: "text-emerald-400",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#06080f] text-zinc-100 selection:bg-indigo-500 selection:text-white">
      <ScrollProgress />

      {/* Linear-style Sticky Glass Header */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#06080f]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[64px] max-w-[1180px] items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5" aria-label="TrapKiller home">
            <span className="relative flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 text-white shadow-[0_0_24px_-4px_rgba(99,102,241,0.8)]">
              <Shield className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full border-2 border-[#06080f] bg-amber-400" />
            </span>
            <span className="font-display text-[17px] font-bold tracking-tight text-white">TrapKiller</span>
          </Link>

          <nav className="hidden items-center gap-6 text-[13px] font-medium text-zinc-400 md:flex" aria-label="Sections">
            <a href="#pipeline" className="transition-colors hover:text-white">Pipeline</a>
            <a href="#system" className="transition-colors hover:text-white">Architecture</a>
            <a href="#catches" className="transition-colors hover:text-white">Dark Patterns</a>
            <a href="#compare" className="transition-colors hover:text-white">AutoPay vs Us</a>
            <a href="#safety" className="transition-colors hover:text-white">Security</a>
            <a href="#pricing" className="transition-colors hover:text-white">Pricing</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <Link
              href="/demo"
              className="hidden h-9 items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-[12.5px] font-medium text-zinc-300 transition-colors hover:border-white/20 hover:text-white sm:inline-flex"
            >
              <PlayCircle className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              Demo
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-4 text-[13px] font-semibold text-white shadow-[0_1px_0_rgba(255,255,255,0.2)_inset,0_10px_24px_-10px_rgba(99,102,241,0.9)] transition-all hover:from-indigo-400 hover:to-indigo-600 active:scale-[0.97]"
            >
              Open App
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* Hero Section (Linear + Browserbase Aesthetic) */}
        <section className="relative overflow-hidden pb-20 pt-14 sm:pb-28 sm:pt-20">
          {/* Ambient radial glow + subtle architectural grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_-10%,rgba(99,102,241,0.22),transparent),radial-gradient(ellipse_50%_40%_at_85%_20%,rgba(14,165,233,0.12),transparent)]"
          />
          <div
            aria-hidden="true"
            className="lab-grid-dark pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(75%_65%_at_50%_15%,black,transparent)]"
          />

          <div className="relative mx-auto grid max-w-[1180px] items-center gap-12 px-5 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
            <div>
              <Reveal>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] py-1 pl-1.5 pr-3.5 text-[11.5px] font-medium text-zinc-300 backdrop-blur-md">
                  <span className="inline-flex items-center gap-1 rounded-full bg-indigo-500/20 px-2 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-indigo-300 ring-1 ring-indigo-400/30">
                    <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                    AI Agent
                  </span>
                  CCPA &amp; FTC Consumer Protection Guard
                </div>
              </Reveal>

              <Reveal delay={0.06}>
                <h1 className="font-display mt-6 text-[44px] font-bold leading-[1.02] tracking-[-0.035em] text-white sm:text-[62px]">
                  Leaving should be{" "}
                  <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-amber-300 bg-clip-text text-transparent">
                    as easy as joining
                  </span>
                  .
                </h1>
              </Reveal>

              <Reveal delay={0.12}>
                <p className="mt-6 max-w-xl text-[16.5px] leading-relaxed text-zinc-400">
                  TrapKiller is an autonomous consumer protection agent. It scans websites for manipulative dark
                  patterns, navigates multi-screen cancellation mazes in a real cloud browser,{" "}
                  <strong className="font-semibold text-zinc-100">pauses for your approval</strong> before the final
                  click, and saves cryptographic screenshot proof.
                </p>
              </Reveal>

              <Reveal delay={0.18}>
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  <Link
                    href="/dashboard"
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 text-[14.5px] font-semibold text-zinc-950 shadow-[0_12px_32px_-12px_rgba(255,255,255,0.45)] transition-all hover:-translate-y-0.5 hover:bg-zinc-100 active:scale-[0.98]"
                  >
                    Launch Live Agent
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/scanner"
                    className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 text-[14.5px] font-medium text-zinc-200 backdrop-blur transition-colors hover:border-white/30 hover:bg-white/[0.08]"
                  >
                    Scan a Page Free
                  </Link>
                </div>
              </Reveal>

              {/* Trust & Capability Highlights */}
              <Reveal delay={0.24}>
                <dl className="mt-10 grid grid-cols-3 gap-5 border-t border-white/10 pt-6">
                  {[
                    ["13", "CCPA dark pattern classes"],
                    ["94%", "MiniLM neural accuracy"],
                    ["100%", "Human-approved clicks"],
                  ].map(([value, label]) => (
                    <div key={label}>
                      <dt className="font-display text-[24px] font-bold leading-none tabular-nums text-white sm:text-[28px]">
                        {value}
                      </dt>
                      <dd className="mt-1.5 text-[11.5px] leading-snug text-zinc-400">{label}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            </div>

            <Reveal delay={0.15} y={24}>
              <HeroCase />
            </Reveal>
          </div>
        </section>

        {/* Pattern Watchlist Ticker */}
        <section
          className="border-y border-white/[0.08] bg-[#0a0e19]"
          aria-label="Dark patterns detected by TrapKiller"
        >
          <div className="mx-auto flex max-w-[1180px] items-center gap-4 px-5 py-4 sm:px-8">
            <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.16em] text-amber-400">
              Watchlist · 13 Traps
            </span>
            <Marquee
              className="min-w-0 flex-1 [mask-image:linear-gradient(90deg,transparent,black_6%,black_94%,transparent)]"
              duration={44}
            >
              {PATTERNS.map((p) => (
                <span
                  key={p}
                  className="whitespace-nowrap rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11.5px] font-medium text-zinc-300"
                >
                  {p}
                </span>
              ))}
            </Marquee>
          </div>
        </section>

        {/* Regulatory Proof & Why Now */}
        <section className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8 sm:py-24" aria-labelledby="why-now">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-indigo-400">
                  Global Regulatory Record
                </p>
                <h2
                  id="why-now"
                  className="font-display mt-3 text-[32px] font-bold leading-[1.1] text-white sm:text-[42px]"
                >
                  Regulators already call these tricks illegal. Most sites still use them.
                </h2>
              </div>
            </Reveal>
            <Reveal delay={0.08}>
              <p className="max-w-xs text-[13.5px] leading-relaxed text-zinc-400">
                Built to enforce consumer rights where manual cancellations fail.
              </p>
            </Reveal>
          </div>

          <Stagger className="mt-10 grid gap-4 sm:grid-cols-3">
            {EVIDENCE.map((e) => (
              <StaggerItem key={e.figure}>
                <SpotlightCard
                  glow={e.glow}
                  className="h-full rounded-2xl border border-white/10 bg-[#0b101d] p-6 transition-colors hover:border-white/20"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <p className="font-display text-[46px] font-bold leading-none tracking-tight text-white sm:text-[54px]">
                        {e.figure}
                      </p>
                      <p className="mt-4 text-[14px] leading-relaxed text-zinc-300">{e.text}</p>
                    </div>
                    <p className="mt-5 border-t border-white/[0.08] pt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                      {e.source}
                    </p>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        {/* Interactive 6-Stage LangGraph Pipeline Walkthrough (Stripe style) */}
        <PipelineWalkthrough />

        {/* Interactive Node Schematic */}
        <SystemMap />

        {/* Spotlight Bento Grid of Dark Patterns (Linear + Raycast style) */}
        <PatternShowcase />

        {/* Interactive AutoPay vs TrapKiller Toggle + Full Comparison */}
        <AutoPayComparison />

        {/* Security & Trust Architecture */}
        <section
          id="safety"
          className="scroll-mt-20 border-t border-white/[0.08] bg-[#06080f] py-20 sm:py-28"
          aria-labelledby="safety-heading"
        >
          <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
            <Reveal>
              <div className="flex flex-wrap items-end justify-between gap-6">
                <div className="max-w-2xl">
                  <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Built for Zero-Trust Security
                  </p>
                  <h2
                    id="safety-heading"
                    className="font-display mt-3 text-[32px] font-bold leading-[1.1] text-white sm:text-[42px]"
                  >
                    Autonomous speed. Human-enforced safety.
                  </h2>
                </div>
                <Link
                  href="/security"
                  className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-indigo-400 transition-colors hover:text-indigo-300"
                >
                  Read full security architecture
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>

            <Stagger className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {GUARDRAILS.map((g) => {
                const Icon = g.icon;
                return (
                  <StaggerItem key={g.title}>
                    <SpotlightCard
                      glow="rgba(52,211,153,0.12)"
                      className="h-full rounded-2xl border border-white/10 bg-[#0b101d] p-5 transition-colors hover:border-white/20"
                    >
                      <div className="flex h-full flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                              <Icon className={`h-4 w-4 ${g.accent}`} aria-hidden="true" />
                            </span>
                            <span className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-zinc-400">
                              {g.tag}
                            </span>
                          </div>
                          <h3 className="font-display mt-4 text-[17px] font-semibold leading-snug text-white">
                            {g.title}
                          </h3>
                          <p className="mt-2 text-[13px] leading-relaxed text-zinc-400">{g.body}</p>
                        </div>
                        <p className="mt-4 flex items-center gap-1.5 text-[11.5px] font-medium text-emerald-400">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Verified at runtime
                        </p>
                      </div>
                    </SpotlightCard>
                  </StaggerItem>
                );
              })}
            </Stagger>
          </div>
        </section>

        {/* Compact INR Pricing Section */}
        <PricingSection />

        {/* Final Call to Action */}
        <section className="mx-auto max-w-[1180px] px-5 py-20 sm:px-8">
          <Reveal>
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-br from-[#12182b] via-[#0c101d] to-[#080b14] px-8 py-12 text-white shadow-[0_32px_90px_-36px_rgba(99,102,241,0.5)] sm:px-12 sm:py-16">
              <div aria-hidden="true" className="lab-grid-dark absolute inset-0 opacity-50" />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-amber-400/15 blur-3xl"
              />
              <div className="relative flex flex-col items-start justify-between gap-7 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-amber-400">
                    Try the Sandbox Now
                  </p>
                  <h2 className="font-display mt-3 max-w-lg text-[30px] font-bold leading-tight sm:text-[40px]">
                    Watch the agent defeat a page built to trap you.
                  </h2>
                  <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-zinc-400">
                    Launch a run on the built-in StreamVault dark-pattern sandbox. Real LangGraph execution, safe local
                    testing, zero external charges.
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap gap-3">
                  <Link
                    href="/dashboard"
                    className="inline-flex h-12 items-center gap-2 rounded-xl bg-amber-400 px-6 text-[14.5px] font-bold text-zinc-950 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-amber-300 active:scale-[0.98]"
                  >
                    Open TrapKiller
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/demo"
                    className="inline-flex h-12 items-center rounded-xl border border-white/20 bg-white/[0.04] px-5 text-[14px] font-medium text-white transition-colors hover:border-white/40 hover:bg-white/[0.08]"
                  >
                    Watch Interactive Demo
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-white/[0.08] bg-[#05070d]">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-4 px-5 py-8 text-[12.5px] text-zinc-500 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-500/20 text-amber-400 ring-1 ring-indigo-500/30">
              <Shield className="h-3 w-3" strokeWidth={2.5} aria-hidden="true" />
            </span>
            <p>TrapKiller · Autonomous Dark Pattern Protection. Automated findings are informational, not legal advice.</p>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/pricing" className="transition-colors hover:text-zinc-200">
              Pricing (₹ INR)
            </Link>
            <Link href="/security" className="transition-colors hover:text-zinc-200">
              Security
            </Link>
            <a href={REPO} target="_blank" rel="noreferrer" className="font-medium transition-colors hover:text-white">
              Source on GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
