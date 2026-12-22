// =============================================================================
// lib/sites.js
// Which websites TrapKiller may read. None on install: the person either checks
// one page once (activeTab), or allows a site, which registers the content
// scripts for that site only.
// =============================================================================

const SCRIPT_ID = "trapkiller-allowed-sites";
const FILES = ["content/detector.js", "content/highlighter.js"];
const STYLES = ["content/content.css"];

/** Patterns that would cover every site. Version 1.0 required these. */
const EVERYWHERE = ["http://*/*", "https://*/*", "*://*/*", "<all_urls>"];

/** The permission pattern for one site, or null when the page is not a website. */
export function originOf(rawUrl) {
  try {
    const url = new URL(rawUrl);
    // Match patterns carry no port, so one covers every port on the host.
    return /^https?:$/.test(url.protocol) ? `${url.protocol}//${url.hostname}/*` : null;
  } catch {
    return null;
  }
}

export async function allowedSites() {
  const { origins = [] } = await chrome.permissions.getAll();
  return origins.filter((origin) => !EVERYWHERE.includes(origin));
}

export async function isAllowed(rawUrl) {
  const origin = originOf(rawUrl);
  return origin ? chrome.permissions.contains({ origins: [origin] }) : false;
}

/** Make the registered content scripts match what is allowed right now. */
export async function syncSites() {
  const matches = await allowedSites();
  const registered = await chrome.scripting.getRegisteredContentScripts({ ids: [SCRIPT_ID] });
  if (!matches.length) {
    if (registered.length) await chrome.scripting.unregisterContentScripts({ ids: [SCRIPT_ID] });
    return;
  }
  const script = { id: SCRIPT_ID, matches, js: FILES, css: STYLES, runAt: "document_idle", allFrames: false };
  if (registered.length) await chrome.scripting.updateContentScripts([script]);
  else await chrome.scripting.registerContentScripts([script]);
}

/** Give back the all-sites access that version 1.0 was installed with. */
export async function dropBroadAccess() {
  const { origins = [] } = await chrome.permissions.getAll();
  const broad = origins.filter((origin) => EVERYWHERE.includes(origin));
  if (broad.length) await chrome.permissions.remove({ origins: broad });
}

/** Check one open page now. Needs activeTab (the popup was opened on it) or an allowed site. */
export async function checkTab(tabId) {
  try {
    await chrome.scripting.insertCSS({ target: { tabId }, files: STYLES });
    await chrome.scripting.executeScript({ target: { tabId }, files: FILES });
  } catch (error) {
    throw new Error(whyUnreadable(error));
  }
}

/** The browser's reason for refusing, in words that say what to do next. */
export function whyUnreadable(error) {
  const reason = String((error && error.message) || error);
  if (/error page/i.test(reason)) {
    return "This page did not load. Refresh it until you can see the website, then try again.";
  }
  if (/gallery|cannot be scripted|chrome:|edge:|chrome-extension:/i.test(reason)) {
    return "The browser protects this page, so extensions cannot read it. Try it on a normal website.";
  }
  if (/permission|cannot access/i.test(reason)) {
    return "TrapKiller lost its access to this page. Close this window and click the TrapKiller icon again.";
  }
  return `This page could not be read: ${reason}`;
}
