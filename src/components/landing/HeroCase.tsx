"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, Lock, MousePointer2, RotateCcw, ShieldCheck, Sparkles, TriangleAlert } from "lucide-react";
import { Stamp } from "@/components/ui/case";
import { cn } from "@/lib/utils";

interface PresetCase {
  id: string;
  tab: string;
  brand: string;
  initial: string;
  gradient: string;
  url: string;
  plan: string;
  trapScore: number;
  trap1Label: string;
  trap1Copy: string;
  trap2Label: string;
  trap2Copy: string;
  safeAction: string;
}

const PRESETS: PresetCase[] = [
  {
    id: "streamvault",
    tab: "StreamVault OTT",
    brand: "StreamVault",
    initial: "S",
    gradient: "from-rose-500 to-violet-600",
    url: "streamvault.example/account/cancel",
    plan: "Premium 4K · ₹649 / month · loses offline downloads",
    trapScore: 84,
    trap1Label: "Retention trap",
    trap1Copy: "Last chance: keep your plan 1 month free. We’ll pause, not cancel.",
    trap2Label: "Confirmshaming",
    trap2Copy: "No thanks, I don’t want to keep my savings & benefits",
    safeAction: "Yes, permanently cancel my subscription",
  },
  {
    id: "pulsegym",
    tab: "PulseGym Pass",
    brand: "PulseGym",
    initial: "P",
    gradient: "from-amber-500 to-orange-600",
    url: "pulsegym.in/billing/membership/exit",
    plan: "All-Access Pro · ₹1,999 / month · early exit warning",
    trapScore: 91,
    trap1Label: "Obstruction",
    trap1Copy: "To cancel instantly, call customer care Mon–Fri 10am–1pm or visit branch.",
    trap2Label: "False urgency",
    trap2Copy: "Your ₹2,500 joining waiver expires in 04:59 if you leave now",
    safeAction: "Proceed to online cancellation request",
  },
  {
    id: "cloudsuite",
    tab: "CloudSuite AI",
    brand: "CloudSuite",
    initial: "C",
    gradient: "from-sky-500 to-indigo-600",
    url: "app.cloudsuite.io/settings/plan/confirm",
    plan: "Pro Seat · ₹1,499 / month · auto-renews in 2 days",
    trapScore: 76,
    trap1Label: "Forced continuity",
    trap1Copy: "Downgrading converts to a ₹499/mo archive storage plan automatically.",
    trap2Label: "Misdirection",
    trap2Copy: "Keep Pro Workspace & 500GB Vault (Recommended)",
    safeAction: "Terminate billing & close workspace",
  },
];

const BEAT_MS = 1550;
const LAST = 5;

const COPY = [
  "Scanning DOM & page copy with MiniLM + rules…",
  "Trap 1 flagged & exact phrase locked as evidence",
  "Trap 2 flagged · safe exit button isolated",
  "Paused at irreversible click · awaiting your approval",
  "Human approval verified · executing final click",
  "Cancelled · screenshot & SHA-256 proof archived",
] as const;

