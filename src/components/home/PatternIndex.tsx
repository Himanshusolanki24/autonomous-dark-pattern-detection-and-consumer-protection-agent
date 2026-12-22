"use client";

import { useState, type CSSProperties } from "react";
import { PATTERNS } from "@/components/site/patterns/data";
import s from "./home.module.css";

export function PatternIndex() {
  const [index, setIndex] = useState(0);
  const pattern = PATTERNS[index];

  return (
    <div className={s.index}>
      <ul className={s.indexNames}>
        {PATTERNS.map((item, i) => (
          <li
            key={item.name}
            style={{ "--x": ((i * 37) % 11) - 5, "--y": ((i * 23) % 9) - 1, "--r": ((i * 17) % 7) - 3 } as CSSProperties}
          >
            <button
              type="button"
              aria-pressed={i === index}
              onMouseEnter={() => setIndex(i)}
              onFocus={() => setIndex(i)}
              onClick={() => setIndex(i)}
            >
              {item.name}
            </button>
          </li>
        ))}
      </ul>
      <div className={s.indexCard} aria-live="polite">
        <p className={s.indexQuote}>
          <mark key={pattern.name} className={s.sweep}>{pattern.example}</mark>
        </p>
        <p className={s.indexCopy}>{pattern.copy}</p>
        <p className={s.quiet}>{pattern.severity} severity</p>
      </div>
    </div>
  );
}
