"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, CircleAlert, Loader2 } from "lucide-react";
import { scanUrl, type ScanResult } from "@/lib/services/scannerService";
import { searchPages, type SearchHit, type TinyFishCall } from "@/lib/services/tinyfishService";
import { TinyFishActivity } from "@/components/tinyfish/TinyFishActivity";
import { PATTERN_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { DarkPattern } from "@/lib/types";
import { LiveShot } from "@/components/browser/PagePreview";
import { EvidenceDrawer } from "@/components/scanner/EvidenceDrawer";
import { Ribbon } from "@/components/ui/ribbon";
import { ConfidenceBar } from "@/components/ui/confidence-bar";
import { Button } from "@/components/ui/button";
import { Marker, PageHeader, Window } from "@/components/ui/case";

type Phase = "idle" | "searching" | "picking" | "scanning" | "done" | "error";

/** Typed text with no dot and no scheme is a service name, not an address: search for it. */
function looksLikeName(raw: string): boolean {
  const t = raw.trim();
  return !!t && !t.includes(".") && !/^https?:\/\//i.test(t) && !/^localhost\b/i.test(t);
}

const STEPS = ["Opening the page", "Reading buttons and text", "Checking for known tricks", "Writing it up"];

const VERDICT: Record<string, string> = {
  critical: "This page works hard to keep you paying.",
  high: "This page uses tricks to keep you subscribed.",
  medium: "A few things here deserve a second look.",
  low: "Mostly fair, with small nudges.",
};

const SEVERITY_TONE: Record<string, string> = {
  critical: "border-red-200 bg-danger-soft text-red-700",
  high: "border-red-200 bg-danger-soft text-red-700",
  medium: "border-amber-200 bg-warning-soft text-amber-700",
  low: "border-border bg-zinc-50 text-zinc-600",
};

function toUrl(raw: string): string | null {
  const t = raw.trim();
  if (!t) return null;
  const withScheme = /^https?:\/\//i.test(t) ? t : `https://${t}`;
  try {
    return new URL(withScheme).toString();
  } catch {
    return null;
  }
}

function Finding({ pattern, index, onEvidence }: { pattern: DarkPattern; index: number; onEvidence: () => void }) {
  const [open, setOpen] = useState(false);
  const delay = 0.35 + index * 0.15;
  return (
    <motion.li
      initial={{ opacity: 0, x: 24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ type: "spring", stiffness: 240, damping: 26, delay: delay - 0.2 }}
      className="py-5 first:pt-4 last:pb-4"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="font-display text-[16px] font-semibold">
          <Marker delay={delay}>{PATTERN_LABELS[pattern.type] ?? pattern.type}</Marker>
        </h3>
        <span className={cn("shrink-0 rounded-full border px-2.5 py-0.5 text-[13px] font-semibold capitalize tracking-wide", SEVERITY_TONE[pattern.severity])}>
          {pattern.severity}
        </span>
      </div>
      {/* The scanner reports "Detected element" when the trap is in page text rather than one element. */}
      <p className="mt-2 text-[14.5px] text-zinc-500">
        {pattern.element && pattern.element !== "Detected element" ? (
          <>
            Found on: <span className="font-medium text-foreground">“{pattern.element}”</span>
          </>
        ) : (
          "Found in the page wording"
        )}
      </p>
      <ConfidenceBar confidence={pattern.confidence} tone="brand" className="mt-3" />
      <div className="mt-3 flex gap-4 text-[14.5px] font-medium">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="inline-flex items-center gap-1 text-brand focus-visible:outline-none"
        >
          Why it is a trick
          <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={onEvidence}
          className="text-zinc-500 transition-colors hover:text-foreground focus-visible:outline-none"
        >
          See evidence
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden text-[15px] leading-relaxed text-zinc-600"
          >
            <span className="block pt-3">{pattern.explanation}</span>
          </motion.p>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

function Scanner() {
  const router = useRouter();
  const params = useSearchParams();
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [input, setInput] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [target, setTarget] = useState<string | null>(null);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [evidence, setEvidence] = useState<DarkPattern | null>(null);
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [searchCalls, setSearchCalls] = useState<TinyFishCall[]>([]);
  const [errorText, setErrorText] = useState<string | null>(null);
  const started = useRef(false);

  const analyze = async (url: string) => {
    setPhase("scanning");
    setTarget(url);
    setInput(url);
    setResult(null);
    setStep(0);
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 700);
    try {
      setResult(await scanUrl(url));
      setPhase("done");
    } catch {
      setErrorText(null);
      setPhase("error");
    } finally {
      clearInterval(timer);
    }
  };

  // Deep link from the overview: /scanner?url=… starts straight away.
  useEffect(() => {
    const url = params.get("url");
    if (url && !started.current) {
      started.current = true;
      void analyze(url);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const findPages = async (name: string) => {
    setPhase("searching");
    setResult(null);
    setHits([]);
    setSearchCalls([]);
    try {
      const res = await searchPages(name);
      setHits(res.results);
      setSearchCalls(res.tinyfish);
      setPhase("picking");
    } catch (err) {
      setErrorText((err as Error).message);
      setPhase("error");
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (looksLikeName(input)) {
      setInputError(null);
      void findPages(input.trim());
      return;
    }
    const url = toUrl(input);
    if (!url) {
      setInputError(input.trim() ? "That doesn’t look like a web address." : "Paste a page address first.");
      return;
    }
    setInputError(null);
    void analyze(url);
  };

  const verdict = result ? VERDICT[result.risk.overall] ?? VERDICT.medium : null;
  const busy = phase === "scanning" || phase === "searching";

  return (
    <div className="space-y-3.5">
      <PageHeader
        title="Check a page"
        lede="See every trick on it, in the page’s own words. Nothing is clicked."
      />

      <form onSubmit={submit} noValidate>
        <div
          className={cn(
            "flex flex-col gap-2 rounded-[32px] bg-surface p-2 transition-shadow focus-within:ring-2 sm:flex-row sm:rounded-full",
            inputError ? "ring-2 ring-[#ff4f6e]" : "focus-within:ring-brand"
          )}
        >
          <input
            aria-label="Page address or service name"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setInputError(null);
            }}
            disabled={busy}
            autoCapitalize="none"
            placeholder="netflix.com/account, or just Netflix"
            aria-invalid={!!inputError}
            aria-describedby={inputError ? "scan-error" : undefined}
            className="h-14 w-full min-w-0 flex-none sm:w-auto sm:flex-1 bg-transparent px-5 text-[18px] placeholder:text-zinc-400 focus:outline-none disabled:opacity-60"
          />
          <Button type="submit" size="lg" disabled={busy} className="h-14 px-8 text-[17px]">
            {phase === "scanning" ? "Checking…" : phase === "searching" ? "Searching…" : looksLikeName(input) ? "Find pages" : "Check page"}
          </Button>
        </div>
        {inputError && (
          <p id="scan-error" role="alert" className="mt-3 px-5 font-medium text-red-600">
            {inputError}
          </p>
        )}
      </form>

      {phase === "idle" && (
        <div className="relative isolate flex min-h-[440px] items-end overflow-hidden rounded-[32px] bg-marker p-7 text-[#1a1400] sm:p-10">
          <Ribbon className="absolute inset-x-0 top-0 -z-10 h-[64%] w-full" calm={Math.min(1, input.length / 24)} busy={false} done={false} />
          <p className="max-w-[15em] text-[34px] font-bold leading-[1.02] tracking-[-0.045em] sm:text-[48px]">
            Paste the page that would not let you leave.
          </p>
        </div>
      )}

      {phase === "searching" && (
        <div className="panel flex items-center gap-3 p-5 text-[15px] text-zinc-600">
          <Loader2 className="h-4 w-4 animate-spin text-brand" aria-hidden="true" />
          <span>
            Looking for <span className=" text-foreground">“{input.trim()}”</span>…
          </span>
        </div>
      )}

      {phase === "picking" && (
        <div className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,1fr)_400px]">
          <div>
            <h2 className="font-display text-[18px] font-semibold">Which page is it?</h2>
            <p className="mt-1 text-[14.5px] text-zinc-500">Pick one and we check it.</p>
            {hits.length === 0 ? (
              <p className="mt-4 text-[15px] text-zinc-600">No pages found. Try another name, or paste the address.</p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {hits.map((h, i) => (
                  <motion.li
                    key={h.url}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                  >
                    <button
                      type="button"
                      onClick={() => void analyze(h.url)}
                      className="panel panel-hover group w-full p-4 text-left focus-visible:outline-none"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className=" text-[13px] text-zinc-400">{h.site}</p>
                        <span className="text-[13px] font-semibold text-brand opacity-0 transition-opacity group-hover:opacity-100">
                          Check this
                        </span>
                      </div>
                      <p className="mt-1 text-[15.5px] font-semibold">{h.title}</p>
                      <p className="mt-1 line-clamp-2 text-[14.5px] leading-relaxed text-zinc-600">{h.snippet}</p>
                      <p className="mt-1.5 truncate text-[13.5px] text-brand">{h.url}</p>
                    </button>
                  </motion.li>
                ))}
              </ul>
            )}
          </div>
          <TinyFishActivity calls={searchCalls} />
        </div>
      )}

      {phase === "error" && (
        <div role="alert" className="flex items-start gap-3 rounded-[28px] bg-danger-soft p-6">
          <CircleAlert className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
          <div>
            <p className="font-semibold text-red-800">{errorText ? "The search didn’t work" : "We could not read that page"}</p>
            <p className="mt-1 text-[15px] leading-relaxed text-red-700">
              {errorText ?? "Check the address opens in your browser, then try again. For a page behind a login, use the extension: it reads the page in your own browser."}
            </p>
          </div>
        </div>
      )}

      {(phase === "scanning" || phase === "done") && target && (
        <div className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,1fr)_400px]">
          {/* The evidence: the real page, rendered by the agent's browser */}
          <div>
            <Window
              url={target}
              right={
                phase === "scanning" ? (
                  <span className="flex items-center gap-1.5 rounded-full border border-border bg-surface px-2 py-0.5 text-[13px] tracking-wide text-zinc-500">
                    <Loader2 className="h-3 w-3 animate-spin text-brand" aria-hidden="true" /> live
                  </span>
                ) : null
              }
            >
              <div className="max-h-[620px] overflow-y-auto">
                <LiveShot url={target} isScanning={phase === "scanning"} />
              </div>
            </Window>
          </div>

          {/* The verdict */}
          <div aria-live="polite">
            {phase === "scanning" ? (
              <div className="panel p-6">
                <div className="flex items-center justify-between">
                  <p className="text-[21px] font-semibold tracking-[-0.025em]">Reading the page</p>
                  <span className=" text-[13px] text-zinc-400">
                    {step + 1}/{STEPS.length}
                  </span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                  <motion.div
                    className="h-full origin-left rounded-full bg-gradient-to-r from-brand to-signal"
                    initial={false}
                    animate={{ scaleX: (step + 1) / STEPS.length }}
                    transition={{ type: "spring", stiffness: 120, damping: 22 }}
                    style={{ width: "100%" }}
                  />
                </div>
                <ol className="mt-5 space-y-4">
                  {STEPS.map((label, i) => (
                    <li key={label} className={cn("flex items-center gap-3 text-[15px]", i > step ? "text-zinc-400" : "text-foreground")}>
                      <span
                        className={cn(
                          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold",
                          i < step ? "bg-foreground text-background" : i === step ? "bg-marker text-[#0b0b0c]" : "bg-zinc-100 text-zinc-500"
                        )}
                      >
                        {i + 1}
                      </span>
                      {label}
                      {i === step && <Loader2 className="h-3.5 w-3.5 animate-spin text-zinc-400" aria-hidden="true" />}
                    </li>
                  ))}
                </ol>
              </div>
            ) : (
              result &&
              verdict && (
                <>
                  <motion.div
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 22 }}
                    className={cn("rounded-[28px] p-7 pt-16", result.patterns.length ? "bg-[#ff4f6e] text-[#1f0209]" : "bg-marker text-[#1a1400]")}
                  >
                    <p className="text-[44px] font-bold leading-[0.98] tracking-[-0.05em]">
                      {result.patterns.length === 0
                        ? "Looks clean"
                        : `${result.patterns.length} trick${result.patterns.length === 1 ? "" : "s"} here`}
                    </p>
                    <p className="mt-3 text-[17px] font-medium">
                      {result.patterns.length === 0 ? "We found no tricks. This is a best guess, not a guarantee." : verdict}
                    </p>
                  </motion.div>

                  <TinyFishActivity calls={[...searchCalls, ...result.tinyfish]} className="mt-4" />

                  {result.patterns.length > 0 ? (
                    <>
                      <div className="panel mt-4 overflow-hidden">
                        <h3 className="px-6 pt-6 text-[21px] font-semibold tracking-[-0.025em]">In the page’s own words</h3>
                        <ul className="px-6">
                          {result.patterns.map((p, i) => (
                            <Finding key={p.id} pattern={p} index={i} onEvidence={() => setEvidence(p)} />
                          ))}
                        </ul>
                      </div>
                      <div className="mt-3.5 rounded-[28px] bg-surface p-6">
                        <div>
                          <p className="font-display text-[16px] font-semibold">Want to leave?</p>
                          <p className="mt-1 text-[14.5px] leading-relaxed text-white/65">
                            The agent goes through the cancel pages and asks you before the last click.
                          </p>
                          <Button
                            onClick={() =>
                              router.push(
                                `/agent?goal=cancel_subscription&url=${encodeURIComponent(result.url)}`
                              )
                            }
                            className="mt-4 w-full"
                            variant="marker"
                          >
                            Cancel with the agent
                          </Button>
                          <button
                            type="button"
                            onClick={() =>
                              router.push(
                                `/agent?goal=detect_dark_patterns&url=${encodeURIComponent(result.url)}`
                              )
                            }
                            className="mt-2 w-full rounded-lg px-3 py-2 text-[14.5px] font-medium text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none"
                          >
                            Just look, click nothing
                          </button>
                        </div>
                      </div>
                    </>
                  ) : (
                    <p className="mt-3.5 rounded-[28px] bg-surface px-6 py-5 text-zinc-600">
                      Nothing on it tries to hold you back.
                    </p>
                  )}
                </>
              )
            )}
          </div>
        </div>
      )}

      <EvidenceDrawer isOpen={!!evidence} pattern={evidence} onClose={() => setEvidence(null)} />
    </div>
  );
}

export default function ScannerPage() {
  return (
    <Suspense>
      <Scanner />
    </Suspense>
  );
}
