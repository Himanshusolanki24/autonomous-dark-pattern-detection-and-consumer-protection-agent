// =============================================================================
// background/service-worker.js
// Central message router. Owns the JWT (chrome.storage.local), talks to the
// TrapKiller API, runs the on-device agent, and keeps the toolbar badge in sync.
// =============================================================================

import * as agent from "../lib/agent.js";
import * as api from "../lib/api.js";
import { checkTab, dropBroadAccess, syncSites } from "../lib/sites.js";

const BADGE_COLOR = "#ff4f6e";

/**
 * Keep the JWT out of content scripts. `chrome.storage.local` is shared with
 * every content script by default; TRUSTED_CONTEXTS limits it to extension
 * pages and the service worker.
 */
async function hardenStorage() {
  try {
    if (chrome.storage.local.setAccessLevel) {
      await chrome.storage.local.setAccessLevel({ accessLevel: "TRUSTED_CONTEXTS" });
    }
  } catch {
    // Older Chromium builds do not expose setAccessLevel.
  }
}

void hardenStorage();

function ok(data) {
  return { ok: true, data };
}

function fail(err) {
  return {
    ok: false,
    error: {
      message: (err && err.message) || "Something went wrong.",
      status: (err && err.status) || 0,
      code: (err && err.code) || "ERROR",
    },
  };
}

async function activeTab(tabId) {
  const tab = tabId
    ? await chrome.tabs.get(tabId).catch(() => null)
    : (await chrome.tabs.query({ active: true, lastFocusedWindow: true }))[0];
  if (!tab) return null;
  return { id: tab.id, url: tab.url || "", title: tab.title || "" };
}

/** The page's own scripts are strangers: all they may do is report a count and open the panel. */
const FROM_PAGE = new Set(["TK_DETECTIONS", "TK_OPEN_SIDE_PANEL"]);
const isOwnPage = (sender) => Boolean(sender.url && sender.url.startsWith(chrome.runtime.getURL("")));

async function openSidePanel(tabId, mode) {
  try {
    // First, with nothing awaited before it: the browser only allows this right after a click.
    await chrome.sidePanel.open({ tabId });
    await chrome.storage.session.set({ panelMode: mode || null });
  } catch {
    const url = chrome.runtime.getURL(`sidepanel/sidepanel.html?tab=${tabId}&mode=${encodeURIComponent(mode || "")}`);
    await chrome.tabs.create({ url });
  }
}

/** Words of the person's own that must never be in a button name we send. */
async function privateTerms() {
  const { user } = await api.getStore();
  const name = (user && user.name) || "";
  return [name, ...name.split(/\s+/), user && user.email].filter((term) => term && term.length > 2);
}

/** Runs after the page confirmed the cancellation. */
async function onCancelled(run) {
  if (run.accountId) await api.markCancelled(run.accountId).catch(() => {});
}

function setBadge(tabId, count) {
  if (!tabId) return;
  if (count > 0) {
    chrome.action.setBadgeText({ tabId, text: String(Math.min(count, 99)) });
    chrome.action.setBadgeBackgroundColor({ tabId, color: BADGE_COLOR });
    chrome.action.setTitle({
      tabId,
      title: `TrapKiller: ${count} dark pattern${count === 1 ? "" : "s"} on this page`,
    });
  } else {
    chrome.action.setBadgeText({ tabId, text: "" });
    chrome.action.setTitle({ tabId, title: "TrapKiller" });
  }
}

