// A figure whose digits roll into place, like an odometer. Reads `--p` from the
// Scrub around it. Screen readers get the plain figure.

import type { CSSProperties } from "react";
import s from "./home.module.css";

export function Roll({ value }: { value: string }) {
  return (
    <p className={s.figure}>
      <span className={s.srOnly}>{value}</span>
      <span aria-hidden="true" className={s.roll}>
        {[...value].map((char, i) =>
          /\d/.test(char) ? (
            <span key={i} className={s.rollSlot}>
              <span className={s.rollStrip} style={{ "--rows": 10 + Number(char), "--i": i } as CSSProperties}>
                {Array.from({ length: 11 + Number(char) }, (_, n) => (
                  <span key={n}>{n % 10}</span>
                ))}
              </span>
              <span className={s.rollSize}>{char}</span>
            </span>
          ) : (
            <span key={i}>{char}</span>
          )
        )}
      </span>
    </p>
  );
}
