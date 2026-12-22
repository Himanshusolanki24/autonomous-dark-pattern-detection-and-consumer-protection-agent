// =============================================================================
// lib/redact.js
// Hides personal details in button names before they can leave this device.
// The same patterns as src/server/security/redact.ts, which checks again on
// arrival; tests/extension-agent.test.ts keeps the two in step.
// =============================================================================

const NAME = "[A-Z][\\p{L}'’-]+";
const NOT_A_NAME = "(?!(?:To|Back|The|Your|There|Again|Our|And|You)\\b)";

export const PRIVATE_PATTERNS = [
  { label: "email", source: "[\\w.%+-]+@[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.[a-z]{2,}", flags: "giu" },
  { label: "payment id", source: "\\b[\\w.-]{2,}@[a-z]{2,}\\b", flags: "giu" },
  { label: "card", source: "\\b\\d(?:[ -]?\\d){12,18}\\b", flags: "gu", luhn: true },
  { label: "card", source: "(?:[•●∙·*]{2,}|\\b[xX]{4,})[ -]*(?:(?:[•●∙·*]{2,}|[xX]{4,})[ -]*)*\\d{2,4}\\b", flags: "gu" },
  { label: "card", source: "(?<=\\b(?:ending|ends)(?: in| with)?:? )\\d{4}\\b", flags: "giu" },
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

function passesLuhn(text) {
  const digits = text.replace(/\D/g, "");
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let n = Number(digits[digits.length - 1 - i]);
    if (i % 2 === 1) n = n > 4 ? n * 2 - 9 : n * 2;
    sum += n;
  }
  return digits.length > 0 && sum % 10 === 0;
}

/** `terms` are exact words to hide too, such as the person's own name. */
export function redactText(text, terms = []) {
  let out = text;
  for (const term of terms) {
    const plain = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    out = out.replace(new RegExp(`(?<![\\p{L}\\d])${plain}(?![\\p{L}\\d])`, "giu"), "[private]");
  }
  for (const p of PRIVATE_PATTERNS) {
    out = out.replace(new RegExp(p.source, p.flags), (match) => (p.luhn && !passesLuhn(match) ? match : `[${p.label}]`));
  }
  return out;
}
