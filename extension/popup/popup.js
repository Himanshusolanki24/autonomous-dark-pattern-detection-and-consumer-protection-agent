// =============================================================================
// popup/popup.js
// Connection, current-page summary and quick actions. All network calls go
// through the service worker so the JWT never lives in a page context.
// =============================================================================

const $ = (id) => document.getElementById(id);

const els = {
  statusPill: $("status-pill"),
  disconnected: $("disconnected"),
  connected: $("connected"),
  codeForm: $("code-form"),
  code: $("code"),
  codeError: $("code-error"),
  connectBtn: $("connect-btn"),
  passwordForm: $("password-form"),
  email: $("email"),
  password: $("password"),
  passwordError: $("password-error"),
  passwordBtn: $("password-btn"),
  urlForm: $("url-form"),
  appUrl: $("app-url"),
  openConnections: $("open-connections"),
  avatar: $("avatar"),
  userName: $("user-name"),
  userEmail: $("user-email"),
  disconnect: $("disconnect"),
  tabTitle: $("tab-title"),
  tabHost: $("tab-host"),
  tabFindings: $("tab-findings"),
  openPanel: $("open-panel"),
  addPage: $("add-page"),
  subs: $("subs"),
  manageAccounts: $("manage-accounts"),
  openApp: $("open-app"),
  expiry: $("expiry"),
  toast: $("toast"),
};

let state = null;
let subscriptions = [];
let toastTimer = 0;

function send(message) {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(message, (response) => {
      if (chrome.runtime.lastError) {
        resolve({ ok: false, error: { message: chrome.runtime.lastError.message, status: 0 } });
      } else {
        resolve(response || { ok: false, error: { message: "No response from TrapKiller.", status: 0 } });
      }
    });
  });
}

function showToast(text, tone = "info") {
  els.toast.textContent = text;
  els.toast.dataset.tone = tone;
  els.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    els.toast.hidden = true;
  }, 3200);
}

function showError(el, message) {
  if (!message) {
    el.hidden = true;
    el.textContent = "";
    return;
  }
  el.textContent = message;
  el.hidden = false;
}

function setBusy(button, busy, label) {
  button.disabled = busy;
  if (label) button.textContent = busy ? "Working…" : label;
}

function domainOf(rawUrl) {
  try {
    return new URL(rawUrl).hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return String(rawUrl || "").toLowerCase();
  }
}

function isWebUrl(rawUrl) {
  return /^https?:\/\//i.test(String(rawUrl || ""));
}

/** Never persist query strings or fragments: they often carry session tokens. */
function accountUrlFrom(rawUrl) {
  try {
    const url = new URL(rawUrl);
    url.search = "";
    url.hash = "";
    return url.toString();
  } catch {
    return rawUrl;
  }
}

function serviceNameFrom(url, title) {
  const cleanTitle = String(title || "")
    .split(/[|\u2013\u2014-]/)[0]
    .replace(/\s+/g, " ")
    .trim();
  if (cleanTitle.length >= 2 && cleanTitle.length <= 60) return cleanTitle;
  const domain = domainOf(url);
  return domain ? domain.charAt(0).toUpperCase() + domain.slice(1) : "Subscription";
}

function splitCode(code) {
  const raw = String(code || "").replace(/[^a-z0-9]/gi, "").toUpperCase();
  return raw.length > 4 ? `${raw.slice(0, 4)}-${raw.slice(4, 8)}` : raw;
}

function formatExpiry(iso) {
  if (!iso) return "";
  const ms = new Date(iso).getTime() - Date.now();
  if (!Number.isFinite(ms) || ms <= 0) return "session expired";
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  if (days > 0) return `connected for ${days} more day${days === 1 ? "" : "s"}`;
  return `connected for ${Math.max(1, hours)} more hour${hours === 1 ? "" : "s"}`;
}

async function openAppUrl(path = "/") {
  const appUrl = (state && state.appUrl) || "http://localhost:3000";
  await chrome.tabs.create({ url: `${appUrl.replace(/\/$/, "")}${path}` });
  window.close();
}

function renderAccount() {
  const user = state && state.user;
  const email = (user && user.email) || "";
  const name = (user && user.name) || email || "TrapKiller user";
  els.userName.textContent = name;
  els.userEmail.textContent = email;
  els.avatar.textContent = (name || "T").trim().charAt(0).toUpperCase();
  els.expiry.textContent = formatExpiry(state && state.expiresAt);
}

function renderTab() {
  const tab = state && state.tab;
  if (!tab || !tab.url || !isWebUrl(tab.url)) {
    els.tabTitle.textContent = "No active web page";
    els.tabHost.textContent = "";
    els.tabFindings.textContent = "Open an account or billing page to add it.";
    els.addPage.disabled = true;
    els.addPage.textContent = "Add this page";
    return;
  }
  els.tabTitle.textContent = tab.title || domainOf(tab.url);
  els.tabHost.textContent = domainOf(tab.url);
  const known = subscriptions.find((s) => s.domain === domainOf(tab.url));
  els.tabFindings.textContent = known
    ? `Linked account: ${known.serviceName}${known.status === "cancelled" ? " (cancelled)" : ""}`
    : "Not in your subscription accounts yet.";
  els.addPage.disabled = Boolean(known);
  els.addPage.textContent = known ? "Already added" : "Add this page";
}

