// Small helpers shared by the popup and the side panel.

export const $ = (id) => document.getElementById(id);

/** Ask the service worker. Always resolves, to { ok, data } or { ok: false, error }. */
export function send(message) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(message, (response) => {
      const failed = chrome.runtime.lastError;
      resolve(
        failed || !response
          ? { ok: false, error: { message: (failed && failed.message) || "No answer from TrapKiller.", status: 0 } }
          : response
      );
    });
  });
}

export const isWebUrl = (url) => /^https?:\/\//i.test(String(url || ""));

export function domainOf(url) {
  try {
    return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return "";
  }
}

/** Query strings and fragments often carry session tokens, so they are never saved. */
export function accountUrlFrom(raw) {
  try {
    const url = new URL(raw);
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return raw;
  }
}

/** Build an element. Text goes in as text, never as HTML: it comes from web pages. */
export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((child) => child !== null && child !== undefined));
  return node;
}

export const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;
