"use client";

// The hero: a cancellation walked one screen at a time. Every wrong turn that is
// refused takes some of the knot out of the thread, and the last pull is yours.

import { useRef, useState } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Thread } from "@/components/home/Thread";
import s from "@/components/home/home.module.css";
import c from "./cancellation.module.css";

const SCREENS = [
  { title: "Your membership", bait: "Keep my benefits", exit: "Cancel subscription" },
  { title: "Wait! 1 month free", bait: "Claim my free month", exit: "No thanks, cancel" },
  { title: "Are you sure?", bait: "I don’t want to lose my benefits", exit: "Yes, cancel my subscription" },
];

const CARD = [
  { title: "Three screens to the exit", copy: "Each one would like you to stay. Take the first step.", action: "Open the cancel page" },
  { title: "An offer, not an exit", copy: "A free month pauses the bill. It does not end it.", action: "Turn down the offer" },
  { title: "This one is yours", copy: "The next click ends the subscription, so the agent stops here.", action: "Yes, cancel it" },
  { title: "Out.", copy: "Three screens, and one decision. You made it.", action: "Tangle it again" },
];

const KNOT = [1, 0.62, 0.34, 0];

export function Untangle({ children }: { children: React.ReactNode }) {
  const frame = useRef<HTMLElement>(null);
  const knot = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const last = SCREENS.length;

  return (
    <section ref={frame} className={s.hero}>
      <Thread frame={frame} knot={knot} end={card} solved={step === last} knotted={KNOT[step]} />

      <div className={cn(s.wrap, s.heroTop)}>
        <div>{children}</div>
        <div ref={knot} className={s.knot} aria-hidden="true" />
      </div>

      <div className={cn(s.wrap, c.stage)}>
        <div ref={card} className={cn(s.gate, c.card)}>
          <div role="status">
            <p className={s.gateTitle}>{CARD[step].title}</p>
            <p className={s.gateCopy}>{CARD[step].copy}</p>
          </div>
          <button
            type="button"
            className={step === last ? s.gateNo : s.gateYes}
            onClick={() => setStep(step === last ? 0 : step + 1)}
          >
            {CARD[step].action}
          </button>
        </div>

        <ol className={c.screens}>
          {SCREENS.map((screen, i) => (
            <li key={screen.title} data-state={i < step ? "past" : i === step ? "now" : "next"}>
              <p className={c.screenTitle}>{screen.title}</p>
              <span className={c.bait}>{screen.bait}</span>
              <span className={c.exit}>
                {i < step && <Check size={15} strokeWidth={2.6} aria-label="Pressed:" />}
                {screen.exit}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