function renderSubscriptions() {
  els.subs.textContent = "";
  if (!subscriptions.length) {
    const li = document.createElement("li");
    li.className = "sub-empty";
    li.textContent = "No accounts yet. Add one from the page you pay on.";
    els.subs.appendChild(li);
    return;
  }

  for (const account of subscriptions.slice(0, 6)) {
    const li = document.createElement("li");
    li.className = "sub";

    const dot = document.createElement("span");
    dot.className = `dot ${account.status}`;
    dot.setAttribute("aria-hidden", "true");

    const copy = document.createElement("div");
    copy.className = "sub-copy";
    const name = document.createElement("p");
    name.className = "sub-name";
    name.textContent = account.serviceName;
    const meta = document.createElement("p");
    meta.className = "sub-meta";
    meta.textContent = account.planName || account.accountEmail || account.domain;
    copy.append(name, meta);

    li.append(dot, copy);
    els.subs.appendChild(li);
  }
}

function render() {
  const connected = Boolean(state && state.connected);
  els.statusPill.textContent = connected ? "Connected" : "Not connected";
  els.statusPill.dataset.state = connected ? "on" : "off";
  els.disconnected.hidden = connected;
  els.connected.hidden = !connected;

  if (connected) {
    renderAccount();
    renderTab();
    renderSubscriptions();
  } else if (state) {
    els.appUrl.value = state.appUrl || "http://localhost:3000";
  }
}

async function refresh() {
  const res = await send({ type: "TK_GET_STATE" });
  if (!res.ok) {
    showToast(res.error.message || "Could not read the extension state.", "error");
    return;
  }
  state = res.data;
  render();

  if (state.connected) {
    const subs = await send({ type: "TK_LIST_SUBSCRIPTIONS" });
    if (subs.ok) {
      subscriptions = subs.data.subscriptions || [];
      renderTab();
      renderSubscriptions();
    }
  }
}

function inputForPage() {
  const tab = state && state.tab;
  if (!tab || !tab.url || !isWebUrl(tab.url)) return null;
  return {
    serviceName: serviceNameFrom(tab.url, tab.title),
    accountUrl: accountUrlFrom(tab.url),
    accountEmail: (state.user && state.user.email) || undefined,
    source: "extension",
  };
}

els.code.addEventListener("input", () => {
  const caret = els.code.selectionStart;
  els.code.value = splitCode(els.code.value);
  if (caret !== null) els.code.setSelectionRange(els.code.value.length, els.code.value.length);
  showError(els.codeError, "");
});

els.codeForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showError(els.codeError, "");
  const code = els.code.value.trim();
  if (code.replace(/[^a-z0-9]/gi, "").length !== 8) {
    showError(els.codeError, "The code is 8 characters, like ABCD-EFGH.");
    return;
  }
  setBusy(els.connectBtn, true, "Connect");
  const res = await send({ type: "TK_CONNECT_CODE", code, appUrl: state.appUrl });
  setBusy(els.connectBtn, false, "Connect");
  if (!res.ok) {
    showError(els.codeError, res.error.message || "Could not connect.");
    return;
  }
  showToast("Connected. The extension can now see your accounts.", "ok");
  await refresh();
});

els.passwordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  showError(els.passwordError, "");
  setBusy(els.passwordBtn, true, "Sign in");
  const res = await send({
    type: "TK_CONNECT_PASSWORD",
    email: els.email.value,
    password: els.password.value,
    appUrl: state.appUrl,
  });
  setBusy(els.passwordBtn, false, "Sign in");
  els.password.value = "";
  if (!res.ok) {
    showError(els.passwordError, res.error.message || "Could not sign in.");
    return;
  }
  showToast("Signed in.", "ok");
  await refresh();
});

els.urlForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const res = await send({ type: "TK_SET_APP_URL", appUrl: els.appUrl.value });
  if (!res.ok) {
    showToast(res.error.message || "That URL is not valid.", "error");
    return;
  }
  showToast("App address saved.", "ok");
  await refresh();
});

els.disconnect.addEventListener("click", async () => {
  if (!window.confirm("Disconnect the extension from this account?")) return;
  await send({ type: "TK_DISCONNECT" });
  subscriptions = [];
  showToast("Disconnected.", "ok");
  await refresh();
});

els.openPanel.addEventListener("click", async () => {
  // Chrome only allows sidePanel.open() from a user gesture. Calling it through
  // the service worker loses that gesture, so open it directly from the popup.
  try {
    const tab = state && state.tab;
    await chrome.storage.session.set({
      sidePanelMode: "default",
      sidePanelTabId: (tab && tab.id) || null,
    });
    if (tab && tab.id) await chrome.sidePanel.open({ tabId: tab.id });
    else await chrome.sidePanel.open({ windowId: chrome.windows.WINDOW_ID_CURRENT });
    window.close();
  } catch {
    // Chromium builds without the sidePanel API still get a working console.
    try {
      await chrome.tabs.create({
        url: chrome.runtime.getURL("sidepanel/sidepanel.html?mode=default"),
      });
      window.close();
    } catch (err) {
      showToast((err && err.message) || "Could not open the run console.", "error");
    }
  }
});

els.addPage.addEventListener("click", async () => {
  const input = inputForPage();
  if (!input) {
    showToast("Open the account page you want to add first.", "error");
    return;
  }
  setBusy(els.addPage, true, "Add this page");
  const res = await send({ type: "TK_ADD_SUBSCRIPTION", input });
  setBusy(els.addPage, false, "Add this page");
  if (!res.ok) {
    showToast(res.error.message || "Could not add this page.", "error");
    return;
  }
  showToast(`${res.data.subscription.serviceName} added.`, "ok");
  await refresh();
});

els.openConnections.addEventListener("click", (event) => {
  event.preventDefault();
  void openAppUrl("/connections");
});

els.manageAccounts.addEventListener("click", (event) => {
  event.preventDefault();
  void openAppUrl("/connections");
});

els.openApp.addEventListener("click", (event) => {
  event.preventDefault();
  void openAppUrl("/dashboard");
});

void refresh();
