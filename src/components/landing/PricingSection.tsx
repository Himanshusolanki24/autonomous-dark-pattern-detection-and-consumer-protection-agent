"use client";

import Link from "next/link";
import { ArrowRight, Building2, Check, Clock, Shield, Sparkles, Zap } from "lucide-react";
import { Reveal, SpotlightCard } from "@/components/ui/motion";

export function PricingSection() {
  return (
    <section
      id="pricing"
      className="relative scroll-mt-20 border-t border-white/[0.08] bg-[#070a12] py-16 sm:py-20"
      aria-labelledby="pricing-heading"
    >
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-300">
              <Sparkles className="h-3 w-3 text-amber-400" aria-hidden="true" />
              Transparent Pricing in ₹ INR
            </span>
            <h2
              id="pricing-heading"
              className="font-display mt-3 text-[28px] font-bold tracking-tight text-white sm:text-[36px]"
            >
              No hidden fees.{" "}
              <span className="bg-gradient-to-r from-indigo-400 via-sky-400 to-amber-300 bg-clip-text text-transparent">
                Never a trap
              </span>{" "}
              to cancel traps.
            </h2>
            <p className="mt-2.5 text-[14px] text-zinc-400">
              Start free, grab a one-time 24-hour pass to cancel everything today with zero recurring billing, or
              upgrade for ongoing protection.
            </p>
          </div>
        </Reveal>

        {/* Compact 4-Column Grid */}
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* 1. Free Starter */}
          <SpotlightCard
            glow="rgba(148,163,184,0.12)"
            className="flex flex-col rounded-2xl border border-white/10 bg-[#0b101d] p-5 transition-colors hover:border-white/20"
          >
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-zinc-400">Free</span>
                <span className="rounded border border-white/10 bg-white/[0.04] px-1.5 py-0.5 text-[9.5px] text-zinc-400">
                  Read-only
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-display text-[30px] font-bold text-white">₹0</span>
                <span className="text-[12px] text-zinc-500">/ forever</span>
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
                Scan any checkout or subscription page for dark patterns.
              </p>

              <ul className="mt-4 flex-1 space-y-2 border-t border-white/[0.08] pt-4 text-[12px] text-zinc-300">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>Unlimited page scans</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>13 dark pattern classes</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>StreamVault test site access</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  <span>1 demo agent trial run</span>
                </li>
              </ul>

              <Link
                href="/dashboard"
                className="mt-5 inline-flex h-9 w-full items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-[12.5px] font-semibold text-white transition-colors hover:bg-white/[0.08]"
              >
                Start Free
              </Link>
            </div>
          </SpotlightCard>

          {/* 2. 24-Hour Day Pass */}
          <div className="relative flex flex-col rounded-2xl border border-amber-400/70 bg-gradient-to-b from-amber-500/[0.12] via-[#10131e] to-[#0b101d] p-5 shadow-[0_12px_40px_-16px_rgba(251,191,36,0.35)]">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-950 shadow-sm">
                <Clock className="h-2.5 w-2.5" />
                24-Hour Day Pass
              </span>
            </div>

            <div className="mt-1 flex items-center justify-between">
              <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-amber-300">
                One-Time Freedom
              </span>
              <span className="rounded bg-amber-400/15 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-300">
                No Renewal
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-1">
              <span className="font-display text-[30px] font-bold text-white">₹149</span>
              <span className="text-[12px] text-zinc-400">/ 24 hours</span>
            </div>
            <p className="mt-1 text-[12.5px] font-medium leading-relaxed text-zinc-200">
              Cancel all your services in one day. Access ends automatically after 24 hours.
            </p>

            <ul className="mt-4 flex-1 space-y-2 border-t border-amber-400/20 pt-4 text-[12px] text-zinc-200">
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span className="font-semibold text-white">Unlimited cancellations for 24h</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>TinyFish anti-bot cloud browser</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>Human-approval safety gate</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>Verified screenshot proof export</span>
              </li>
              <li className="flex items-center gap-2">
                <Zap className="h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span className="font-semibold text-amber-300">100% Zero recurring charge</span>
              </li>
            </ul>

            <Link
              href="/pricing"
              className="mt-5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-amber-400 text-[12.5px] font-bold text-zinc-950 shadow-sm transition-all hover:bg-amber-300 active:scale-[0.98]"
            >
              Get 24h Pass (₹149)
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* 3. Monthly Pro */}
          <SpotlightCard
            glow="rgba(99,102,241,0.18)"
            className="flex flex-col rounded-2xl border border-indigo-500/40 bg-gradient-to-b from-indigo-500/[0.08] to-[#0b101d] p-5 transition-colors hover:border-indigo-400/70"
          >
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-indigo-300">
                  Monthly Pro
                </span>
                <span className="rounded bg-indigo-500/20 px-1.5 py-0.5 text-[9.5px] font-bold text-indigo-200">
                  Subscription
                </span>
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-display text-[30px] font-bold text-white">₹249</span>
                <span className="text-[12px] text-zinc-400">/ month</span>
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
                Continuous protection and anytime cancellation for active digital users.
              </p>

              <ul className="mt-4 flex-1 space-y-2 border-t border-white/[0.08] pt-4 text-[12px] text-zinc-300">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                  <span className="font-medium text-white">Unlimited cancellations anytime</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                  <span>Priority cloud browser queue</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                  <span>Permanent proof archive vault</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                  <span>Neo4j path memory insights</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-indigo-400" />
                  <span>1-click cancel with no questions</span>
                </li>
              </ul>

              <Link
                href="/pricing"
                className="mt-5 inline-flex h-9 w-full items-center justify-center rounded-lg bg-indigo-500 text-[12.5px] font-semibold text-white shadow-sm transition-colors hover:bg-indigo-400 active:scale-[0.98]"
              >
                Start Pro (₹249/mo)
              </Link>
            </div>
          </SpotlightCard>

          {/* 4. Enterprise & API */}
          <SpotlightCard
            glow="rgba(56,189,248,0.14)"
            className="flex flex-col rounded-2xl border border-white/10 bg-[#0b101d] p-5 transition-colors hover:border-white/20"
          >
            <div className="flex h-full flex-col">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10.5px] font-bold uppercase tracking-wider text-zinc-400">
                  B2B &amp; API
                </span>
                <Building2 className="h-3.5 w-3.5 text-zinc-400" />
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="font-display text-[30px] font-bold text-white">₹2,499</span>
                <span className="text-[12px] text-zinc-500">/ month</span>
              </div>
              <p className="mt-1 text-[12.5px] leading-relaxed text-zinc-400">
                For fintechs, neobanks, and e-commerce compliance teams.
              </p>

              <ul className="mt-4 flex-1 space-y-2 border-t border-white/[0.08] pt-4 text-[12px] text-zinc-300">
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span>White-label &quot;Cancel for Me&quot; API</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span>Checkout compliance scanner</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span>Webhook &amp; SIEM audit logs</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                  <span>Dedicated SLA &amp; legal reporting</span>
                </li>
              </ul>

              <Link
                href="/dashboard"
                className="mt-5 inline-flex h-9 w-full items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-[12.5px] font-semibold text-white transition-colors hover:bg-white/[0.08]"
              >
                Contact Sales / API
              </Link>
            </div>
          </SpotlightCard>
        </div>

        {/* Compact Trust Guarantee & AutoPay comparison */}
        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-[12px] text-zinc-300">
            <Shield className="h-4 w-4 shrink-0 text-indigo-400" />
            <span>
              <strong className="text-white">Anti-Forced-Continuity:</strong> The 24h Pass is a 1-time charge. No
              recurring mandate is created on UPI or cards.
            </span>
          </div>

          <div className="flex items-center gap-2.5 rounded-xl border border-amber-400/25 bg-amber-400/[0.05] px-4 py-3 text-[12px] text-zinc-300">
            <Zap className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              <strong className="text-white">Better than AutoPay revokes:</strong> Blocking a mandate leaves the
              contract open to penalty fees. TrapKiller officially terminates the service at source.
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