function Flag({
  on,
  label,
  tone = "marker",
  children,
}: {
  on: boolean;
  label: string;
  tone?: "marker" | "danger";
  children: React.ReactNode;
}) {
  return (
    <div className="relative">
      {children}
      <AnimatePresence>
        {on && (
          <motion.div
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", stiffness: 380, damping: 24 }}
            className={cn(
              "pointer-events-none absolute -inset-1 rounded-xl border",
              tone === "danger"
                ? "border-rose-400/80 shadow-[0_0_20px_-6px_rgba(244,63,94,0.55)]"
                : "border-amber-400/80 shadow-[0_0_20px_-6px_rgba(251,191,36,0.5)]"
            )}
          >
            <span
              className={cn(
                "absolute -top-2.5 right-3 inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-mono text-[9.5px] font-bold uppercase tracking-wider shadow-sm",
                tone === "danger" ? "bg-rose-500 text-white" : "bg-amber-400 text-zinc-950"
              )}
            >
              <TriangleAlert className="h-2.5 w-2.5" aria-hidden="true" />
              {label}
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function HeroCase() {
  const reduce = useReducedMotion();
  const [presetIdx, setPresetIdx] = useState(0);
  const [step, setStep] = useState(0);
  const [pausedByUser, setPausedByUser] = useState(false);

  const preset = PRESETS[presetIdx];

  useEffect(() => {
    if (reduce || pausedByUser) return;
    const t = setTimeout(
      () => setStep((s) => (s >= LAST ? 0 : s + 1)),
      step === LAST ? BEAT_MS * 2.2 : BEAT_MS
    );
    return () => clearTimeout(t);
  }, [reduce, step, pausedByUser]);

  const selectPreset = (idx: number) => {
    setPresetIdx(idx);
    setPausedByUser(false);
    setStep(0);
  };

  const handleManualApprove = () => {
    setPausedByUser(false);
    setStep(4);
  };

  const handlePauseAtGate = () => {
    setPausedByUser(true);
    setStep(3);
  };

  const beat = reduce ? LAST : step;
  const marks = beat >= 2 ? 2 : beat >= 1 ? 1 : 0;

  return (
    <div
      className="relative"
      aria-label="Interactive TrapKiller simulation showing dark pattern detection, human approval pause, and verified cancellation proof"
    >
      {/* Multi-layered ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-8 -z-10 rounded-[40px] bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.28),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(14,165,233,0.18),transparent_55%)] blur-2xl"
      />

      {/* Preset tabs (Stripe/Linear style interactive switcher) */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-xl border border-white/10 bg-white/[0.04] p-1 backdrop-blur-md">
          {PRESETS.map((p, idx) => {
            const active = idx === presetIdx;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => selectPreset(idx)}
                className={cn(
                  "relative rounded-lg px-2.5 py-1 text-[11.5px] font-medium transition-colors",
                  active ? "text-white" : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="hero-preset-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-white/12 shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]"
                  />
                )}
                <span className="relative z-10">{p.tab}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={pausedByUser ? () => setPausedByUser(false) : handlePauseAtGate}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10.5px] text-zinc-300 transition-colors hover:border-white/20 hover:text-white"
        >
          {pausedByUser ? (
            <>
              <RotateCcw className="h-3 w-3 text-amber-400" />
              Resume auto
            </>
          ) : (
            <>
              <Sparkles className="h-3 w-3 text-indigo-400" />
              Test approval gate
            </>
          )}
        </button>
      </div>

      {/* Main Obsidian Browser Window */}
      <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-[#0b101d]/95 shadow-[0_30px_90px_-30px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.05)_inset] backdrop-blur-xl">
        {/* Browser Chrome */}
        <div className="flex items-center gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-2.5">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate rounded-lg border border-white/10 bg-[#070a12] px-3 py-1 font-mono text-[11px] text-zinc-400">
            <Lock className="h-3 w-3 shrink-0 text-emerald-400/80" aria-hidden="true" />
            <span className="truncate">{preset.url}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full transition-colors",
                marks > 0 ? "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" : "bg-zinc-500"
              )}
            />
            {marks} {marks === 1 ? "trap" : "traps"}
          </span>
        </div>

        {/* Simulated Target Page */}
        <div className="relative overflow-hidden p-4 sm:p-5">
          {/* Laser scan beam */}
          {!reduce && beat === 0 && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="animate-scan-down absolute inset-x-0 h-24 bg-gradient-to-b from-transparent via-indigo-500/15 to-transparent" />
              <div className="animate-scan-down absolute inset-x-0 h-px bg-sky-400/80 shadow-[0_0_12px_rgba(56,189,248,0.9)]" />
            </div>
          )}

          {/* Target Brand Row */}
          <div className="flex items-center gap-2.5">
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br text-[12px] font-bold text-white shadow-sm",
                preset.gradient
              )}
            >
              {preset.initial}
            </span>
            <div className="min-w-0">
              <p className="text-[13px] font-semibold leading-none text-white">{preset.brand}</p>
              <p className="mt-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-zinc-400">
                Billing · cancellation portal
              </p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <span className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                Trap Score:{" "}
                <strong className={cn("tabular-nums", beat >= 1 ? "text-amber-400" : "text-zinc-300")}>
                  {beat >= 1 ? preset.trapScore : "--"}
                </strong>
                /100
              </span>
            </div>
          </div>

          <p className="font-display mt-4 text-[18px] font-bold leading-tight text-white">
            Confirm cancellation
          </p>
          <p className="mt-1 text-[11.5px] text-zinc-400">{preset.plan}</p>

          {/* Page Controls with Live Trap Highlighting */}
          <div className="mt-4 space-y-2.5">
            <Flag on={beat >= 1} label={preset.trap1Label}>
              <p className="rounded-xl border border-dashed border-amber-400/30 bg-amber-400/[0.06] px-3.5 py-2.5 text-[11.5px] leading-snug text-amber-200/90">
                {preset.trap1Copy}
              </p>
            </Flag>

            <Flag on={beat >= 2} label={preset.trap2Label} tone="danger">
              <p className="rounded-xl bg-gradient-to-r from-rose-500/90 to-indigo-600/90 px-3.5 py-2.5 text-center text-[12px] font-semibold text-white shadow-sm">
                {preset.trap2Copy}
              </p>
            </Flag>

            <div className="relative">
              <div
                className={cn(
                  "flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-[11.5px] font-medium transition-all duration-300",
                  beat >= 3
                    ? "border-indigo-400/70 bg-indigo-500/15 text-indigo-200 shadow-[0_0_24px_-8px_rgba(99,102,241,0.65)]"
                    : "border-white/10 bg-white/[0.02] text-zinc-500"
                )}
              >
                <span className="truncate">{preset.safeAction}</span>
                {beat === 3 && (
                  <button
                    type="button"
                    onClick={handleManualApprove}
                    className="ml-2 shrink-0 rounded-lg bg-emerald-500 px-2.5 py-1 text-[10.5px] font-bold text-zinc-950 shadow-sm transition-transform hover:bg-emerald-400 active:scale-95"
                  >
                    Approve Click
                  </button>
                )}
              </div>

              <AnimatePresence>
                {beat === 3 && (
                  <motion.span
                    initial={{ opacity: 0, x: 40, y: -28 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: "spring", stiffness: 170, damping: 18 }}
                    className="pointer-events-none absolute left-1/3 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white"
                    aria-hidden="true"
                  >
                    <span className="animate-pulse-ring absolute -inset-2 rounded-full bg-indigo-400/30" />
                    <MousePointer2 className="relative h-4 w-4 fill-white drop-shadow" />
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Bottom Telemetry Rail */}
          <div className="mt-4 flex h-8 items-center gap-2 border-t border-white/10 pt-3">
            <span
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors",
                beat >= 5
                  ? "bg-emerald-500 text-zinc-950"
                  : beat === 3
                    ? "bg-amber-400 text-zinc-950"
                    : "bg-white/10 text-zinc-400"
              )}
            >
              {beat >= 5 ? (
                <ShieldCheck className="h-3 w-3" strokeWidth={2.8} aria-hidden="true" />
              ) : (
                <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
              )}
            </span>
            <AnimatePresence mode="wait">
              <motion.p
                key={`${preset.id}-${beat}`}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.18 }}
                className="truncate text-[11px] font-medium text-zinc-300"
                aria-live="polite"
              >
                {COPY[beat]}
              </motion.p>
            </AnimatePresence>
            <span className="ml-auto shrink-0 font-mono text-[10px] tabular-nums text-zinc-500">
              0{beat + 1}/0{LAST + 1}
            </span>
          </div>

          {/* Closed Case Overlay */}
          <AnimatePresence>
            {beat >= 5 && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#070a12]/80 backdrop-blur-[2px]"
              >
                <motion.div
                  initial={{ scale: 0.72, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  className="rounded-xl bg-[#0d1322] px-3 py-2 shadow-2xl ring-1 ring-emerald-400/30"
                >
                  <Stamp>Cancelled</Stamp>
                </motion.div>
                <p className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-mono text-[10.5px] text-emerald-300">
                  SHA-256 screenshot proof saved
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Floating Pipeline Telemetry Pill */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45, duration: 0.5 }}
        className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 font-mono text-[10.5px] text-zinc-400 backdrop-blur"
      >
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]" />
          LangGraph state: <strong className="text-zinc-200">{beat === 3 ? "awaiting_human" : beat >= 5 ? "verified_closed" : "active_walk"}</strong>
        </span>
        <span className="text-zinc-500">4 safe actions · zero blind clicks</span>
      </motion.div>
    </div>
  );
}
