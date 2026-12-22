// The hero: thirteen lines cut out of thirteen pages. Each opens its entry below.

import type { CSSProperties } from "react";
import { PATTERNS, slug } from "./data";
import p from "./patterns.module.css";

export function Wall() {
  return (
    <ul className={p.wall}>
      {PATTERNS.map((pattern, i) => (
        <li key={pattern.name} style={{ "--r": ((i * 17) % 7) - 3, "--z": (i * 5) % 3 } as CSSProperties} data-size={(i * 5) % 3}>
          <a href={`#${slug(pattern.name)}`}>
            {pattern.example.replace(/[“”]/g, "")}
            <span>{pattern.name}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