async function handle(message, sender) {
  switch (message && message.type) {
    case "TK_GET_STATE": {
      const store = await api.getStore();
      const session = await api.getSession();
      const tab = await activeTab(message.tabId);
      return ok({
        appUrl: store.appUrl,
        connected: Boolean(session),
        user: session ? store.user : null,
        expiresAt: session ? store.expiresAt : null,
        tab,
        run: await agent.getRun(),
      });
    }

    case "TK_CHECK_TAB":
      await checkTab(message.tabId);
      return ok({ checked: true });

    case "TK_CONNECT_CODE": {
      const session = await api.connectWithCode(message.code, message.appUrl);
      return ok({ user: session.user, expiresAt: session.expiresAt });
    }

    case "TK_CONNECT_PASSWORD": {
      const session = await api.signInWithPassword(message.email, message.password, message.appUrl);
      return ok({ user: session.user, expiresAt: session.expiresAt });
    }

    case "TK_DISCONNECT":
      await api.clearSession();
      return ok({ connected: false });

    case "TK_SET_APP_URL":
      await api.setAppUrl(message.appUrl);
      return ok({ appUrl: (await api.getStore()).appUrl });

    case "TK_LIST_SUBSCRIPTIONS":
      return ok({ subscriptions: await api.listSubscriptions() });

    case "TK_ADD_SUBSCRIPTION":
      return ok({ subscription: await api.addSubscription(message.input) });

    case "TK_REMOVE_SUBSCRIPTION":
      await api.removeSubscription(message.id);
      return ok({ removed: true });

    case "TK_RUN_START":
      return ok(await agent.startRun(message, onCancelled));

    case "TK_RUN_APPROVE":
      await agent.approve(onCancelled);
      return ok({});

    case "TK_RUN_CONTINUE":
      await agent.resume(message, onCancelled);
      return ok({});

    case "TK_RUN_STOP":
      await agent.stopRun(message.message);
      return ok({});

    case "TK_RUN_NAMES":
      return ok({ names: await agent.namesToSend(await privateTerms()) });

    case "TK_RUN_ASK":
      await agent.askForHelp(await privateTerms(), api.suggestButton);
      return ok({});

    case "TK_RUN_CLEAR":
      if (!agent.isActive(await agent.getRun())) await chrome.storage.session.remove("run");
      return ok({});

    case "TK_OPEN_SIDE_PANEL":
      await openSidePanel((sender.tab && sender.tab.id) || message.tabId, message.mode);
      return ok({});

    case "TK_DETECTIONS": {
      const tabId = (sender && sender.tab && sender.tab.id) || message.tabId;
      setBadge(tabId, Number(message.count) || 0);
      // The page keeps its own card out of the way while the agent is working there.
      const run = await agent.getRun();
      return ok({ running: agent.isActive(run) && run.tabId === tabId });
    }

    default:
      return fail(new Error(`Unknown message: ${message && message.type}`));
  }
}

// Runs every time this worker starts, including after the browser put it to sleep mid-run.
const ready = agent.recover().catch(() => {});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!isOwnPage(sender) && !FROM_PAGE.has(message && message.type)) {
    sendResponse(fail(new Error("Not allowed from a web page.")));
    return false;
  }
  // Opening the panel cannot wait: the browser needs the click to be fresh.
  const answer = message.type === "TK_OPEN_SIDE_PANEL" ? handle(message, sender) : ready.then(() => handle(message, sender));
  answer
    .then(sendResponse)
    .catch((err) => sendResponse(fail(err)));
  return true;
});

chrome.runtime.onInstalled.addListener(async () => {
  await hardenStorage();
  await dropBroadAccess().catch(() => {});
  await syncSites().catch(() => {});
  await chrome.storage.local.remove("activeSessionId");
  const store = await api.getStore();
  if (!store.appUrl) {
    await chrome.storage.local.set({ appUrl: api.DEFAULT_APP_URL });
  }
  try {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false });
  } catch {
    // Older Chromium builds do not expose setPanelBehavior.
  }
});

chrome.runtime.onStartup.addListener(() => {
  void hardenStorage();
  void syncSites().catch(() => {});
});

chrome.tabs.onRemoved.addListener(async (tabId) => {
  const run = await agent.getRun();
  if (run && run.tabId === tabId) await agent.stopRun("The tab was closed, so the run stopped.");
});

// Allowing or removing a site, here or in the browser's own settings.
chrome.permissions.onAdded.addListener(() => void syncSites().catch(() => {}));
chrome.permissions.onRemoved.addListener(() => void syncSites().catch(() => {}));

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === "loading") setBadge(tabId, 0);
});
