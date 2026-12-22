// =============================================================================
// server/security/redact.ts
// Removes personal details from page text before it is stored, logged, or sent
// to a language model. Patterns only: it finds things with a recognisable shape
// (emails, cards, phone numbers, IDs, names after a greeting) plus any exact
// terms registered for the page. It cannot recognise a bare name or a postal
// address it was never told about.
// =============================================================================

import type { Page } from "playwright";

export interface PrivatePattern {
  label: string;
  source: string;
  flags: string;
  /** Digits must also pass the Luhn check, so order numbers are left alone. */
  luhn?: boolean;
}

const NAME = "[A-Z][\\p{L}'’-]+";
const NOT_A_NAME = "(?!(?:To|Back|The|Your|There|Again|Our|And|You)\\b)";

/** Order matters: an email must go before the looser payment-handle pattern. */
export const PRIVATE_PATTERNS: readonly PrivatePattern[] = [
  { label: "email", source: "[\\w.%+-]+@[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.[a-z]{2,}", flags: "giu" },
  { label: "payment id", source: "\\b[\\w.-]{2,}@[a-z]{2,}\\b", flags: "giu" },
  { label: "card", source: "\\b\\d(?:[ -]?\\d){12,18}\\b", flags: "gu", luhn: true },
  // •••• 4291, **** 4291, xxxx-4291, "ending in 4291"
  { label: "card", source: "(?:[•●∙·*]{2,}|\\b[xX]{4,})[ -]*(?:(?:[•●∙·*]{2,}|[xX]{4,})[ -]*)*\\d{2,4}\\b", flags: "gu" },
  { label: "card", source: "(?<=\\b(?:ending|ends)(?: in| with)?:? )\\d{4}\\b", flags: "giu" },
  // Aadhaar, then PAN.
  { label: "id", source: "\\b\\d{4}[ -]\\d{4}[ -]\\d{4}\\b", flags: "gu" },
  { label: "id", source: "\\b[A-Z]{5}\\d{4}[A-Z]\\b", flags: "gu" },
  { label: "phone", source: "(?<![\\w+])\\+\\d{1,3}[ ().-]*\\d(?:[ ().-]*\\d){6,11}(?!\\w)", flags: "gu" },
  { label: "phone", source: "\\b[6-9]\\d{4}[ -]?\\d{5}\\b", flags: "gu" },
  { label: "phone", source: "(?<!\\w)\\(?\\d{3}\\)?[ .-]\\d{3}[ .-]\\d{4}\\b", flags: "gu" },
  {
    label: "name",
    source:
      "(?<=\\b(?:[Hh]i|[Hh]ello|[Hh]ey|[Dd]ear|[Ww]elcome(?: back)?|[Ss]igned in as|[Ll]ogged in as|[Aa]ccount holder|[Nn]ame on card|[Bb]illed to)[,:]? )" +
      `${NOT_A_NAME}${NAME}(?: ${NAME}){0,2}`,
    flags: "gu",
  },
];

export function passesLuhn(text: string): boolean {
  const digits = text.replace(/\D/g, "");
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let n = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) n = n > 4 ? n * 2 - 9 : n * 2;
    sum += n;
  }
  return digits.length > 0 && sum % 10 === 0;
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Replaces private details with labels such as `[email]`. Safe to run twice. */
export function redactText(text: string, terms: readonly string[] = []): string {
  let out = text;
  for (const term of terms) {
    out = out.replace(new RegExp(`(?<![\\p{L}\\d])${escape(term)}(?![\\p{L}\\d])`, "giu"), "[private]");
  }
  for (const p of PRIVATE_PATTERNS) {
    out = out.replace(new RegExp(p.source, p.flags), (match) =>
      p.luhn && !passesLuhn(match) ? match : `[${p.label}]`
    );
  }
  return out;
}

/** Query strings and fragments often carry tokens, so only origin and path remain. */
export function redactUrl(raw: string): string {
  try {
    const url = new URL(raw);
    if (url.origin === "null") return raw;
    let path = url.pathname;
    try {
      path = decodeURIComponent(path);
    } catch {
      // Keep the encoded path.
    }
    const clean = redactText(path);
    return `${url.origin}${clean === path ? url.pathname : clean}`;
  } catch {
    return redactText(raw);
  }
}

// -----------------------------------------------------------------------------
// Finding an element again from a redacted label
// -----------------------------------------------------------------------------

const LABEL = /\[(?:email|payment id|card|id|phone|name|private)\]/;

/**
 * The agent only ever sees redacted labels, so "Continue as [email]" has to match
 * the real button. Returns null when the target holds no label.
 */
export function redactedTarget(target: string): { exact: RegExp; loose: RegExp } | null {
  if (!LABEL.test(target)) return null;
  const body = target
    .split(new RegExp(LABEL.source, "g"))
    .map((part) => escape(part).replace(/\s+/g, "\\s+"))
    .join(".{1,80}?");
  return { exact: new RegExp(`^\\s*${body}\\s*$`, "i"), loose: new RegExp(body, "i") };
}

// -----------------------------------------------------------------------------
// Exact terms known for a page (the account holder's own name and email)
// -----------------------------------------------------------------------------

const known = new WeakMap<object, string[]>();

export function rememberPrivateTerms(page: Page, terms: (string | null | undefined)[]): void {
  known.set(
    page,
    terms.map((t) => t?.trim() ?? "").filter((t) => t.length >= 3)
  );
}

export function privateTermsFor(page: Page): string[] {
  return known.get(page) ?? [];
}
