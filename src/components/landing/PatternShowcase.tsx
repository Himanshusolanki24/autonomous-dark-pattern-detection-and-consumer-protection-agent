"use client";

import { AlertTriangle, Clock, EyeOff, Lock, Receipt, Repeat, ShieldAlert } from "lucide-react";
import { Reveal, SpotlightCard, Stagger, StaggerItem } from "@/components/ui/motion";
import { cn } from "@/lib/utils";

const PATTERNS = [
  {
    name: "Confirmshaming",
    law: "CCPA Sec 2(e) · Banned",
    quote: "“No thanks, I hate saving money and prefer paying full price”",
    trick: "Uses guilt and manipulative phrasing on opt-out buttons so you click Keep Plan instead.",
    counter: "AI detects emotional manipulation and isolates the real cancellation path.",
    confidence: "96% neural match",
    icon: AlertTriangle,
    accent: "text-rose-400",
    glow: "rgba(244,63,94,0.14)",
  },
  {
    name: "Roach Motel",
    law: "FTC 16 CFR 425 · Illegal",
    quote: "One-click signup, five nested screens & hidden gray links to leave",
    trick: "Makes joining effortless while burying the exit deep inside secondary billing sub-menus.",
    counter: "Neo4j knowledge graph remembers proven multi-step routes for instant exit.",
    confidence: "94% graph + rules",
    icon: Lock,
    accent: "text-amber-400",
    glow: "rgba(251,191,36,0.14)",
  },
  {
    name: "Forced Continuity",
    law: "CCPA & EU DSA · Banned",
    quote: "“7-day free trial” silently auto-bills ₹1,499/mo with no reminder",
    trick: "Collects card/UPI up front and relies on forgotten expiration dates to trigger recurring charges.",
    counter: "Flags silent auto-renewal clauses on checkout before you ever submit payment.",
    confidence: "93% classifier",
    icon: Repeat,
    accent: "text-indigo-400",
    glow: "rgba(99,102,241,0.16)",
  },
  {
    name: "False Urgency",
    law: "CCPA Clause 1 · Banned",
    quote: "“Offer expires in 04:59 — 2 seats left at this price!”",
    trick: "Artificial countdown timers and fake scarcity banners rush you before you read terms.",
    counter: "MiniLM detector strips urgency framing and surfaces the underlying plan terms.",
    confidence: "95% neural match",
    icon: Clock,
    accent: "text-sky-400",
    glow: "rgba(56,189,248,0.15)",
  },
  {
    name: "Drip Pricing",
    law: "CCPA Clause 5 · Banned",
    quote: "₹499 plan jumps to ₹782 at the final gateway with ‘platform fee’",
    trick: "Hides mandatory surcharges, taxes, or pre-ticked add-ons until the final payment step.",
    counter: "Scans full JS-rendered checkout DOM to uncover hidden fees before checkout.",
    confidence: "91% rule engine",
    icon: Receipt,
    accent: "text-emerald-400",
    glow: "rgba(52,211,153,0.14)",
  },
  {
    name: "Obstruction",
    law: "FTC Click-to-Cancel",
    quote: "“Pause subscription for 3 months” masquerading as ‘Cancel’",
    trick: "Swaps button hierarchy and disguises temporary pauses as permanent termination.",
    counter: "Verifies the post-click confirmation page to confirm true cancellation, never a pause.",
    confidence: "97% verified",
    icon: EyeOff,
    accent: "text-violet-400",
    glow: "rgba(139,92,246,0.15)",
  },
];

export function PatternShowcase() {
  return (
    <section
      id="catches"
      className="relative scroll-mt-20 border-t border-white/[0.08] bg-[#070a12] py-20 sm:py-28"
      aria-labelledby="catches-heading"
    >
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-amber-400">
                <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
                13 Regulated Dark Patterns
              </p>
              <h2
                id="catches-heading"
                className="font-display mt-3 text-[32px] font-bold leading-[1.1] tracking-tight text-white sm:text-[42px]"
              >
                Every finding quotes the exact sentence that proves it.
              </h2>
            </div>
            <p className="max-w-sm text-[14px] leading-relaxed text-zinc-400">
              No vague warnings. TrapKiller inspects live buttons and text across all 13 CCPA &amp; FTC dark pattern
              classes and locks the evidence.
            </p>
          </div>
        </Reveal>

        <Stagger className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PATTERNS.map((p) => {
            const Icon = p.icon;
            return (
              <StaggerItem key={p.name}>
                <SpotlightCard
                  glow={p.glow}
                  className="h-full rounded-2xl border border-white/10 bg-[#0b101d] p-6 transition-colors hover:border-white/20"
                >
                  <div className="flex h-full flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                          <Icon className={cn("h-4 w-4", p.accent)} aria-hidden="true" />
                        </span>
                        <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-0.5 font-mono text-[10px] text-zinc-400">
                          {p.law}
                        </span>
                      </div>

                      <h3 className="font-display mt-4 text-[20px] font-bold text-white">{p.name}</h3>

                      <blockquote className="mt-3 rounded-xl border-l-2 border-amber-400 bg-amber-400/[0.06] px-3.5 py-2.5 text-[13px] italic leading-snug text-amber-100/90">
                        {p.quote}
                      </blockquote>

                      <p className="mt-3 text-[13px] leading-relaxed text-zinc-400">{p.trick}</p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/[0.08] pt-3.5">
                      <span className="text-[12px] font-medium text-zinc-200">{p.counter}</span>
                    </div>
                    <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-500">
                      {p.confidence}
                    </p>
                  </div>
                </SpotlightCard>
              </StaggerItem>
            );
          })}
        </Stagger>
      </div>
    </section>
  );
}
