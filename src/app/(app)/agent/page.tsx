"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useAgentStore } from "@/stores/agent-store";
import { fetchSession, startPolling, stopSession } from "@/lib/services/agentService";
import { startCancellation } from "@/lib/services/taskService";
import { ApiError, BACKEND_URL } from "@/lib/api";
import { PATTERN_LABELS, PIPELINE_ORDER } from "@/lib/constants";
import { cn, hostnameOf, nowIso } from "@/lib/utils";
import type { AgentId, CancellationTask, StageState } from "@/lib/types";
import { BrowserFrame } from "@/components/browser/BrowserFrame";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/case";
import { Ribbon } from "@/components/ui/ribbon";
import { TinyFishAgentPanel } from "@/components/tinyfish/TinyFishAgentPanel";

const STAGE_VERB: Record<AgentId, string> = {
  perception: "Read",
  detection: "Find tricks",
  planning: "Decide",
  action: "Click",
  verification: "Check",
};

const EVENT_DOT: Record<string, string> = {
  running: "bg-[#59606d]",
  success: "bg-[#59606d]",
  warning: "bg-[#ff8c42]",
  error: "bg-[#ff4f6e]",
};

const GOALS = [
  { goal: "cancel_subscription", title: "Cancel it", copy: "Goes through the pages and asks you before the last click." },
  { goal: "detect_dark_patterns", title: "Just look", copy: "Reads the page and lists its tricks. Clicks nothing." },
] as const;

/** The five stages, in ink on the slab. The bar behind them fills as they finish. */
function Stages({ stages }: { stages: Record<AgentId, StageState> }) {
  const done = PIPELINE_ORDER.filter((a) => stages[a] === "completed").length;
  const active = PIPELINE_ORDER.some((a) => stages[a] === "running" || stages[a] === "blocked");
  return (
    <div className="mt-9">
      <div className="h-2 overflow-hidden rounded-full bg-[#1a1400]/20">
        <motion.div
          className="h-full origin-left rounded-full bg-[#1a1400]"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: Math.min(1, (done + (active ? 0.5 : 0)) / PIPELINE_ORDER.length) }}
          transition={{ type: "spring", stiffness: 60, damping: 18 }}
        />
      </div>
      <ol className="mt-3 grid grid-cols-5 gap-2 text-[14px] sm:text-[16px]">
        {PIPELINE_ORDER.map((a) => (
          <li
            key={a}
            aria-current={stages[a] === "running" ? "step" : undefined}
            className={cn("leading-tight", stages[a] === "idle" ? "font-medium text-[#1a1400]/65" : "font-bold")}
          >
            {STAGE_VERB[a]}
          </li>
        ))}
      </ol>
    </div>
  );
}

const serviceName = (domain: string) => domain.replace(/^www\./, "");

