"use client";

// The same page twice: as it looked, and as the saved picture has it. The handle
// moves the edge between them.

import { useState, type CSSProperties } from "react";
import a from "./audit.module.css";

function Sheet({ hidden = false }: { hidden?: boolean }) {
  const cover = (text: string) => (hidden ? <i className={a.cover}>{text}</i> : text);
  return (
    <div className={a.sheet} data-hidden={hidden || undefined} aria-hidden="true">
      <p className={a.sheetBrand}>StreamVault</p>
      <p className={a.sheetTitle}>Membership cancelled</p>
      <p>
        Hi {cover("Priya Sharma")}, you will not be charged again.
      </p>
      <dl>
        <div>
          <dt>Receipt sent to</dt>
          <dd>{cover("priya@example.com")}</dd>
        </div>
        <div>
          <dt>Card</dt>
          <dd>Visa {cover("•••• 4291")}</dd>
        </div>
        <div>
          <dt>Phone</dt>
          <dd>{cover("+91 98765 43210")}</dd>
        </div>
      </dl>
    </div>
  );
}

export function Covered() {
  const [cut, setCut] = useState(42);
  return (
    <div className={a.compare} style={{ "--cut": `${cut}%` } as CSSProperties}>
      <div className={a.compareNames}>
        <span>On the page</span>
        <span>In the saved picture</span>
      </div>
      <div className={a.compareBox}>
        <Sheet />
        <div className={a.compareTop}>
          <Sheet hidden />
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={cut}
          onChange={(e) => setCut(Number(e.target.value))}
          aria-label="Compare the page with the saved picture"
          aria-valuetext={`${100 - cut}% of the saved picture shown`}
        />
        <span className={a.handle} aria-hidden="true" />
      </div>
    </div>
  );
}
