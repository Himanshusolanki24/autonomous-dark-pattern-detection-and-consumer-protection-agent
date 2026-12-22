// =============================================================================
// server/browser/private-screenshot.ts
// Screenshots with personal details covered. Boxes are laid over the matching
// text and over filled-in form fields, the picture is taken, and the boxes are
// removed. If covering fails, no picture is taken.
//
// Not covered: details drawn inside images or canvases, and the kinds of detail
// server/security/redact.ts says it cannot recognise.
// =============================================================================

import type { Frame, Page, PageScreenshotOptions } from "playwright";
import { PRIVATE_PATTERNS, privateTermsFor, type PrivatePattern } from "@/server/security/redact";
import { assertNavigationAllowed } from "./navigation-guard";

const MARK = "data-tk-private-mask";

/** Runs in the page. Everything it needs comes in through the argument. */
function coverInPage(arg: { patterns: PrivatePattern[]; terms: string[]; mark: string }): number {
  const nodes: Text[] = [];
  const starts: number[] = [];
  let text = "";
  let lastBlock: Element | null = null;
  const boxes: DOMRect[] = [];
  const queue: (Document | ShadowRoot)[] = [document];

  while (queue.length) {
    const root = queue.shift()!;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (node instanceof Element) {
        if (node.shadowRoot) queue.push(node.shadowRoot);
        const field = node as HTMLInputElement;
        const isField =
          (node.tagName === "INPUT" &&
            !/^(?:button|submit|reset|image|checkbox|radio|range|color|hidden)$/.test(field.type)) ||
          node.tagName === "TEXTAREA";
        if (isField && field.value) boxes.push(node.getBoundingClientRect());
        continue;
      }
      const parent = node.parentElement;
      if (!parent || /^(?:SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(parent.tagName)) continue;
      // Inline neighbours are read as one run, so "•••• <b>4291</b>" is one match.
      let block: Element = parent;
      while (block.parentElement && getComputedStyle(block).display.startsWith("inline")) block = block.parentElement;
      if (block !== lastBlock) text += "\n";
      lastBlock = block;
      nodes.push(node as Text);
      starts.push(text.length);
      text += (node.nodeValue ?? "").replace(/\s/g, " ");
    }
  }

  const locate = (at: number): [Text, number] => {
    let lo = 0;
    let hi = nodes.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (starts[mid] <= at) lo = mid;
      else hi = mid - 1;
    }
    return [nodes[lo], Math.min(at - starts[lo], nodes[lo].length)];
  };
  const cover = (from: number, to: number) => {
    const range = document.createRange();
    const [a, ao] = locate(from);
    const [b, bo] = locate(to - 1);
    range.setStart(a, ao);
    range.setEnd(b, Math.min(bo + 1, b.length));
    boxes.push(...Array.from(range.getClientRects()));
  };

  for (const term of arg.terms) {
    const low = text.toLowerCase();
    const find = term.toLowerCase();
    for (let i = low.indexOf(find); i >= 0; i = low.indexOf(find, i + find.length)) cover(i, i + find.length);
  }
  for (const p of arg.patterns) {
    for (const m of text.matchAll(new RegExp(p.source, p.flags))) {
      if (p.luhn) {
        const digits = m[0].replace(/\D/g, "");
        let sum = 0;
        for (let i = 0; i < digits.length; i++) {
          let n = Number(digits[digits.length - 1 - i]);
          if (i % 2 === 1) n = n > 4 ? n * 2 - 9 : n * 2;
          sum += n;
        }
        if (sum % 10 !== 0) continue;
      }
      cover(m.index, m.index + m[0].length);
    }
  }

  const layer = document.createElement("div");
  layer.setAttribute(arg.mark, "");
  layer.style.cssText =
    "all:initial;position:fixed;inset:0;margin:0;padding:0;border:0;width:100vw;height:100vh;" +
    "max-width:none;max-height:none;background:transparent;overflow:visible;pointer-events:none;z-index:2147483647;display:block";
  for (const r of boxes) {
    if (r.width < 1 || r.height < 1) continue;
    const box = document.createElement("div");
    box.style.cssText = `all:initial;position:fixed;display:block;background:#1a1b1e;border-radius:3px;left:${r.left - 2}px;top:${r.top - 1}px;width:${r.width + 4}px;height:${r.height + 2}px`;
    layer.appendChild(box);
  }
  document.documentElement.appendChild(layer);
  // The browser's top layer keeps the boxes above any open dialog.
  try {
    layer.setAttribute("popover", "manual");
    layer.showPopover();
  } catch {
    // Older engines: the z-index is enough unless a modal dialog is open.
  }
  return layer.childElementCount;
}

function uncoverInPage(mark: string): void {
  document.querySelectorAll(`[${mark}]`).forEach((el) => el.remove());
}

export async function privateScreenshot(page: Page, options: PageScreenshotOptions): Promise<Buffer> {
  assertNavigationAllowed(page);
  const arg = { patterns: [...PRIVATE_PATTERNS], terms: privateTermsFor(page), mark: MARK };
  const covered: Frame[] = [];
  try {
    for (const frame of page.frames()) {
      try {
        await frame.evaluate(coverInPage, arg);
        covered.push(frame);
      } catch (err) {
        // A frame that went away is not in the picture. Any other failure means
        // something might be left uncovered, so there is no picture at all.
        if (!frame.isDetached()) throw err;
      }
    }
    return await page.screenshot(options);
  } finally {
    for (const frame of covered) await frame.evaluate(uncoverInPage, MARK).catch(() => {});
  }
}
