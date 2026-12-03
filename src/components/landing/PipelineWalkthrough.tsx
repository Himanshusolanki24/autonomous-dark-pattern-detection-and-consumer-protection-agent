"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bot,
  Brain,
  Camera,
  CheckCircle2,
  Eye,
  GitBranch,
  Hand,
  Lock,
  ShieldAlert,
  Sparkles,
  Terminal,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PipelineStage {
  id: string;
  step: string;
  title: string;
  subtitle: string;
  tag: string;
  icon: LucideIcon;
  accent: string;
  explanation: string;
  bullets: string[];
  codeSnippet: string;
  visualTitle: string;
  metrics: { label: string; value: string }[];
}

const STAGES: PipelineStage[] = [
  {
    id: "perceive",
    step: "01",
    title: "Perceive & SSRF Firewall",
    subtitle: "Reads the live DOM safely without falling for URL traps",
    tag: "perception.ts",
    icon: Eye,
    accent: "text-sky-400",
    explanation:
      "Before touching any website, our SSRF guard blocks private IPs, localhost, and metadata endpoints. Playwright or TinyFish Cloud Browser renders full JavaScript and extracts clickable buttons, labels, and hidden text.",
    bullets: [
      "DNS-resolved SSRF check blocks 10.x, 192.168.x, 127.0.0.1 & cloud metadata",
      "Extracts clean interactive controls, forms, and visual hierarchy",
      "Treats page copy strictly as untrusted data — immune to prompt injection",
    ],
    codeSnippet: `await assertSafeUrl(targetUrl); // DNS + private IP guard
const snapshot = await perceivePage(page);
// → Extracted 14 interactive elements, 1,240 words`,
    visualTitle: "Live DOM & Firewall Inspector",
    metrics: [
      { label: "SSRF Guard", value: "Passed" },
      { label: "Render Engine", value: "Cloud Chromium" },
      { label: "Prompt Risk", value: "0% (Sandboxed)" },
    ],
  },
  {
    id: "detect",
    step: "02",
    title: "Neural + Rule Dark Pattern AI",
    subtitle: "94% accurate MiniLM transformer paired with exact phrase evidence",
    tag: "classifier.ts",
    icon: Brain,
    accent: "text-indigo-400",
    explanation:
      "Every sentence is embedded by an in-process 6-layer MiniLM ONNX neural network trained on 2,313 real e-commerce dark patterns, combined with deterministic phrase rules across all 13 CCPA-banned categories.",
    bullets: [
      "94.0% held-out accuracy on the ec-darkpattern benchmark",
      "Every finding must quote the exact sentence from the page — zero hallucinations",
      "Computes a 0–100 Trap Score weighting severity & obstruction level",
    ],
    codeSnippet: `const neural = await neuralClassify(sentences); // MiniLM ONNX
// → Matched: "Confirmshaming" (96.2% confidence)
// → Evidence: "No thanks, I prefer paying full price"`,
    visualTitle: "Dual-Engine Detector Output",
    metrics: [
      { label: "Held-Out Accuracy", value: "94.0%" },
      { label: "Pattern Classes", value: "13 Banned" },
      { label: "Inference Cost", value: "₹0 (In-Process)" },
    ],
  },
  {
    id: "plan",
    step: "03",
    title: "Neo4j Knowledge Graph Planning",
    subtitle: "Learns from previous runs so known cancel mazes take fewer clicks",
    tag: "planning.ts",
    icon: GitBranch,
    accent: "text-violet-400",
    explanation:
      "TrapKiller queries its Neo4j knowledge graph for previously verified cancellation paths and retention traps on the same domain, using reinforcement weights updated from real user outcomes.",
    bullets: [
      "Recalls verified (:Site)-[:POLICY]->(:Action) cancellation sequences",
      "Scores cancel vs retention buttons to dodge deceptive 'Pause Plan' detours",
      "Re-validates every graph hint against the live page DOM before acting",
    ],
    codeSnippet: `MATCH (s:Site {host: $host})-[r:POLICY]->(a:Action)
WHERE r.value >= 0.45
RETURN a.label, r.path ORDER BY r.value DESC`,
    visualTitle: "Graph Memory & Route Scoring",
    metrics: [
      { label: "Graph Memory", value: "Neo4j Aura" },
      { label: "Chosen Target", value: "Continue cancel" },
      { label: "Avoided Bait", value: "50% Off Pause" },
    ],
  },
  {
    id: "act",
    step: "04",
    title: "Four Bounded Browser Actions",
    subtitle: "Steps through multi-page flows inside strict security guardrails",
    tag: "actions.ts",
    icon: Bot,
    accent: "text-emerald-400",
    explanation:
      "Unlike general autonomous bots, TrapKiller is restricted to four deterministic safe actions: click, type, scroll, and wait. It checks your Emergency Stop state before every single action.",
    bullets: [
      "Action budget capped (default 25 steps) to prevent infinite loops",
      "Checks abort flag in database before executing each browser step",
      "Routes stubborn bot-protected sites through TinyFish Cloud Browser",
    ],
    codeSnippet: `type SafeAction = "click" | "type" | "scroll" | "wait";
await checkAbortFlag(sessionId);
await executeSafeAction(page, { type: "click", selector });`,
    visualTitle: "Bounded Execution Telemetry",
    metrics: [
      { label: "Allowed Actions", value: "4 Only" },
      { label: "Steps Used", value: "3 / 25 Max" },
      { label: "Stop Check", value: "Live Active" },
    ],
  },
  {
    id: "approve",
    step: "05",
    title: "Human-in-the-Loop Approval Gate",
    subtitle: "Hard architectural pause before the final irreversible click",
    tag: "approval.ts",
    icon: Hand,
    accent: "text-amber-400",
    explanation:
      "When the agent reaches the final 'Confirm Cancellation' or billing change step, LangGraph suspends execution completely and sends you a live preview. Nothing permanent happens until you press Approve.",
    bullets: [
      "100% of final clicks require explicit user consent (Approve or Reject)",
      "Rejecting immediately terminates the run and leaves your plan untouched",
      "Eliminates accidental cancellations and unauthorized account changes",
    ],
    codeSnippet: `if (action.isIrreversible) {
  await pauseForHumanApproval(sessionId, previewScreenshot);
  // Execution freezes until POST /api/agent/[id]/approve
}`,
    visualTitle: "Mandatory Human Consent Gate",
    metrics: [
      { label: "Graph State", value: "Interrupted" },
      { label: "Autonomous Final Click", value: "0% Never" },
      { label: "User Control", value: "Approve / Reject" },
    ],
  },
  {
    id: "verify",
    step: "06",
    title: "Verification & Proof Vault",
    subtitle: "Confirms the page changed and archives timestamped legal proof",
    tag: "verification.ts",
    icon: Camera,
    accent: "text-cyan-400",
    explanation:
      "After your approval, the agent inspects the resulting page to verify the cancellation actually succeeded—routing ambiguous outcomes cleanly to failure—and saves a full screenshot proof for bank disputes.",
    bullets: [
      "Verifies confirmation text ('Subscription Cancelled') on the live result page",
      "Captures screenshot proof + full timestamped audit trail of every step",
      "Updates Neo4j policy weights so future runs on that site are even faster",
    ],
    codeSnippet: `const verified = await verifyOutcome(page);
if (verified.confirmed) {
  await saveProofScreenshot(sessionId, pageBuffer);
  await recordOutcome(host, "cancelled", +1);
}`,
    visualTitle: "Cryptographic Audit Trail",
    metrics: [
      { label: "Verification", value: "Confirmed" },
      { label: "Proof Saved", value: "PNG + Audit Log" },
      { label: "Dispute Ready", value: "Bank / CCPA" },
    ],
  },
];

