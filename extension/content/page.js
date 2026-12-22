// =============================================================================
// content/page.js
// The agent's hands on one page. Reads the buttons, points at one, clicks one.
// Never reads what is typed in a field and never types. Added only while the
// person has a run open on this tab.
// =============================================================================

(() => {
  const CONTROLS =
    'a[href], button, [role="button"], [role="link"], [role="menuitem"], input[type="submit"], input[type="button"], summary';
  const SECRETS =
    'input[type="password"], input[autocomplete="one-time-code"], input[autocomplete^="cc-"], input[name*="cardnumber" i], input[name*="cvv" i], input[name*="cvc" i]';
  const DIALOGS = 'dialog[open], [role="dialog"], [role="alertdialog"]';

  const clean = (text) => String(text || "").replace(/\s+/g, " ").trim();

  function visible(el) {
    const box = el.getBoundingClientRect();
    if (box.width < 3 || box.height < 3) return false;
    return el.checkVisibility
      ? el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })
      : getComputedStyle(el).visibility !== "hidden";
  }

  /** Everything matching, including inside open shadow roots, but not our own badge. */
  function all(root, selector, out = []) {
    for (const el of root.querySelectorAll("*")) {
      if (el.id === "trapkiller-root") continue;
      if (el.matches(selector)) out.push(el);
      if (el.shadowRoot) all(el.shadowRoot, selector, out);
    }
    return out;
  }

  /** An open dialog covers the page, so only its buttons count. */
  function scope() {
    return all(document, DIALOGS).filter(visible).pop() || document;
  }

  // What the person sees comes first, so a hidden name cannot pose as another button.
  const labelOf = (el) => clean(el.innerText || el.value || el.getAttribute("aria-label") || el.title).slice(0, 120);

  function kindOf(el) {
    if (el.tagName !== "A" || el.getAttribute("role") === "button") return "button";
    if (el.hasAttribute("onclick") || el.dataset.method || el.dataset.confirm) return "button";
    const href = el.getAttribute("href") || "";
    return /^(?:#|javascript:|$)/i.test(href) ? "button" : "link";
  }

  let shown = [];

  function read() {
    const root = scope();
    shown = all(root, CONTROLS).filter(
      (el) => visible(el) && !el.disabled && el.getAttribute("aria-disabled") !== "true" && labelOf(el)
    );
    const body = root === document ? document.body : root;
    const text = body ? body.innerText : "";
    const detector = globalThis.TrapKillerDetector;
    return {
      host: location.hostname,
      path: location.origin + location.pathname,
      title: document.title,
      ready: document.readyState !== "loading",
      asksSecret: all(root, SECRETS).some(visible),
      lines: text.split("\n").map(clean).filter(Boolean).slice(0, 600),
      items: shown.slice(0, 200).map((el, i) => ({
        i,
        label: labelOf(el),
        kind: kindOf(el),
        sameSite: el.tagName !== "A" || el.hostname === location.hostname,
      })),
      traps: detector ? detector.detect(document).map(({ type, label, text: words }) => ({ type, label, text: words })) : [],
    };
  }

  let ring = null;
  function clearRing() {
    if (ring) ring.remove();
    ring = null;
  }

  function find(i, label) {
    const el = shown[i];
    return el && el.isConnected && visible(el) && labelOf(el) === label ? el : null;
  }

  /** Scroll to a button and draw around it, so the person sees which one is meant. */
  function point(i, label) {
    clearRing();
    const el = find(i, label);
    if (!el) return false;
    el.scrollIntoView({ block: "center", behavior: "instant" });
    const box = el.getBoundingClientRect();
    ring = document.createElement("div");
    ring.setAttribute("data-tk-ignore", "1");
    ring.setAttribute("aria-hidden", "true");
    ring.style.cssText =
      `all:initial;position:absolute;pointer-events:none;z-index:2147483646;border-radius:14px;` +
      `left:${box.left + scrollX - 8}px;top:${box.top + scrollY - 8}px;width:${box.width + 16}px;height:${box.height + 16}px;` +
      `box-sizing:border-box;border:4px solid #ffd54a;box-shadow:0 0 0 3px #08090a,0 0 0 9999px rgba(8,9,10,.38)`;
    document.documentElement.appendChild(ring);
    return true;
  }

  function click(i, label) {
    const el = find(i, label);
    clearRing();
    if (!el) return false;
    // Stay in this tab, which is the one the person is watching.
    if (el.target === "_blank") el.target = "_self";
    el.click();
    return true;
  }

  globalThis.TrapKillerPage = { read, point, click, clearRing };
})();
