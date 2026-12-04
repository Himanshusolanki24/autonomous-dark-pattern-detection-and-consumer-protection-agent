"use client";

import { useMemo, useState } from "react";
import { Plus, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { PATTERNS, type Severity } from "./data";
import p from "./patterns.module.css";

const FAMILIES = ["All", "Copy", "Pressure", "Billing", "Friction", "Pricing", "Misleading", "Default", "Privacy"];

const SEV_CLASS: Record<Severity, string> = {
  Low: p.sevLow,
  Medium: p.sevMedium,
  High: p.sevHigh,
  Critical: p.sevCritical,
};

export function PatternExplorer() {
  const [query, setQuery] = useState("");
  const [family, setFamily] = useState("All");
  const [open, setOpen] = useState<string | null>(PATTERNS[0].name);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PATTERNS.filter((pattern) => {
      const matchesFamily = family === "All" || pattern.family === family;
      const matchesQuery =
        !q ||
        pattern.name.toLowerCase().includes(q) ||
        pattern.example.toLowerCase().includes(q) ||
        pattern.family.toLowerCase().includes(q) ||
        pattern.copy.toLowerCase().includes(q);
      return matchesFamily && matchesQuery;
    });
  }, [query, family]);

  return (
    <div className={p.explorer}>
      <div className={p.toolbar}>
        <label className={p.search}>
          <Search size={13} strokeWidth={2} aria-hidden="true" />
          <span className="sr-only">Search patterns</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a phrase, family, or pattern"
            className={p.searchInput}
          />
        </label>
        <span className={p.count}>
          {filtered.length} of {PATTERNS.length} patterns
        </span>
      </div>

      <div className={p.chips} role="group" aria-label="Filter by family">
        {FAMILIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setFamily(item)}
            aria-pressed={family === item}
            className={cn(p.chip, family === item && p.chipActive)}
          >
            {item}
          </button>
        ))}
      </div>

      <div className={p.list}>
        {filtered.length === 0 ? (
          <div className={p.empty}>
            <p>No pattern matches that search.</p>
            <span>Try a phrase from the page, or clear the family filter.</span>
          </div>
        ) : (
          filtered.map((pattern) => {
            const index = PATTERNS.indexOf(pattern);
            const isOpen = open === pattern.name;
            return (
              <div key={pattern.name} className={cn(p.row, isOpen && p.rowOpen)}>
                <button
                  type="button"
                  className={p.rowButton}
                  onClick={() => setOpen(isOpen ? null : pattern.name)}
                  aria-expanded={isOpen}
                >
                  <span className={p.rowNum}>{String(index + 1).padStart(2, "0")}</span>
                  <span>
                    <span className={p.rowName}>{pattern.name}</span>
                    <span className={p.rowExample}>{pattern.example}</span>
                  </span>
                  <span className={p.rowFamily}>{pattern.family}</span>
                  <span className={cn(p.severity, SEV_CLASS[pattern.severity])}>
                    <i aria-hidden="true" />
                    {pattern.severity}
                  </span>
                  <Plus className={p.rowChevron} size={13} strokeWidth={2} aria-hidden="true" />
                </button>

                {isOpen ? (
                  <div className={p.detail}>
                    <p className={p.detailCopy}>{pattern.copy}</p>
                    <div className={p.detailMeta}>
                      <span><b>rule</b> {pattern.rule}</span>
                      <span><b>detector</b> {pattern.detector}</span>
                      <span><b>family</b> {pattern.family}</span>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
