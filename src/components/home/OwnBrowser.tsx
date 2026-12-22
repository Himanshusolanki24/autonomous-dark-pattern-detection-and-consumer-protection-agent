"use client";

// A cancellation you can play. The panel on the right behaves like the real
// extension: it finds the next button, and the last click waits for the visitor.

import { useEffect, useRef, useState } from "react";
import { Check, MousePointer2, RotateCcw } from "lucide-react";
import { Ribbon } from "@/components/ui/ribbon";
import { TANGLED } from "../../../extension/ui/thread.js";
import s from "./own.module.css";

interface Page {
  path: string;
  title: string;
  copy: string;
  /** The button the site wants pressed. */
  bait?: string;
  /** The button that leads out. */
  exit?: string;
  trick?: string;
}

const PAGES: Page[] = [
  {
    path: "/account",
    title: "Your membership",
    copy: "Premium renews at ₹649 on 16 Sep.",
    bait: "Keep my benefits",
    exit: "Cancel subscription",
    trick: "Confirmshaming",
  },
  {
    path: "/offer",
    title: "Wait! 1 month free",
    copy: "This offer ends in 09:58.",
    bait: "Claim my free month",
    exit: "No thanks, cancel",
    trick: "False urgency",
  },
  {
    path: "/confirm",
    title: "Are you sure?",
    copy: "You will lose downloads, 4K and 4 screens.",
    bait: "I don’t want to lose my benefits",
    exit: "Yes, cancel my subscription",
    trick: "Confirmshaming",
  },
  { path: "/done", title: "Subscription cancelled", copy: "Your subscription has been cancelled. You will not be charged again." },
];
const LAST = 2;

type Status = "idle" | "running" | "ask" | "clicking" | "done" | "stopped";

const SLAB: Record<Status, { tone: string; title: string; copy: string; action: string }> = {
  idle: { tone: "idle", title: "Cancel StreamVault?", copy: "It works in this tab, where you are already signed in.", action: "Start" },
  running: { tone: "idle", title: "Finding the way out", copy: "Reading the buttons and skipping the offers.", action: "" },
  ask: { tone: "ask", title: "Click this for you?", copy: "This could end your subscription.", action: "Yes, click it" },
  clicking: { tone: "ask", title: "Clicking", copy: "This could end your subscription.", action: "" },
  done: { tone: "done", title: "StreamVault is cancelled", copy: "The page confirms it.", action: "Play again" },
  stopped: { tone: "idle", title: "Run stopped", copy: "Nothing was cancelled.", action: "Play again" },
};

export function OwnBrowser() {
  const [status, setStatus] = useState<Status>("idle");
  const [at, setAt] = useState(0);
  const [steps, setSteps] = useState<string[]>([]);
  const [aim, setAim] = useState<{ x: number; y: number } | null>(null);
  const screen = useRef<HTMLDivElement>(null);
  const exit = useRef<HTMLSpanElement>(null);

  const page = PAGES[at];
  const slab = SLAB[status];
  const active = status === "running" || status === "ask" || status === "clicking";

  // Point at the way out, then press it, one page at a time.
  useEffect(() => {
    if (!active) return;
    const point = () => {
      const box = screen.current?.getBoundingClientRect();
      const target = exit.current?.getBoundingClientRect();
      if (box && target) setAim({ x: target.left - box.left + target.width * 0.72, y: target.top - box.top + target.height * 0.62 });
    };
    const aiming = setTimeout(point, status === "running" ? 450 : 0);
    window.addEventListener("resize", point);
    const acting =
      status === "ask"
        ? undefined
        : setTimeout(
            () => {
              if (status === "running" && at === LAST) return setStatus("ask");
              setSteps((before) => [...before, status === "clicking" ? `You approved “${page.exit}”` : `Clicked “${page.exit}”`]);
              setAt(at + 1);
              if (status === "clicking") {
                setStatus("done");
                setAim(null);
              }
            },
            status === "clicking" ? 650 : 1650
          );
    return () => {
      clearTimeout(aiming);
      clearTimeout(acting);
      window.removeEventListener("resize", point);
    };
  }, [active, status, at, page.exit]);

  const main = () => {
    if (status === "ask") return setStatus("clicking");
    setAt(0);
    setSteps([]);
    setAim(null);
    setStatus("running");
  };
  const stop = () => {
    setStatus("stopped");
    setAim(null);
  };

  return (
    <div className={s.stage}>
      <Ribbon className={s.ribbon} calm={status === "done" ? 1 : at / 3} busy={status === "running"} done={false} />

      <div className={s.window}>
        <div className={s.address} aria-hidden="true">
          <i />
          <i />
          <i />
          <span>streamvault.example{page.path}</span>
        </div>

        <div ref={screen} className={s.screen} data-ask={status === "ask" || status === "clicking"} aria-hidden="true">
          <p className={s.brand}>StreamVault</p>
          <div key={at} className={s.page}>
            {at > LAST && (
              <span className={s.tick}>
                <Check size={26} strokeWidth={3} />
              </span>
            )}
            <p className={s.title}>{page.title}</p>
            <p>{page.copy}</p>
            {page.bait && (
              <div className={s.buttons}>
                <span className={s.bait} data-marked={active || undefined}>
                  {page.bait}
                  {active && <em>{page.trick}</em>}
                </span>
                <span ref={exit} className={s.exit} data-aimed={active && aim ? true : undefined}>
                  {page.exit}
                </span>
              </div>
            )}
          </div>
          <span
            className={s.cursor}
            data-on={active && aim !== null}
            style={aim ? { transform: `translate(${aim.x}px, ${aim.y}px)` } : undefined}
          >
            <MousePointer2 size={24} fill="#08090a" stroke="#fff" strokeWidth={1.6} />
          </span>
        </div>

        <div className={s.panel}>
          <div className={s.slab} data-tone={slab.tone} aria-live="polite">
            <svg viewBox="0 0 380 74" preserveAspectRatio="none" aria-hidden="true" data-busy={status === "running"}>
              <path d={status === "done" ? "M-10 40 L390 40" : TANGLED} pathLength={1} />
            </svg>
            <p className={s.slabTitle}>{slab.title}</p>
            {(status === "ask" || status === "clicking") && <p className={s.wanted}>{page.exit}</p>}
            <p className={s.slabCopy}>{slab.copy}</p>
            <div className={s.row}>
              {slab.action && (
                <button type="button" className={s.go} onClick={main}>
                  {slab.action === "Play again" && <RotateCcw size={15} aria-hidden="true" />}
                  {slab.action}
                </button>
              )}
              {active && (
                <button type="button" className={s.stop} onClick={stop}>
                  Stop
                </button>
              )}
            </div>
          </div>

          <ol className={s.steps}>
            {steps.map((step, i) => (
              <li key={step} data-you={i === LAST || undefined}>
                {step}
              </li>
            ))}
          </ol>

          <p className={s.left}>
            <strong>What left this device</strong>
            Nothing
          </p>
        </div>
      </div>
    </div>
  );
}
