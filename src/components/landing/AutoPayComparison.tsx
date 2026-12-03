"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertOctagon,
  ArrowRight,
  Ban,
  Check,
  FileWarning,
  Minus,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

type Mode = "autopay" | "trapkiller";

const JOURNEYS: Record<
  Mode,
  {
    headline: string;
    subline: string;
    badge: string;
    tone: "danger" | "success";
    steps: { title: string; detail: string; status: string }[];
  }
> = {
  autopay: {
    headline: "Blocking PhonePe / GPay AutoPay only blocks the payment pipe.",
    subline:
      "The merchant’s subscription contract stays legally active. Your account falls into arrears while penalties and recovery emails keep piling up.",
    badge: "False sense of security",
    tone: "danger",
    steps: [
      {
        title: "1. Mandate paused in UPI / Card app",
        detail: "Bank rejects the next recurring debit request from the merchant.",
        status: "Payment blocked only",
      },
      {
        title: "2. Contract stays legally open",
        detail: "The merchant marks your account as 'Payment Failed', not 'Cancelled'.",
        status: "Still subscribed",
      },
      {
        title: "3. Late fees & retry loops trigger",
        detail: "Annual plans (gyms, SaaS, Adobe-style billing) add penalty balances or retry backup cards.",
        status: "Debt & CIBIL risk",
      },
      {
        title: "4. Zero proof for bank disputes",
        detail: "If the merchant bills another card, your bank asks for official cancellation proof you don’t have.",
        status: "No legal receipt",
      },
    ],
  },
  trapkiller: {
    headline: "TrapKiller logs in and terminates the subscription contract at the source.",
    subline:
      "The autonomous agent navigates the merchant’s actual dark-pattern cancellation portal, stops for your approval, and archives cryptographic proof.",
    badge: "Contract legally closed",
    tone: "success",
    steps: [
      {
        title: "1. AI scans the live cancellation page",
        detail: "MiniLM + phrase rules spot every retention offer, confirmshaming button, and hidden fee.",
        status: "Traps isolated",
      },
      {
        title: "2. Navigates past the multi-screen maze",
        detail: "Steps through 'Are you sure?' modals and declines fake discount traps safely.",
        status: "4 safe actions",
      },
      {
        title: "3. Pauses for your explicit approval",
        detail: "Stops cold before the irreversible final confirm click so you stay 100% in charge.",
        status: "Human verified",
      },
      {
        title: "4. Captures screenshot & audit proof",
        detail: "Confirms 'Cancelled' on screen and saves timestamped evidence for bank chargebacks.",
        status: "Legally protected",
      },
    ],
  },
};

type Mark = "yes" | "no" | "partly";
const COMPARE_COLUMNS = ["Doing it yourself", "UPI AutoPay / Card Block", "Asking an AI chatbot"];
const COMPARE: { feature: string; others: [Mark, string][]; ours: string }[] = [
  {
    feature: "Legally ends the merchant contract",
    others: [
      ["yes", "If you find the exit"],
      ["no", "Only blocks bank debit"],
      ["no", "Cannot click or log in"],
    ],
    ours: "Closes account directly on the merchant’s site",
  },
  {
    feature: "Spots dark patterns with exact quotes",
    others: [
      ["no", "Easy to get tricked"],
      ["no", "Blind to checkout UX"],
      ["partly", "Only if you paste HTML"],
    ],
    ours: "94% accurate MiniLM + 13 CCPA/FTC rules",
  },
  {
    feature: "Walks multi-step cancel mazes for you",
    others: [
      ["no", "Every click is manual"],
      ["no", "You still face the maze"],
      ["no", "Only gives text advice"],
    ],
    ours: "Autonomous browser agent walks every screen",
  },
  {
    feature: "Asks before the final irreversible click",
    others: [
      ["partly", "No guardrail warning"],
      ["no", "No merchant interaction"],
      ["no", "Does not act"],
    ],
    ours: "Hard pause gate requiring your approval",
  },
  {
    feature: "Saves screenshot proof for bank disputes",
    others: [
      ["partly", "If you remember to capture"],
      ["no", "Zero merchant confirmation"],
      ["no", "No browser proof"],
    ],
    ours: "Timestamped screenshot + full action log",
  },
];

