"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Plus } from "lucide-react";
import { EXTENSION } from "@/components/site/links";
import { CountUp } from "@/components/ui/case";
import { Glow } from "@/components/ui/glow";
import { Ribbon } from "@/components/ui/ribbon";
import { ApiError } from "@/lib/api";
import { fetchOverview, type Overview, type OverviewRun, type RunStatus } from "@/lib/services/overviewService";
import { fetchSubscriptions, type SubscriptionAccount } from "@/lib/services/subscriptionService";
import { cn } from "@/lib/utils";
import { DayColumns, TrapBars } from "./Charts";
import s from "./dashboard.module.css";

const rise = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 170, damping: 24 } },
} as const;
const cascade = { hidden: {}, show: { transition: { staggerChildren: 0.075 } } } as const;

const LIVE: RunStatus[] = ["pending", "running", "approval_required"];

const RUN_WORDS: Record<RunStatus, string> = {
  pending: "Starting",
  running: "Working on it",
  approval_required: "Needs your yes",
  completed: "Done",
  failed: "Did not finish",
  cancelled: "You stopped it",
};

function greeting(): string {
  const hour = new Date().getHours();
  return hour < 5 ? "Hello" : hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

function ago(iso: string): string {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`;
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
}

/** Adds up prices, one total per currency, because currencies do not mix. */
function totals(accounts: SubscriptionAccount[]): [string, number][] {
  const sums = new Map<string, number>();
  for (const a of accounts) {
    const value = Number.parseFloat((a.price ?? "").replace(/[^\d.]/g, ""));
    if (Number.isFinite(value)) sums.set(a.currency, (sums.get(a.currency) ?? 0) + value);
  }
  return [...sums].sort((a, b) => b[1] - a[1]);
}

const symbolOf = (currency: string) => {
  try {
    return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(0).replace(/[\d.,\s]/g, "");
  } catch {
    return `${currency} `;
  }
};

function Money({ of }: { of: [string, number][] }) {
  if (!of.length) return <>0</>;
  const [[currency, value], ...more] = of;
  return (
    <>
      {symbolOf(currency)}
      <CountUp to={Math.round(value)} />
      {more.map(([c, v]) => (
        <small key={c}>
          {" "}
          + {symbolOf(c)}
          {Math.round(v).toLocaleString("en-IN")}
        </small>
      ))}
    </>
  );
}

/** Knotted while it works, straight once it is out. */
function RunThread({ status }: { status: RunStatus }) {
  return (
    <svg className={s.runThread} data-status={status} viewBox="0 0 64 28" aria-hidden="true">
      <path
        d={
          status === "completed"
            ? "M2 14H62"
            : status === "failed" || status === "cancelled"
              ? "M2 14C8 14 10 4 17 5C25 6 20 23 14 21C9 19 16 8 26 11M38 15C46 18 50 14 62 14"
              : "M2 14C8 14 10 4 17 5C25 6 20 23 14 21C9 19 16 4 27 6C37 8 29 24 38 22C47 20 40 7 48 9C54 10 54 14 62 14"
        }
      />
    </svg>
  );
}

function Runs({ runs }: { runs: OverviewRun[] }) {
  return (
    <ul className={s.runs}>
      <AnimatePresence initial={false}>
        {runs.map((run) => (
          <motion.li key={run.id} layout initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
            <Link href={`/agent?session=${run.id}`}>
              <RunThread status={run.status} />
              <span className={s.runName}>
                <strong>{run.name}</strong>
                <span>
                  {run.kind === "cancel" ? "Cancellation" : "Page check"}, {ago(run.startedAt)}
                  {run.traps > 0 && `, ${run.traps} ${run.traps === 1 ? "trap" : "traps"}`}
                </span>
              </span>
              <span className={s.runStatus} data-status={run.status}>
                {RUN_WORDS[run.status]}
              </span>
            </Link>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

function Setup({ steps }: { steps: { done: boolean; title: string; copy: string; action: string; href: string; external?: boolean }[] }) {
  const done = steps.filter((step) => step.done).length;
  return (
    <motion.section variants={rise} className={cn("panel", s.setup)}>
      <div className={s.setupHead}>
        <h2>Get set up</h2>
        <span>{done} of 3 done</span>
      </div>
      <div className={s.setupLine} aria-hidden="true">
        <motion.i initial={{ scaleX: 0 }} animate={{ scaleX: done / 3 }} transition={{ type: "spring", stiffness: 60, damping: 18, delay: 0.3 }} />
      </div>
      <ol>
        {steps.map((step) => (
          <li key={step.title} data-done={step.done}>
            <span className={s.setupMark}>{step.done && <Check size={15} strokeWidth={3.2} aria-label="Done" />}</span>
            <h3>{step.title}</h3>
            <p>{step.copy}</p>
            {!step.done && (
              <Link href={step.href} target={step.external ? "_blank" : undefined} rel={step.external ? "noreferrer" : undefined}>
                {step.action}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </motion.section>
  );
}

export function Dashboard() {
  const router = useRouter();
  const [data, setData] = useState<Overview | null>(null);
  const [accounts, setAccounts] = useState<SubscriptionAccount[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [url, setUrl] = useState("");

  const load = useCallback(
    () =>
      Promise.all([fetchOverview(), fetchSubscriptions()]).then(
        ([overview, subscriptions]) => {
          setData(overview);
          setAccounts(subscriptions);
          setError(null);
        },
        (err) => {
          if (err instanceof ApiError && err.status === 401) router.replace("/sign-in");
          else setError("Your overview could not be loaded. Trying again shortly.");
        }
      ),
    [router]
  );

  // Quick while something is running, slow otherwise, and asleep in a hidden tab.
  const live = data?.runs.some((run) => LIVE.includes(run.status)) ?? false;
  useEffect(() => {
    void load();
    const timer = setInterval(() => document.visibilityState === "visible" && void load(), live ? 4000 : 30_000);
    return () => clearInterval(timer);
  }, [load, live]);

  const scan = (event: FormEvent) => {
    event.preventDefault();
    const target = url.trim();
    if (target) router.push(`/scanner?url=${encodeURIComponent(/^https?:\/\//i.test(target) ? target : `https://${target}`)}`);
  };

  if (!data) {
    return (
      <div className={s.page} aria-busy={!error}>
        <div className={cn(s.slab, s.wait)} />
        {error ? <p role="alert" className={s.error}>{error}</p> : <div className={cn("panel", s.waitPanel)} />}
      </div>
    );
  }

  const paying = accounts.filter((a) => a.status !== "cancelled");
  const stopped = accounts.filter((a) => a.status === "cancelled");
  const waiting = data.runs.find((run) => run.status === "approval_required");
  const working = data.runs.find((run) => run.status === "running" || run.status === "pending");
  const first = data.name?.trim().split(/\s+/)[0];

  const steps = [
    { done: data.extensionConnected, title: "Connect the extension", copy: "It checks pages and cancels in your own browser.", action: "Get the extension", href: EXTENSION, external: true },
    { done: accounts.length > 0, title: "Add a subscription", copy: "Keep what you pay for in one place.", action: "Add one", href: "/connections" },
    { done: data.runs.length > 0, title: "Check a page", copy: "Paste an account or checkout page above.", action: "Open the scanner", href: "/scanner" },
  ];
  const next = steps.find((step) => !step.done);
  const fresh = !accounts.length && !data.runs.length;

  return (
    <motion.div className={s.page} variants={cascade} initial="hidden" animate="show">
      <motion.section variants={rise} className={s.slab} data-tone={waiting ? "ask" : undefined}>
        <Ribbon className={s.ribbon} calm={waiting ? 0.85 : working ? 0.1 : 0.45} busy={Boolean(working)} done={false} />
        <div className={s.hello}>
          <h1>{waiting ? `${waiting.name} is waiting for your yes.` : `${greeting()}${first ? `, ${first}` : ""}.`}</h1>
          <p>
            {waiting
              ? "The agent found the last button. Nothing is cancelled until you approve."
              : working
                ? `The agent is working on ${working.name}.`
                : paying.length
                  ? `You are paying for ${paying.length} ${paying.length === 1 ? "subscription" : "subscriptions"}. Is there one you do not use?`
                  : "Paste any account or checkout page to see its tricks."}
          </p>
        </div>
        {waiting || working ? (
          <Link href={`/agent?session=${(waiting ?? working)!.id}`} className={s.go}>
            {waiting ? "Review and decide" : "Watch it work"}
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        ) : (
          <form className={s.scan} onSubmit={scan}>
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="netflix.com/account" aria-label="Page address" />
            <button type="submit">Check page</button>
          </form>
        )}
      </motion.section>

      {error && <p role="alert" className={s.error}>{error}</p>}
      {fresh && <Setup steps={steps} />}

      {(accounts.length > 0 || data.runs.length > 0) && (
        <motion.dl variants={rise} className={s.figures}>
          <div>
            <dt>Still renewing</dt>
            <dd>
              <Money of={totals(paying)} />
            </dd>
          </div>
          <div data-good={stopped.length > 0}>
            <dt>Renewals stopped</dt>
            <dd>
              <Money of={totals(stopped)} />
            </dd>
          </div>
          <div>
            <dt>Traps caught</dt>
            <dd>
              <CountUp to={data.traps.total} />
            </dd>
          </div>
          <div>
            <dt>Subscriptions cancelled</dt>
            <dd>
              <CountUp to={stopped.length} />
            </dd>
          </div>
        </motion.dl>
      )}

      {data.runs.length > 0 && (
        <motion.div variants={rise} className={s.pair}>
          <Glow className={s.card}>
            <h2>Steps the agent took</h2>
            <DayColumns days={data.days} />
          </Glow>
          <Glow className={s.card}>
            <h2>Tricks it caught</h2>
            {data.traps.total ? <TrapBars byType={data.traps.byType} /> : <p className={s.quiet}>None on the pages checked so far.</p>}
          </Glow>
        </motion.div>
      )}

      {(data.runs.length > 0 || accounts.length > 0) && (
        <motion.div variants={rise} className={s.pair}>
          <Glow className={s.card}>
            <div className={s.cardHead}>
              <h2>Recent runs</h2>
              <Link href="/tasks">All cancellations</Link>
            </div>
            {data.runs.length ? <Runs runs={data.runs} /> : <p className={s.quiet}>Runs you start show up here as they happen.</p>}
          </Glow>
          <Glow className={s.card}>
            <div className={s.cardHead}>
              <h2>Your subscriptions</h2>
              <Link href="/connections" aria-label="Add or manage subscriptions">
                <Plus size={18} aria-hidden="true" />
              </Link>
            </div>
            {accounts.length ? (
              <ul className={s.subs}>
                {[...paying, ...stopped].slice(0, 6).map((a) => (
                  <li key={a.id} data-off={a.status === "cancelled"}>
                    <span aria-hidden="true">{a.serviceName.charAt(0).toUpperCase()}</span>
                    <strong>{a.serviceName}</strong>
                    <em>{a.status === "cancelled" ? "Cancelled" : a.price ? `${symbolOf(a.currency)}${a.price}` : a.domain}</em>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={s.quiet}>Add the services you pay for to see what they cost you together.</p>
            )}
          </Glow>
        </motion.div>
      )}

      {!fresh && next && (
        <motion.section variants={rise} className={cn("panel", s.next)}>
          <p>
            <strong>Next: {next.title.toLowerCase()}</strong>
            {next.copy}
          </p>
          <Link href={next.href} target={next.external ? "_blank" : undefined} rel={next.external ? "noreferrer" : undefined}>
            {next.action}
          </Link>
        </motion.section>
      )}
    </motion.div>
  );
}
