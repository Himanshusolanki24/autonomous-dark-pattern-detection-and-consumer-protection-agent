"use client";

// A working checker. It runs the browser extension's own rules on whatever is in
// the box, in the visitor's browser. Nothing typed here is sent anywhere.

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import "../../../extension/content/detector.js";
import s from "./home.module.css";

type Rule = { type: string; label: string; patterns: RegExp[] };
type Hit = { start: number; end: number; type: string; label: string };

const RULES =
  (globalThis as unknown as { TrapKillerDetector?: { RULES: Rule[] } }).TrapKillerDetector?.RULES ?? [];

const LIMIT = 4000;

export const WHY: Record<string, string> = {
  confirmshaming: "Makes saying no sound foolish, so you hesitate.",
  false_urgency: "Rushes you with a deadline or stock count you cannot check.",
  roach_motel: "Easy to join on the web, but leaving needs a call, a letter or a fee.",
  drip_pricing: "Adds a charge after you have already decided on the price.",
  forced_continuity: "Keeps charging you unless you remember to stop it.",
  hidden_costs: "Leaves room for the price to go up later.",
  nagging: "Asks again after you have already answered.",
  forced_action: "Makes you hand something over before you can go on.",
};

const SAMPLES = [
  {
    name: "Streaming offer",
    text: "Hurry, 50% off ends tonight!\n\nStart your free trial today. After 7 days you will be charged ₹649, and your plan automatically renews every month.\n\n[ Claim my discount ]\nNo thanks, I like paying more",
  },
  {
    name: "Gym reply",
    text: "Hi, thanks for your message.\n\nTo cancel your membership, please call our retention team on weekdays between 10 and 4. An early termination fee may apply.\n\nAre you sure you want to leave? You would lose your member discount for good.",
  },
  {
    name: "Flight checkout",
    text: "Mumbai to Delhi, ₹4,299\n\nOnly 3 seats left at this price. 27 people have viewed this flight today.\n\nConvenience fee ₹399, calculated at checkout.\nYou must create an account to continue.",
  },
];

/** Runs the extension's phrase rules on some text. */
export function check(text: string): Hit[] {
  // Same length either way, so positions still line up with what was typed.
  const plain = text.replace(/[\u2018\u2019]/g, "'");
  const hits: Hit[] = [];
  for (const rule of RULES) {
    for (const pattern of rule.patterns) {
      for (const match of plain.matchAll(new RegExp(pattern.source, "gi"))) {
        hits.push({ start: match.index, end: match.index + match[0].length, type: rule.type, label: rule.label });
      }
    }
  }
  hits.sort((a, b) => a.start - b.start || b.end - a.end);
  const kept: Hit[] = [];
  for (const hit of hits) {
    if (!kept.length || hit.start >= kept[kept.length - 1].end) kept.push(hit);
  }
  return kept;
}

export function TextCheck() {
  const router = useRouter();
  const [text, setText] = useState(SAMPLES[0].text);
  const [example, setExample] = useState(0);
  const [copied, setCopied] = useState(false);
  const [link, setLink] = useState("");
  const hits = useMemo(() => check(text), [text]);

  const groups = useMemo(() => {
    const map = new Map<string, { label: string; quotes: string[] }>();
    for (const hit of hits) {
      const group = map.get(hit.type) ?? { label: hit.label, quotes: [] };
      group.quotes.push(text.slice(hit.start, hit.end));
      map.set(hit.type, group);
    }
    return [...map];
  }, [hits, text]);

  const change = (value: string) => {
    setText(value);
    setCopied(false);
  };

  const copy = async () => {
    const lines = groups.map(([type, group]) => `${group.label}: ${group.quotes.map((q) => `"${q}"`).join(", ")}\n${WHY[type] ?? ""}`);
    try {
      await navigator.clipboard.writeText(`Possible dark patterns found\n\n${lines.join("\n\n")}\n\nFull text\n${text}`);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const openLink = (event: FormEvent) => {
    event.preventDefault();
    const url = link.trim();
    if (!url) return;
    const full = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    router.push(`/scanner?url=${encodeURIComponent(full)}`);
  };

  const marked = hits.map((hit, i) => (
    <span key={`${hit.type}${i}`}>
      {text.slice(hits[i - 1]?.end ?? 0, hit.start)}
      <mark className={s.sweep}>{text.slice(hit.start, hit.end)}</mark>
    </span>
  ));

  return (
    <div className={s.check}>
      <div className={s.checkGrid}>
        <div className={s.checkInput}>
          <div className={s.samples}>
            {SAMPLES.map((sample) => (
              <button
                key={sample.name}
                type="button"
                aria-pressed={text === sample.text}
                onClick={() => {
                  change(sample.text);
                  setExample(example + 1);
                }}
              >
                {sample.name}
              </button>
            ))}
            <button type="button" aria-pressed={text === ""} onClick={() => change("")}>
              Clear
            </button>
          </div>
          <div className={s.editor}>
            <div key={example} className={s.editorMarks} aria-hidden="true">
              {marked}
              {text.slice(hits[hits.length - 1]?.end ?? 0)}
              {"\n"}
            </div>
            <textarea
              value={text}
              onChange={(event) => change(event.target.value)}
              maxLength={LIMIT}
              spellCheck={false}
              aria-label="Text to check"
              placeholder="Paste an email, an offer or a cancellation page here"
            />
          </div>
        </div>

        <div className={s.findings}>
          <p className={s.findingsTitle} role="status">
            {!text.trim()
              ? "Waiting for some text"
              : hits.length
                ? `${hits.length} ${hits.length === 1 ? "trick" : "tricks"} found`
                : "No known tricks found"}
          </p>
          {hits.length ? (
            <>
              <ul>
                {groups.map(([type, group]) => (
                  <li key={type} className={s.result}>
                    <span>
                      {group.label}
                      {group.quotes.length > 1 ? ` (${group.quotes.length})` : ""}
                    </span>
                    <span className={s.quiet}>{WHY[type]}</span>
                  </li>
                ))}
              </ul>
              <button type="button" className={s.copy} onClick={copy}>
                {copied ? "Copied" : "Copy as a note"}
              </button>
            </>
          ) : (
            <p className={s.findingsOff}>
              {text.trim()
                ? "The wording does not match any of our rules. That is a good sign, not a guarantee."
                : "Paste something in, or pick an example."}
            </p>
          )}
        </div>
      </div>

      <form className={s.linkForm} onSubmit={openLink}>
        <label htmlFor="check-link">Have a link instead?</label>
        <input
          id="check-link"
          inputMode="url"
          autoComplete="off"
          placeholder="shop.example.com/checkout"
          value={link}
          onChange={(event) => setLink(event.target.value)}
        />
        <button type="submit">Scan the page</button>
      </form>
    </div>
  );
}