function MarkIcon({ mark }: { mark: Mark }) {
  const Icon = mark === "yes" ? Check : mark === "no" ? X : Minus;
  return (
    <span
      className={cn(
        "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full",
        mark === "yes"
          ? "bg-emerald-500 text-zinc-950"
          : mark === "no"
            ? "bg-white/[0.06] text-zinc-500"
            : "bg-amber-400/15 text-amber-300"
      )}
    >
      <Icon className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
      <span className="sr-only">{mark === "yes" ? "Yes:" : mark === "no" ? "No:" : "Partly:"}</span>
    </span>
  );
}

export function AutoPayComparison() {
  const [mode, setMode] = useState<Mode>("trapkiller");
  const active = JOURNEYS[mode];

  return (
    <section
      id="compare"
      className="relative scroll-mt-20 border-t border-white/[0.08] bg-[#06080f] py-20 sm:py-28"
      aria-labelledby="compare-heading"
    >
      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-sky-400">
              AutoPay vs. TrapKiller
            </p>
            <h2
              id="compare-heading"
              className="font-display mt-3 text-[32px] font-bold leading-[1.1] tracking-tight text-white sm:text-[42px]"
            >
              Why pausing PhonePe AutoPay isn&rsquo;t actually cancelling.
            </h2>
            <p className="mt-4 text-[15.5px] leading-relaxed text-zinc-400">
              Bank apps only block the transaction pipe. TrapKiller goes into the merchant&rsquo;s site, terminates the
              actual contract, and captures proof so you never face surprise penalties.
            </p>
          </div>

          {/* Interactive Mode Switcher */}
          <div className="inline-flex rounded-xl border border-white/15 bg-white/[0.03] p-1">
            <button
              type="button"
              onClick={() => setMode("autopay")}
              className={cn(
                "relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors",
                mode === "autopay" ? "text-white" : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              {mode === "autopay" && (
                <motion.span
                  layoutId="autopay-toggle-pill"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-rose-500/20 ring-1 ring-rose-400/50"
                />
              )}
              <Wallet className="relative z-10 h-3.5 w-3.5 text-rose-400" />
              <span className="relative z-10">Revoke UPI AutoPay</span>
            </button>

            <button
              type="button"
              onClick={() => setMode("trapkiller")}
              className={cn(
                "relative inline-flex items-center gap-2 rounded-lg px-4 py-2 text-[13px] font-semibold transition-colors",
                mode === "trapkiller" ? "text-white" : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              {mode === "trapkiller" && (
                <motion.span
                  layoutId="autopay-toggle-pill"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  className="absolute inset-0 rounded-lg bg-indigo-500/25 ring-1 ring-indigo-400/60"
                />
              )}
              <ShieldCheck className="relative z-10 h-3.5 w-3.5 text-emerald-400" />
              <span className="relative z-10">Use TrapKiller Agent</span>
            </button>
          </div>
        </div>

        {/* Interactive Outcome Panel */}
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.24 }}
            className={cn(
              "mt-10 overflow-hidden rounded-3xl border p-6 sm:p-8",
              active.tone === "danger"
                ? "border-rose-500/30 bg-gradient-to-br from-rose-500/[0.08] via-[#0c101b] to-[#0a0d16]"
                : "border-emerald-500/30 bg-gradient-to-br from-indigo-500/[0.09] via-[#0c101b] to-emerald-500/[0.06]"
            )}
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div className="max-w-2xl">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider",
                    active.tone === "danger"
                      ? "border border-rose-500/40 bg-rose-500/15 text-rose-300"
                      : "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  )}
                >
                  {active.tone === "danger" ? (
                    <AlertOctagon className="h-3 w-3" />
                  ) : (
                    <ShieldCheck className="h-3 w-3" />
                  )}
                  {active.badge}
                </span>
                <h3 className="font-display mt-3 text-[22px] font-bold text-white sm:text-[26px]">
                  {active.headline}
                </h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-zinc-400">{active.subline}</p>
              </div>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {active.steps.map((s, idx) => (
                <div
                  key={s.title}
                  className="relative flex flex-col justify-between rounded-2xl border border-white/10 bg-[#080b14]/90 p-4"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "rounded-md px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider",
                          active.tone === "danger"
                            ? "bg-rose-500/15 text-rose-300"
                            : "bg-emerald-500/15 text-emerald-300"
                        )}
                      >
                        {s.status}
                      </span>
                      {idx < 3 && (
                        <ArrowRight className="hidden h-3.5 w-3.5 text-zinc-600 lg:block" aria-hidden="true" />
                      )}
                    </div>
                    <p className="mt-3 text-[14.5px] font-semibold text-white">{s.title}</p>
                    <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">{s.detail}</p>
                  </div>
                </div>
              ))}
            </div>

            {mode === "autopay" && (
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-500/20 bg-rose-500/[0.06] px-4 py-3 text-[13px] text-rose-200">
                <span className="flex items-center gap-2">
                  <FileWarning className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>
                    Real risk: Gyms, cloud SaaS &amp; annual-billed plans treat blocked AutoPay as an unpaid invoice.
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => setMode("trapkiller")}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-[12px] font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                >
                  See TrapKiller flow
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Full Feature Matrix (Desktop) */}
        <div className="mt-12 hidden overflow-hidden rounded-2xl border border-white/10 bg-[#0b101d] shadow-2xl md:block">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-white/10 bg-white/[0.02]">
                <th
                  scope="col"
                  className="w-[24%] px-5 py-4 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-400"
                >
                  Capability
                </th>
                {COMPARE_COLUMNS.map((c) => (
                  <th key={c} scope="col" className="w-[18%] px-4 py-4 text-[12.5px] font-semibold text-zinc-400">
                    {c}
                  </th>
                ))}
                <th scope="col" className="w-[22%] border-l border-indigo-500/30 bg-indigo-500/15 px-5 py-4">
                  <span className="font-display text-[15px] font-bold text-white">TrapKiller</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {COMPARE.map((row) => (
                <tr key={row.feature} className="border-b border-white/[0.06] last:border-b-0">
                  <th scope="row" className="px-5 py-4 align-top text-[14px] font-semibold text-zinc-100">
                    {row.feature}
                  </th>
                  {row.others.map(([mark, note], i) => (
                    <td key={i} className="px-4 py-4 align-top">
                      <span className="flex gap-2 leading-5 text-zinc-400">
                        <MarkIcon mark={mark} />
                        {note}
                      </span>
                    </td>
                  ))}
                  <td className="border-l border-indigo-500/30 bg-indigo-500/[0.08] px-5 py-4 align-top">
                    <span className="flex gap-2 font-medium leading-5 text-white">
                      <MarkIcon mark="yes" />
                      {row.ours}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Comparison Cards */}
        <ul className="mt-8 space-y-3 md:hidden">
          {COMPARE.map((row) => (
            <li key={row.feature} className="overflow-hidden rounded-2xl border border-white/10 bg-[#0b101d] p-4">
              <h3 className="text-[15px] font-semibold text-white">{row.feature}</h3>
              <p className="mt-3 flex gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/15 px-3 py-2.5 text-[13.5px] font-medium text-white">
                <MarkIcon mark="yes" />
                <span>
                  <span className="block font-mono text-[9.5px] uppercase tracking-[0.12em] text-indigo-300">
                    TrapKiller
                  </span>
                  {row.ours}
                </span>
              </p>
              <dl className="mt-3 space-y-2">
                {row.others.map(([mark, note], i) => (
                  <div key={i} className="flex gap-2 text-[13px] text-zinc-400">
                    <MarkIcon mark={mark} />
                    <span>
                      <dt className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-zinc-500">
                        {COMPARE_COLUMNS[i]}
                      </dt>
                      <dd>{note}</dd>
                    </span>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ul>

        <p className="mt-4 flex items-center gap-2 text-[12px] text-zinc-500">
          <Ban className="h-3.5 w-3.5 text-zinc-500" />
          <span>
            TrapKiller&rsquo;s built-in StreamVault sandbox is safe to cancel anytime; public sites can be scanned
            read-only or navigated in cloud Chrome.
          </span>
        </p>
      </div>
    </section>
  );
}
