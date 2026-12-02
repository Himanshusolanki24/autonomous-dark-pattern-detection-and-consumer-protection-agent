// =============================================================================
// background/service-worker.js
// Central message router. Owns the JWT (chrome.storage.local), talks to the
// TrapKiller API, opens the side panel, and keeps the toolbar badge in sync.
// =============================================================================

import * as api from "../lib/api.js";

const BADGE_COLOR = "#f59e0b";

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

async function activeTab() {
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab) return null;
  return { id: tab.id, url: tab.url || "", title: tab.title || "" };
}

async function openSidePanel(tabId, mode) {
  await chrome.storage.session.set({ sidePanelMode: mode || "default", sidePanelTabId: tabId || null });
  try {
    if (tabId) {
      await chrome.sidePanel.open({ tabId });
    } else {
      const tab = await activeTab();
      if (!tab || !tab.id) throw new Error("No active tab to attach the panel to.");
      await chrome.sidePanel.open({ tabId: tab.id });
    }
    return "panel";
  } catch {
    // Chrome requires a user gesture for sidePanel.open(). A message from a
    // content script loses that gesture, so open the run console as a tab
    // instead of failing silently. Approval still works there.
    const url = chrome.runtime.getURL(
      `sidepanel/sidepanel.html?mode=${encodeURIComponent(mode || "default")}`
    );
    await chrome.tabs.create({ url });
    return "tab";
  }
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
      const tab = await activeTab();
      return ok({
        appUrl: store.appUrl,
        connected: Boolean(session),
        user: session ? store.user : null,
        expiresAt: session ? store.expiresAt : null,
        activeSessionId: store.activeSessionId,
        tab,
      });
    }

    case "TK_GET_TAB":
      return ok(await activeTab());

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

    case "TK_START_CANCEL":
    case "TK_START_RUN": {
      const tab = sender && sender.tab ? sender.tab : await activeTab();
      const targetUrl = message.targetUrl || (tab && tab.url);
      if (!targetUrl) throw new Error("Open the subscription page first.");
      const goal =
        message.goal === "detect_dark_patterns" ? "detect_dark_patterns" : "cancel_subscription";
      const result = await api.startRun({
        goal,
        targetUrl,
        subscriptionId: goal === "cancel_subscription" ? message.subscriptionId : undefined,
      });
      await chrome.storage.local.set({ activeSessionId: result.sessionId });
      // Only content-script starts need the console opened for them. The side
      // panel is already visible when it starts a run.
      if (sender && sender.tab) {
        const tabId = sender.tab.id || message.tabId;
        await openSidePanel(tabId, "run").catch(() => {});
      }
      return ok(result);
    }

    case "TK_OPEN_SIDE_PANEL": {
      const tabId = (sender && sender.tab && sender.tab.id) || message.tabId;
      const opened = await openSidePanel(tabId, message.mode);
      return ok({ opened: true, mode: opened });
    }

    case "TK_FETCH_SESSION":
      return ok(await api.fetchSession(message.sessionId));

    case "TK_FETCH_EVENTS":
      return ok({ events: await api.fetchEvents(message.sessionId) });

    case "TK_APPROVE":
      return ok(await api.approveSession(message.sessionId));

    case "TK_REJECT":
      return ok(await api.rejectSession(message.sessionId));

    case "TK_STOP":
      return ok(await api.stopSession(message.sessionId));

    case "TK_DETECTIONS": {
      const tabId = (sender && sender.tab && sender.tab.id) || message.tabId;
      setBadge(tabId, Number(message.count) || 0);
      return ok({ count: message.count || 0 });
    }

    case "TK_SET_ACTIVE_SESSION":
      await chrome.storage.local.set({ activeSessionId: message.sessionId || null });
      return ok({ activeSessionId: message.sessionId || null });

    case "TK_CLEAR_ACTIVE_SESSION":
      await chrome.storage.local.remove(["activeSessionId"]);
      return ok({ cleared: true });

    default:
      return fail(new Error(`Unknown message: ${message && message.type}`));
  }
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  handle(message, sender)
    .then(sendResponse)
    .catch((err) => sendResponse(fail(err)));
  return true;
});

chrome.runtime.onInstalled.addListener(async () => {
  await hardenStorage();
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
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (changeInfo.status === "loading") setBadge(tabId, 0);
});
