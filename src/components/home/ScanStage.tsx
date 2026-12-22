"use client";

// A made-up checkout, shown with and without TrapKiller. Each marked phrase is
// one the extension's own rules match (extension/content/detector.js).

import { useState } from "react";
import { cn } from "@/lib/utils";
import s from "./home.module.css";

const FINDINGS = [
  { id: "urgency", name: "False urgency", why: "A stock claim the page gives you no way to check." },
  { id: "renew", name: "Forced continuity", why: "A yearly charge that repeats unless you remember to stop it." },
  { id: "fee", name: "Drip pricing", why: "A cost that was not in the price you clicked on." },
  { id: "shame", name: "Confirmshaming", why: "Saying no is worded as a mistake." },
] as const;

type Id = (typeof FINDINGS)[number]["id"];

export function ScanStage() {
  const [on, setOn] = useState(true);
  const [active, setActive] = useState<Id | null>(null);

  const trap = (id: Id, text: string) => (
    <span className={cn(s.trap, active === id && s.trapActive)}>{text}</span>
  );

  return (
    <div className={s.scan} data-on={on}>
      <div className={s.scanBar}>
        <div className={s.switch} role="group" aria-label="Checkout view">
          <button type="button" aria-pressed={!on} onClick={() => setOn(false)}>
            As the shop shows it
          </button>
          <button type="button" aria-pressed={on} onClick={() => setOn(true)}>
            With TrapKiller on
          </button>
        </div>
      </div>

      <div className={s.scanGrid}>
        <div className={s.shop}>
          <p className={s.shopName}>Northline Supply</p>
          <div className={s.shopGrid}>
            <div>
              <p className={s.shopTitle}>Studio headphones</p>
              <p className={s.shopPrice}>₹8,999</p>
              <p>{trap("urgency", "Only 2 left at this price")}</p>
              <div className={s.shopAddon}>
                <span className={s.shopCheck} aria-hidden="true" />
                <p>
                  Protection plan, ₹999 a year. {trap("renew", "Automatically renews")} every December.
                </p>
              </div>
            </div>
            <div>
              <dl className={s.bill}>
                <div>
                  <dt>Headphones</dt>
                  <dd>₹8,999</dd>
                </div>
                <div>
                  <dt>Protection plan</dt>
                  <dd>₹999</dd>
                </div>
                <div>
                  <dt>{trap("fee", "Service fee")}</dt>
                  <dd>₹249</dd>
                </div>
                <div className={s.billTotal}>
                  <dt>Total</dt>
                  <dd>₹10,247</dd>
                </div>
              </dl>
              <p className={s.shopPay}>Pay ₹10,247</p>
              <p className={s.shopDecline}>{trap("shame", "No thanks, I'll pay more later")}</p>
            </div>
          </div>
        </div>

        <div className={s.findings} aria-live="polite">
          {on ? (
            <>
              <p className={s.findingsTitle}>4 tricks on this page</p>
              <ul>
                {FINDINGS.map((finding) => (
                  <li key={finding.id}>
                    <button
                      type="button"
                      className={s.finding}
                      aria-pressed={active === finding.id}
                      onMouseEnter={() => setActive(finding.id)}
                      onMouseLeave={() => setActive(null)}
                      onFocus={() => setActive(finding.id)}
                      onBlur={() => setActive(null)}
                      onClick={() => setActive(finding.id)}
                    >
                      <span>{finding.name}</span>
                      <span className={s.quiet}>{finding.why}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className={s.findingsOff}>
              Looks like an ordinary checkout. Turn TrapKiller on to see what it is doing.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
