// The end of every public page: the thread pulled tight, and a short line whose
// letters drop out of it.

import { place } from "./Heading";
import { Scrub } from "./Scrub";
import { Taut } from "./Taut";
import s from "./home.module.css";

export function Close({ title, children }: { title: string; children: React.ReactNode }) {
  const words = title.split(" ");
  const total = words.join("").length;
  return (
    <section className={s.close}>
      <Taut />
      <div className={s.wrap}>
        <Scrub from={0.85} to={0.5}>
          <h2 className={s.closeTitle} aria-label={title}>
            {words.map((word, w) => {
              const before = words.slice(0, w).join("").length;
              return (
                <span key={w} className={s.dropWord} aria-hidden="true">
                  {[...word].map((letter, i) => (
                    <span key={i} style={place(before + i, total)}>
                      {letter}
                    </span>
                  ))}
                </span>
              );
            })}
          </h2>
        </Scrub>
        <div className={s.actions}>{children}</div>
      </div>
    </section>
  );
}