/** Proof screenshot captured by the verification stage. */
function ProofShot({ sessionId }: { sessionId: string }) {
  const [ok, setOk] = useState(true);
  if (!ok) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${BACKEND_URL}/api/agent/${sessionId}/proof`}
      alt="Screenshot of the cancellation confirmation"
      className="w-full rounded-[28px]"
      onError={() => setOk(false)}
    />
  );
}

type RunGoal = "cancel_subscription" | "detect_dark_patterns";

function goalFromParam(raw: string | null): RunGoal | null {
  return raw === "cancel_subscription" || raw === "detect_dark_patterns" ? raw : null;
}

function AgentConsole() {
  const store = useAgentStore();
  const router = useRouter();
  const params = useSearchParams();
  // Resuming ?session=… starts in the loading state rather than flipping it inside the mount effect.
  const [starting, setStarting] = useState(
    () => !!(params.get("session") || params.get("url") || params.get("targetUrl")) && useAgentStore.getState().status === "idle"
  );
  const [error, setError] = useState<string | null>(null);
  const [urlInput, setUrlInput] = useState(() => params.get("url") || params.get("targetUrl") || "");
  // A deep link with a URL but no goal is an investigation, never a cancellation.
  const [goal, setGoal] = useState<RunGoal>(
    () =>
      goalFromParam(params.get("goal")) ??
      (params.get("url") || params.get("targetUrl") ? "detect_dark_patterns" : "cancel_subscription")
  );
  const pollRef = useRef<{ cancel: () => void } | null>(null);

  const isIdle = store.status === "idle";
  const isBlocked = store.status === "blocked";
  const isDone = store.status === "completed";
  const isFailed = store.status === "failed";

  const follow = useCallback(
    (sessionId: string) => {
      pollRef.current?.cancel();
      pollRef.current = startPolling(sessionId, () => {
        pollRef.current = null;
      });
    },
    []
  );

  /** Starts a run. Only touches React state after the network call, so it is safe to call from an effect. */
  const launch = useCallback(
    async (url: string, runGoal: RunGoal) => {
      try {
        const res = await startCancellation({ goal: runGoal, targetUrl: url });
        const domain = hostnameOf(url);
        const task: CancellationTask = {
          id: res.sessionId,
          service: serviceName(domain),
          plan: runGoal === "cancel_subscription" ? "Cancellation" : "Investigation",
          price: "—",
          domain,
          status: "running",
          createdAt: nowIso(),
          patternCount: 0,
        };
        store.startSession(task);
        store.setLive(true);
        router.replace(`/agent?session=${res.sessionId}`);
        follow(res.sessionId);
      } catch (e) {
        // Status 0 means the server could not be reached; anything else is the server's own reason.
        setError(
          e instanceof ApiError && e.status !== 0
            ? `The agent couldn’t start: ${e.message}`
            : "The agent couldn’t start. Make sure the app server is running (npm run dev) and try again."
        );
      } finally {
        setStarting(false);
      }
    },
    [store, router, follow]
  );

  const startAgent = (customUrl?: string) => {
    const url = (customUrl ?? urlInput).trim();
    if (!url) return setError("Paste the address of the page to start from.");
    setError(null);
    setStarting(true);
    void launch(/^https?:\/\//i.test(url) ? url : `https://${url}`, goal);
  };

  // Resume a session from ?session=…, or auto-start from ?url=… (scanner hand-off).
  useEffect(() => {
    const sessionId = params.get("session");
    const passedUrl = params.get("url") || params.get("targetUrl");
    if (sessionId && isIdle) {
      fetchSession(sessionId)
        .then((session) => {
          const domain = hostnameOf(session.targetUrl ?? "");
          store.startSession({
            id: sessionId,
            service: session.service ?? serviceName(domain),
            plan: session.goal === "cancel_subscription" ? "Cancellation" : "Investigation",
            price: "—",
            domain,
            status: "running",
            createdAt: session.startedAt ?? nowIso(),
            patternCount: 0,
          });
          store.setLive(true);
          follow(sessionId);
        })
        .catch(() => setError("That run could not be opened. Start a new one."))
        .finally(() => setStarting(false));
    } else if (passedUrl && isIdle) {
      // A URL-only hand-off is look-only; cancellation must be requested explicitly.
      // launch() only sets state after awaiting the API call; the rule can't see past the await.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      void launch(passedUrl, goalFromParam(params.get("goal")) ?? "detect_dark_patterns");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const reset = useCallback(async () => {
    if (store.task?.id && store.live && !isDone && !isFailed) {
      try {
        await stopSession(store.task.id);
      } catch {
        /* the session may already be gone */
      }
    }
    pollRef.current?.cancel();
    pollRef.current = null;
    store.resetSession();
    router.replace("/agent");
  }, [store, router, isDone, isFailed]);

  useEffect(() => () => pollRef.current?.cancel(), []);

  const log = [...store.events].reverse();
  const service = store.task?.service ?? "this page";
  const cancelling = store.task?.plan === "Cancellation";
  const headline = isDone
    ? cancelling ? `${service} is cancelled.` : `We read ${service}.`
    : isFailed ? `The agent got stuck on ${service}.`
      : isBlocked ? `${service} is waiting for your yes.`
        : cancelling ? `Cancelling ${service}` : `Reading ${service}`;
  const now = isDone
    ? cancelling ? "The site confirmed it, and the screenshot below is your proof." : "Nothing was clicked. What it found is below."
    : isFailed ? "Nothing more will be clicked. The steps below show where it stopped."
      : isBlocked ? "Nothing is cancelled until you approve." : log[0]?.message ?? "Opening the page";
  const calm = PIPELINE_ORDER.filter((a) => store.stageStates[a] === "completed").length / PIPELINE_ORDER.length;

  if (isIdle) {
    return (
      <div className="space-y-3.5">
        <PageHeader title="Send the agent" lede="It gets through the cancel pages for you, and asks before the last click." />

        <form
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            startAgent();
          }}
          className="panel p-5 sm:p-7"
        >
          <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="What should it do?">
            {GOALS.map((g) => (
              <button
                key={g.goal}
                type="button"
                role="radio"
                aria-checked={goal === g.goal}
                onClick={() => setGoal(g.goal)}
                className={cn(
                  "relative isolate rounded-[24px] bg-zinc-50 p-6 pt-16 text-left transition-colors",
                  goal === g.goal ? "text-[#1a1400]" : "text-foreground hover:bg-zinc-100"
                )}
              >
                {goal === g.goal && (
                  <motion.span
                    layoutId="agent-goal"
                    className="absolute inset-0 -z-10 rounded-[24px] bg-marker"
                    transition={{ type: "spring", stiffness: 380, damping: 34 }}
                  />
                )}
                <span className="block text-[26px] font-bold leading-none tracking-[-0.04em]">{g.title}</span>
                <span className={cn("mt-2.5 block font-medium", goal !== g.goal && "text-zinc-500")}>{g.copy}</span>
              </button>
            ))}
          </div>

          <label htmlFor="agent-url" className="mt-7 block text-[17px] font-semibold">
            Which page should it start on?
          </label>
          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
            <input
              id="agent-url"
              type="url"
              inputMode="url"
              autoCapitalize="none"
              placeholder="netflix.com/account"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              aria-invalid={!!error}
              aria-describedby={error ? "agent-error" : undefined}
              className="h-14 w-full min-w-0 flex-none sm:w-auto sm:flex-1 rounded-full bg-zinc-50 px-6 text-[17px] placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-brand"
            />
            <Button type="submit" size="lg" disabled={starting} className="h-14 px-8 text-[17px]">
              {starting ? "Starting…" : "Start"}
            </Button>
          </div>
          {error && (
            <p id="agent-error" role="alert" className="mt-3 font-medium text-red-600">
              {error}
            </p>
          )}
        </form>
        <TinyFishAgentPanel />
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0, backgroundColor: isFailed ? "#ff8fa3" : isBlocked ? "#ff8c42" : "#ffd54a" }}
        transition={{ type: "spring", stiffness: 200, damping: 26, backgroundColor: { duration: 0.5 } }}
        className="relative isolate overflow-hidden rounded-[32px] px-6 pb-7 pt-40 text-[#1a1400] sm:px-10 sm:pb-9 sm:pt-44"
      >
        {/* Tangled at the start, looser with each stage, one straight line once it is over. */}
        <Ribbon className="absolute inset-x-0 top-0 -z-10 h-44 w-full sm:h-48" calm={calm} busy={!isDone && !isFailed && !isBlocked} done={isDone} />
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
          <div className="min-w-0 max-w-3xl">
            <h1 className="text-[38px] font-bold leading-[1] tracking-[-0.05em] [overflow-wrap:anywhere] sm:text-[56px]">{headline}</h1>
            <p className="mt-3 min-h-[1.4em] text-[18px] font-medium" aria-live="polite">
              {now}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void reset()}
            className="h-12 rounded-full bg-[#0c0d0f] px-6 text-[16px] font-semibold text-[#f3f5f9] transition-colors hover:bg-[#26282d]"
          >
            {isDone || isFailed ? "Start another" : "Stop"}
          </button>
        </div>
        <Stages stages={store.stageStates} />
      </motion.section>

      <div className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-3.5">
          {isDone && cancelling && store.task?.id && store.live ? (
            <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 220, damping: 26 }}>
              <ProofShot sessionId={store.task.id} />
            </motion.div>
          ) : (
            <BrowserFrame browser={store.browser} />
          )}
          {store.patterns.length > 0 && (
            <div className="panel p-6 sm:p-7">
              <h2 className="text-[21px] font-semibold tracking-[-0.025em]">
                {store.patterns.length === 1 ? "1 trick it caught" : `${store.patterns.length} tricks it caught`}
              </h2>
              <ul className="mt-4 flex flex-wrap gap-2">
                {store.patterns.map((p, i) => (
                  <motion.li
                    key={p.id}
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 420, damping: 24, delay: i * 0.07 }}
                    className="rounded-full bg-[#ff4f6e] px-4 py-2 font-semibold text-[#1f0209]"
                  >
                    {PATTERN_LABELS[p.type] ?? p.type}
                  </motion.li>
                ))}
              </ul>
              {(isDone || isFailed) && (
                <Link href="/learning" className="mt-5 inline-block font-medium text-brand underline underline-offset-4">
                  Tell the agent if it was right
                </Link>
              )}
            </div>
          )}
        </div>

        <aside aria-label="Steps" className="panel p-6 sm:p-7">
          <h2 className="text-[21px] font-semibold tracking-[-0.025em]">Each step</h2>
          <ol className="mt-5 max-h-[560px] overflow-y-auto">
            <AnimatePresence initial={false}>
              {log.map((e) => (
                // New steps spring in at the top; older ones slide down to make room.
                <motion.li
                  key={e.id}
                  layout
                  initial={{ opacity: 0, y: -14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="relative pb-4 pl-7 before:absolute before:bottom-0 before:left-[5px] before:top-0 before:w-0.5 before:bg-[#2f343d]"
                >
                  <span className={cn("absolute left-0 top-[6px] h-3 w-3 rounded-full ring-4 ring-surface", EVENT_DOT[e.status])} aria-hidden="true" />
                  <p className="leading-snug [overflow-wrap:anywhere]">{e.message}</p>
                </motion.li>
              ))}
            </AnimatePresence>
          </ol>
        </aside>
      </div>
    </div>
  );
}

export default function AgentPage() {
  return (
    <Suspense>
      <AgentConsole />
    </Suspense>
  );
}
