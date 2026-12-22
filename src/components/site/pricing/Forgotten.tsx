"use client";

import { useState } from "react";
import p from "./pricing.module.css";

const PASS = 149;
const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function Forgotten() {
  const [price, setPrice] = useState(649);
  const [months, setMonths] = useState(8);
  const total = price * months;

  return (
    <div className={p.forgotten}>
      <div className={p.sliders}>
        <label>
          <span>
            It costs <strong>{rupees(price)}</strong> a month
          </span>
          <input
            type="range"
            min={49}
            max={1999}
            step={50}
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
            aria-valuetext={`${rupees(price)} a month`}
          />
        </label>
        <label>
          <span>
            You forgot it for <strong>{months}</strong> {months === 1 ? "month" : "months"}
          </span>
          <input
            type="range"
            min={1}
            max={24}
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            aria-valuetext={`${months} months`}
          />
        </label>
      </div>

      <div className={p.bill} role="status">
        <p>Already gone</p>
        <p className={p.billTotal}>{rupees(total)}</p>
        <div className={p.bars} aria-hidden="true">
          <span className={p.barTrap} style={{ width: `${Math.max(1, Math.min(100, (total / Math.max(total, PASS)) * 100))}%` }} />
          <span className={p.barPass} style={{ width: `${Math.min(100, (PASS / Math.max(total, PASS)) * 100)}%` }} />
        </div>
        <p className={p.billNote}>
          A Day Pass is {rupees(PASS)}. Cancelling it yourself with the extension is free.
        </p>
      </div>
    </div>
  );
}
