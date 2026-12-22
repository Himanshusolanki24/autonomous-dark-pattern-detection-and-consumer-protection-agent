"use client";

// Runs the extension's detector on this very page. If somebody writes a trick into
// the copy, this section will say so.

import { useState } from "react";
import "../../../../extension/content/detector.js";
import s from "@/components/home/home.module.css";
import p from "./pricing.module.css";

type Finding = { type: string; label: string; text: string };
type Detector = { detect: (root: Element) => Finding[] };

export function SelfCheck() {
  const [found, setFound] = useState<Finding[] | null>(null);

  const run = () => {
    const detector = (globalThis as unknown as { TrapKillerDetector?: Detector }).TrapKillerDetector;
    const main = document.getElementById("main-content");
    if (detector && main) setFound(detector.detect(main).map(({ type, label, text }) => ({ type, label, text })));
  };

  return (
    <div className={p.self} data-tk-ignore>
      <div role="status">
        <p className={p.selfTitle}>
          {found === null ? "Is this page clean?" : found.length ? `${found.length} found on our own page.` : "No known tricks found."}
        </p>
        {found?.length ? (
          <ul>
            {found.map((item) => (
              <li key={item.type + item.text}>
                {item.label}: “{item.text}”
              </li>
            ))}
          </ul>
        ) : (
          <p>
            {found === null
              ? "The same check the extension runs on everyone else. It takes a moment and nothing is sent."
              : "Same rules, same limits. It is a good sign, not a guarantee."}
          </p>
        )}
      </div>
      <button type="button" className={s.primary} onClick={run}>
        {found === null ? "Check this page" : "Check it again"}
      </button>
    </div>
  );
}