export function PipelineWalkthrough() {
  const [activeIdx, setActiveIdx] = useState(0);
  const current = STAGES[activeIdx];
  const Icon = current.icon;

  return (
    <section
      id="pipeline"
      className="relative scroll-mt-20 border-t border-white/[0.08] bg-[#070a12] py-20 sm:py-28"
      aria-labelledby="pipeline-heading"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent"
      />

      <div className="mx-auto max-w-[1180px] px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-indigo-400">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Inside the LangGraph Brain
          </p>
          <h2
            id="pipeline-heading"
            className="font-display mt-3 text-[32px] font-bold leading-[1.1] tracking-tight text-white sm:text-[42px]"
          >
            Six deterministic stages from scan to verified proof.
          </h2>
          <p className="mt-4 text-[15.5px] leading-relaxed text-zinc-400">
            Click any stage below to see how TrapKiller perceives dark patterns, safely navigates the maze, pauses for
            your approval, and saves legal evidence.
          </p>
        </div>

        {/* Stripe-style Two-Column Interactive Architecture */}
        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left: Clickable 6-step list */}
          <div className="space-y-2.5">
            {STAGES.map((stage, idx) => {
              const isActive = idx === activeIdx;
              const StageIcon = stage.icon;
              return (
                <button
                  key={stage.id}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  className={cn(
                    "group relative flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-300",
                    isActive
                      ? "border-indigo-500/40 bg-white/[0.05] shadow-[0_12px_32px_-16px_rgba(99,102,241,0.45)]"
                      : "border-white/[0.06] bg-white/[0.015] hover:border-white/15 hover:bg-white/[0.03]"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="pipeline-active-bar"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute bottom-3 left-0 top-3 w-1 rounded-r-full bg-gradient-to-b from-indigo-400 via-sky-400 to-amber-400"
                    />
                  )}

                  <span
                    className={cn(
                      "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors",
                      isActive
                        ? "border-indigo-400/40 bg-indigo-500/15 text-white"
                        : "border-white/10 bg-white/[0.04] text-zinc-400 group-hover:text-zinc-200"
                    )}
                  >
                    <StageIcon className={cn("h-4 w-4", isActive && stage.accent)} aria-hidden="true" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-500">
                        Step {stage.step}
                      </span>
                      <span className="rounded-md border border-white/10 bg-black/30 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                        {stage.tag}
                      </span>
                    </div>
                    <p className={cn("font-display mt-1 text-[16px] font-semibold", isActive ? "text-white" : "text-zinc-200")}>
                      {stage.title}
                    </p>
                    <p className="mt-0.5 text-[13px] leading-snug text-zinc-400">{stage.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Sticky Animated Inspector Card */}
          <div className="lg:sticky lg:top-24">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 12, scale: 0.99 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.99 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0c111e] p-6 shadow-[0_32px_90px_-36px_rgba(79,70,229,0.5)] sm:p-7"
              >
                {/* Top Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                      <Icon className={cn("h-5 w-5", current.accent)} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-zinc-400">
                        {current.visualTitle}
                      </p>
                      <h3 className="font-display text-[20px] font-bold text-white">{current.title}</h3>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] text-emerald-300">
                    <Lock className="h-3 w-3" />
                    Guardrailed
                  </span>
                </div>

                {/* Plain-English Explanation */}
                <p className="mt-5 text-[14.5px] leading-relaxed text-zinc-300">{current.explanation}</p>

                {/* Key Capabilities */}
                <ul className="mt-5 space-y-2.5">
                  {current.bullets.map((bullet) => (
                    <li key={bullet} className="flex items-start gap-2.5 text-[13.5px] text-zinc-300">
                      <CheckCircle2 className={cn("mt-0.5 h-4 w-4 shrink-0", current.accent)} aria-hidden="true" />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                {/* Live Terminal / Code Peek (Stripe style) */}
                <div className="mt-6 overflow-hidden rounded-2xl border border-white/10 bg-[#060910]">
                  <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.02] px-4 py-2">
                    <span className="flex items-center gap-2 font-mono text-[11px] text-zinc-400">
                      <Terminal className="h-3.5 w-3.5 text-indigo-400" />
                      src/server/agent/{current.tag}
                    </span>
                    <span className="font-mono text-[10px] text-zinc-500">TypeScript · Runtime</span>
                  </div>
                  <pre className="overflow-x-auto p-4 font-mono text-[12px] leading-relaxed text-indigo-200/90">
                    <code>{current.codeSnippet}</code>
                  </pre>
                </div>

                {/* Live 3-Metric Strip */}
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {current.metrics.map((m) => (
                    <div
                      key={m.label}
                      className="rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2.5"
                    >
                      <p className="font-mono text-[9.5px] uppercase tracking-wider text-zinc-500">{m.label}</p>
                      <p className="mt-1 text-[13px] font-semibold text-white">{m.value}</p>
                    </div>
                  ))}
                </div>

                {current.id === "approve" && (
                  <div className="mt-5 flex items-center gap-2.5 rounded-xl border border-amber-400/30 bg-amber-400/[0.07] px-3.5 py-2.5 text-[12.5px] text-amber-200">
                    <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
                    <span>Zero risk: TrapKiller can never complete an irreversible cancellation without your click.</span>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
