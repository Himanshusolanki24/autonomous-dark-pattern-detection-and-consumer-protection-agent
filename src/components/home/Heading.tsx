import type { CSSProperties } from "react";
import { Scrub } from "./Scrub";
import s from "./home.module.css";

/** Lets the stylesheet stagger a piece by its place in the row. */
export const place = (i: number, n: number) => ({ "--i": i, "--n": n }) as CSSProperties;

/** A heading in two voices: the claim, then the explanation, lit word by word. */
export function Heading({ claim, rest }: { claim: string; rest: string }) {
  const words = rest.split(" ");
  return (
    <Scrub from={0.92} to={0.5}>
      <h2 className={s.heading}>
        {claim}{" "}
        {words.map((word, i) => (
          <span key={i} className={s.word} style={place(i, words.length)}>
            {word}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </h2>
    </Scrub>
  );
}
