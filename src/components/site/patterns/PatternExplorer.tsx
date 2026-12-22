"use client";

import { useEffect, useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import s from "@/components/home/home.module.css";
import { PATTERNS, slug } from "./data";
import p from "./patterns.module.css";

const FAMILIES = ["All", ...new Set(PATTERNS.map((pattern) => pattern.family))];

export function PatternExplorer() {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState("All");
  const [open, setOpen] = useState<string | null>(PATTERNS[0].name);

  // A link such as /patterns#nagging opens that entry, wherever it came from.
  useEffect(() => {
    const follow = () => {
      const hit = PATTERNS.find((pattern) => `#${slug(pattern.name)}` === window.location.hash);
      if (!hit) return;
      setQuery("");
      setFamily("All");
      setOpen(hit.name);
      requestAnimationFrame(() => document.getElementById(slug(hit.name))?.scrollIntoView({ block: "center" }));
    };
    follow();
    window.addEventListener("hashchange", follow);
    return () => window.removeEventListener("hashchange", follow);
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PATTERNS.filter(
      (pattern) =>
        (family === "All" || pattern.family === family) &&
        (!q || `${pattern.name} ${pattern.example} ${pattern.family} ${pattern.copy}`.toLowerCase().includes(q))
    );
  }, [query, family]);

  return (
    <div>
      <div className={p.tools}>
        <div className={p.chips} role="group" aria-label="Show">
          {FAMILIES.map((item) => (
            <button key={item} type="button" aria-pressed={family === item} onClick={() => setFamily(item)}>
              {item}
            </button>
          ))}
        </div>
        <label className={p.search}>
          <Search size={17} aria-hidden="true" />
          <span className={s.srOnly}>Search the library</span>
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search" />
        </label>
      </div>

      <p className={s.srOnly} role="status">
        {shown.length} of {PATTERNS.length} shown
      </p>

      {shown.length === 0 ? (
        <div className={p.empty}>
          <p>Nothing matches that.</p>
          <button
            type="button"
            className={s.secondary}
            onClick={() => {
              setQuery("");
              setFamily("All");
            }}
          >
            Show all thirteen
          </button>
        </div>
      ) : (
        <ul className={p.list}>
          {shown.map((pattern) => {
            const isOpen = open === pattern.name;
            return (
              <li key={pattern.name} id={slug(pattern.name)} data-open={isOpen || undefined}>
                <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : pattern.name)}>
                  <span>{pattern.name}</span>
                  <Plus size={24} strokeWidth={1.6} aria-hidden="true" />
                </button>
                {isOpen && (
                  <div className={p.entry}>
                    <p className={p.quote}>
                      <mark className={s.sweep}>{pattern.example}</mark>
                    </p>
                    <div>
                      <p>{pattern.copy}</p>
                      <p className={p.meta}>{pattern.severity} severity</p>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
