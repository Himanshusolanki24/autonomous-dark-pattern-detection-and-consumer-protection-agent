// =============================================================================
// lib/planner.js
// Picks the next button on the way to cancelling, from words alone and on this
// device. No network. Anything that could end the subscription comes back with
// `ask: true`, and the run waits for the person before touching it.
// =============================================================================

const SUBSCRIPTION = /\b(?:subscription|membership|plan|trial|auto-?renew(?:al)?|premium|account)\b/i;
const LEAVE =
  /\bcancel(?:l?ing|l?ation)?\b|\bunsubscribe\b|\b(?:end|stop) (?:my |your )?(?:subscription|membership|plan|trial|renewal)\b|\b(?:turn|switch) off (?:auto-?renew|renewal|automatic renewal)|\bdisable auto-?renew/i;

/** Says "cancel" but does the opposite. */
const REFUSES = /\b(?:do not|don['’]?t|not|never|without) cancel/i;
/** A clear yes to leaving, even when the label also names an offer. */
const INSISTS = /\b(?:no,? thanks?|yes,?|continue to|proceed to|still|i want to)\b.{0,40}\bcancel|\bcancel anyway\b/i;
const STAYS =
  /\b(?:keep|stay|pause|resume|reactivate|renew now|upgrade|downgrade|switch (?:plan|to)|never ?mind|go back|undo|offer|discount|claim|remind|buy|purchase|pay|(?:don['’]?t|do not) (?:want to )?lose)\b/i;
/** Cancelling something else, or only reading about it. */
const UNRELATED =
  /\b(?:orders?|bookings?|flights?|reservations?|appointments?|deliver(?:y|ies)|returns?|policy|terms|how to|learn|help|faq|any ?time)\b/i;

const FINAL = /\b(?:yes|confirm|finish|complete|finali[sz]e|submit)\b/i;
const FORWARD = /^(?:continue(?: anyway)?|next|proceed|skip(?: (?:this|offer|survey))?|no,? thanks?|not now)[.!]?$/i;
const ON_THE_WAY = /\b(?:manage|subscriptions?|membership|billing|auto-?renew(?:al)?|my plan|your plan|account settings)\b/i;

const RISKY =
  /\bare you sure\b|\b(?:final|last) step\b|\bconfirm (?:your |the )?cancel|\byou(?:['’]ll| will) lose\b|\b(?:cannot|can['’]?t) be undone\b|\breview (?:your |the )?cancel/i;

const DONE =
  /\b(?:subscription|membership|plan|trial)\b.{0,30}\b(?:has been|have been|is|was)(?: now| successfully)? cancell?ed\b|\bcancell?ation (?:is |was )?(?:confirmed|complete|completed|successful)\b|\bsuccessfully cancell?ed\b|\byou(?:['’]ve| have) cancell?ed\b|\bauto-?renew(?:al)? (?:is|has been)(?: now)? (?:off|turned off|disabled|cancell?ed)\b/i;
const NOT_YET = /\b(?:once|when|after|if|until|unless|before|how)\b/i;

/** The line on the page that says it is over, or null. */
export function doneLine(lines) {
  for (const line of lines) {
    const match = DONE.exec(line);
    if (match && line.length < 240 && !NOT_YET.test(line.slice(0, match.index + 12)) && !line.trim().endsWith("?")) {
      return line.trim();
    }
  }
  return null;
}

export const looksFinal = (text) => RISKY.test(text);

const leaves = (label) =>
  LEAVE.test(label) &&
  !/^cancel$/i.test(label) && // On its own it usually closes the window.
  !REFUSES.test(label) &&
  !UNRELATED.test(label) &&
  (INSISTS.test(label) || !STAYS.test(label));

export const triedKey = (page, label) => `${page.path}|${label.toLowerCase()}`;

/**
 * @param page   { path, risky, items: [{ i, label, kind: "link" | "button", sameSite }] }
 * @param tried  keys from triedKey: nothing is clicked twice on one page
 * @param begun  whether a cancel button has already been followed
 * @returns { item, ask, why } or null when there is no safe choice
 */
export function nextClick(page, tried, begun) {
  const open = page.items.filter((item) => item.label && !tried.includes(triedKey(page, item.label)));

  const leaving = open
    .filter((item) => leaves(item.label))
    .sort((a, b) => Number(SUBSCRIPTION.test(b.label)) - Number(SUBSCRIPTION.test(a.label)))[0];
  if (leaving) {
    // A plain link only opens a page. A button can do the thing itself, whatever it is called.
    const opensPage = leaving.kind === "link" && !page.risky && !FINAL.test(leaving.label);
    return { item: leaving, ask: !opensPage, why: opensPage ? "Opens the cancellation page" : "This could end your subscription" };
  }

  const forward = begun && open.find((item) => FORWARD.test(item.label));
  if (forward) {
    return { item: forward, ask: page.risky, why: page.risky ? "This could end your subscription" : "Skips an offer or survey" };
  }

  const way = open.find(
    (item) => item.kind === "link" && item.sameSite && ON_THE_WAY.test(item.label) && !UNRELATED.test(item.label) && !STAYS.test(item.label)
  );
  if (way && !begun) return { item: way, ask: false, why: "Opens your subscription settings" };

  return null;
}
