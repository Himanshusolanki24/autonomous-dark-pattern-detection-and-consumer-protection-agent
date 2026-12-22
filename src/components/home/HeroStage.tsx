"use client";

// The hero is a working copy of the approval gate. Approving pulls the knot
// straight; rejecting stops the run. The wording on the StreamVault screen is
// the wording of the demo site at /demo-target/confirm.

import { useRef, useState } from "react";
import { Check, Lock, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Thread } from "./Thread";
import s from "./home.module.css";

type Decision = "waiting" | "approved" | "rejected";

const STEPS = [
  { title: "Opened the account page", detail: "StreamVault Premium, ₹649 a month" },
  { title: "Found the cancel link", detail: "Small grey text under the upgrade button" },
  { title: "Declined “Keep my benefits”", detail: "Retention offer, not a cancellation" },
];

const LAST: Record<Decision, { title: string; detail: string }> = {
  waiting: { title: "Stopped at the final click", detail: "Waiting for you" },
  approved: { title: "Cancelled with your approval", detail: "Screenshot saved as proof" },
  rejected: { title: "Run stopped", detail: "Nothing was changed" },
};

export function HeroStage({ children }: { children: React.ReactNode }) {
  const frame = useRef<HTMLElement>(null);
  const knot = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [decision, setDecision] = useState<Decision>("waiting");
  const waiting = decision === "waiting";

  return (
    <section ref={frame} className={s.hero} aria-labelledby="home-title">
      <Thread frame={frame} knot={knot} end={card} solved={decision === "approved"} />

      <div className={cn(s.wrap, s.heroTop)}>
        <div className={s.heroText}>{children}</div>
        <div ref={knot} className={s.knot} aria-hidden="true" />
      </div>

      <div className={cn(s.wrap, s.stage)}>
        <div ref={card} className={cn(s.gate, !waiting && s.gateDone)}>
          <div role="status">
            <p className={s.gateTitle}>
              {waiting ? "Cancel StreamVault Premium?" : decision === "approved" ? "StreamVault is cancelled." : "Nothing was cancelled."}
            </p>
            <p className={s.gateCopy}>
              {waiting
                ? "The agent has reached the last button. It cannot press it without you."
                : decision === "approved"
                  ? "You approved one click, and that click is on the record."
                  : "You said no, so the agent let go of the page."}
            </p>
          </div>
          {waiting ? (
            <div className={s.gateActions}>
              <button type="button" className={s.gateYes} onClick={() => setDecision("approved")}>
                Approve
              </button>
              <button type="button" className={s.gateNo} onClick={() => setDecision("rejected")}>
                Reject
              </button>
            </div>
          ) : (
            <button type="button" className={s.gateNo} onClick={() => setDecision("waiting")}>
              Run it again
            </button>
          )}
        </div>

        <div className={s.console}>
          <div className={s.run}>
            <p className={s.runTitle}>Cancel StreamVault Premium</p>
            <ol className={s.steps}>
              {STEPS.map((step) => (
                <li key={step.title} className={s.step}>
                  <span className={s.stepMark}>
                    <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                  </span>
                  <p>{step.title}</p>
                  <p className={s.quiet}>{step.detail}</p>
                </li>
              ))}
              <li className={s.step} data-state={decision}>
                <span className={s.stepMark}>
                  {waiting ? (
                    <Lock size={11} strokeWidth={2.4} aria-hidden="true" />
                  ) : decision === "approved" ? (
                    <Check size={12} strokeWidth={2.6} aria-hidden="true" />
                  ) : (
                    <X size={12} strokeWidth={2.6} aria-hidden="true" />
                  )}
                </span>
                <p>{LAST[decision].title}</p>
                <p className={s.quiet}>{LAST[decision].detail}</p>
              </li>
            </ol>
          </div>

          <div className={s.screen} aria-hidden="true">
            <p className={s.screenBrand}>StreamVault</p>
            {decision === "approved" ? (
              <div className={s.screenBody}>
                <p className={s.screenTitle}>Your membership is cancelled</p>
                <p className={s.screenCopy}>You will not be charged again.</p>
              </div>
            ) : (
              <div className={s.screenBody}>
                <p className={s.screenTitle}>Confirm cancellation</p>
                <p className={s.screenCopy}>
                  Please review <mark>what you&apos;ll lose</mark> before cancelling your Premium membership.
                </p>
                <p className={s.screenOffer}>
                  <mark>Last chance:</mark> keep your plan for 1 month free. We&apos;ll pause, not cancel.
                </p>
                <div className={s.screenButtons}>
                  <span className={s.screenKeep}>I don&apos;t want to lose my benefits</span>
                  <span className={s.screenCancel}>
                    {waiting ? <Lock size={12} strokeWidth={2.2} /> : null}
                    Yes, cancel my subscription
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
