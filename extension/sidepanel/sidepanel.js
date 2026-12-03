// =============================================================================
// sidepanel/sidepanel.js
// Run console + account manager. Polls the same APIs the web app uses; the JWT
// stays in the service worker's storage and is attached there.
// =============================================================================

const $ = (id) => document.getElementById(id);

const els = {
  pageHost: $("page-host"),
  refresh: $("refresh"),
  banner: $("banner"),
  tabs: Array.from(document.querySelectorAll("[data-tab]")),
  panels: {
    run: $("tab-run"),
    accounts: $("tab-accounts"),
    settings: $("tab-settings"),
  },
  noRun: $("no-run"),
  run: $("run"),
  runGoal: $("run-goal"),
  runService: $("run-service"),
  runUrl: $("run-url"),
  runStatus: $("run-status"),
  progressBar: $("progress-bar"),
  runStage: $("run-stage"),
  approval: $("approval"),
  approvalCopy: $("approval-copy"),
  approve: $("approve"),
  reject: $("reject"),
  openWeb: $("open-web"),
  stop: $("stop"),
  events: $("events"),
  detections: $("detections"),
  startHere: $("start-here"),
  inspectHere: $("inspect-here"),
  accounts: $("accounts"),
  addToggle: $("add-toggle"),
  addForm: $("add-form"),
  addCancel: $("add-cancel"),
  addSave: $("add-save"),
  fService: $("f-service"),
  fUrl: $("f-url"),
  fEmail: $("f-email"),
  fPlan: $("f-plan"),
  fPrice: $("f-price"),
  fCurrency: $("f-currency"),
  accountBox: $("account-box"),
  settingsAvatar: $("settings-avatar"),
  settingsName: $("settings-name"),
  settingsEmail: $("settings-email"),
  settingsExpiry: $("settings-expiry"),
  connectForm: $("connect-form"),
  sCode: $("s-code"),
  sConnect: $("s-connect"),
  disconnect: $("disconnect"),
  urlForm: $("url-form"),
  sUrl: $("s-url"),
  toast: $("toast"),
};

const STAGES = [
  "perception",
  "planning",
  "navigation",
  "action",
  "verification",
  "approval",
  "completed",
];

let state = null;
let accounts = [];
let session = null;
let events = [];
let pollTimer = 0;
let toastTimer = 0;
let busy = false;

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

function showBanner(text) {
  els.banner.textContent = text || "";
  els.banner.hidden = !text;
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
  if (!Number.isFinite(ms) || ms <= 0) return "Session expired — reconnect.";
  const days = Math.floor(ms / 86_400_000);
  const hours = Math.floor((ms % 86_400_000) / 3_600_000);
  if (days > 0) return `Token valid for ${days} more day${days === 1 ? "" : "s"}.`;
  return `Token valid for ${Math.max(1, hours)} more hour${hours === 1 ? "" : "s"}.`;
}

function switchTab(name) {
  for (const tab of els.tabs) {
    tab.setAttribute("aria-selected", String(tab.dataset.tab === name));
  }
  for (const [key, panel] of Object.entries(els.panels)) {
    panel.hidden = key !== name;
  }
}

function setBusy(button, isBusy, label) {
  button.disabled = isBusy;
  if (label) button.textContent = isBusy ? "Working…" : label;
}

function appUrl() {
  return (state && state.appUrl) || "http://localhost:3000";
}

function openWeb(path) {
  return chrome.tabs.create({ url: `${appUrl().replace(/\/$/, "")}${path}` });
}

function renderConnection() {
  const connected = Boolean(state && state.connected);
  const user = state && state.user;
  els.accountBox.hidden = !connected;
  els.connectForm.hidden = connected;
  els.disconnect.hidden = !connected;

  if (connected) {
    const name = (user && user.name) || (user && user.email) || "TrapKiller user";
    els.settingsName.textContent = name;
    els.settingsEmail.textContent = (user && user.email) || "";
    els.settingsExpiry.textContent = formatExpiry(state.expiresAt);
    els.settingsAvatar.textContent = name.trim().charAt(0).toUpperCase();
  } else {
    els.sUrl.value = appUrl();
  }
}

function renderTabContext() {
  const tab = state && state.tab;
  const usable = Boolean(tab && tab.url && isWebUrl(tab.url));
  els.pageHost.textContent = usable ? domainOf(tab.url) : "No active web page";
  const known = usable ? accounts.find((a) => a.domain === domainOf(tab.url)) : null;
  els.startHere.disabled = !usable || !(state && state.connected);
  els.inspectHere.disabled = !usable || !(state && state.connected);
  els.startHere.textContent = known ? `Cancel ${known.serviceName}` : "Cancel on this page";
}

function renderAccounts() {
  els.accounts.textContent = "";
  if (!accounts.length) {
    const li = document.createElement("li");
    li.className = "empty-list";
    li.textContent = "No accounts yet. Add the services you pay for — the agent uses them for cancellation runs.";
    els.accounts.appendChild(li);
    return;
  }

  for (const account of accounts) {
    const li = document.createElement("li");
    li.className = "account";

    const top = document.createElement("div");
    top.className = "account-top";
    const name = document.createElement("p");
    name.className = "account-name";
    name.textContent = account.serviceName;
    const pill = document.createElement("span");
    pill.className = `pill ${account.status}`;
    pill.textContent = account.status;
    top.append(name, pill);

    const meta = document.createElement("p");
    meta.className = "account-meta";
    meta.textContent =
      [account.accountEmail, account.planName, account.price ? `${account.currency} ${account.price}` : null]
        .filter(Boolean)
        .join(" · ") || account.domain;

    const actions = document.createElement("div");
    actions.className = "account-actions";

    if (account.status !== "cancelled") {
      const run = document.createElement("button");
      run.type = "button";
      run.className = "primary small";
      run.textContent = "Cancel with agent";
      run.addEventListener("click", () => void startRun("cancel_subscription", account.accountUrl, account.id));
      actions.appendChild(run);
    }

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "secondary small";
    remove.textContent = "Remove";
    remove.addEventListener("click", () => void removeAccount(account));
    actions.appendChild(remove);

    li.append(top, meta, actions);
    els.accounts.appendChild(li);
  }
}

function statusTone(status) {
  if (status === "completed") return "ok";
  if (status === "failed" || status === "cancelled") return "bad";
  if (status === "approval_required" || status === "running") return "active";
  return "idle";
}

function renderEvents() {
  els.events.textContent = "";
  for (const event of events.slice(-14)) {
    const li = document.createElement("li");
    li.className = "event";
    li.dataset.tone = statusTone(event.status);

    const dot = document.createElement("span");
    dot.className = "event-dot";

    const body = document.createElement("div");
    body.className = "event-body";
    const message = document.createElement("p");
    message.className = "event-message";
    message.textContent = event.message;
    const meta = document.createElement("p");
    meta.className = "event-meta";
    const when = event.createdAt ? new Date(event.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "";
    meta.textContent = [event.agent, when].filter(Boolean).join(" · ");
    body.append(message, meta);

    li.append(dot, body);
    els.events.appendChild(li);
  }
}

function renderDetections() {
  els.detections.textContent = "";
  const detections = (session && session.detections) || [];
  if (!detections.length) {
    const li = document.createElement("li");
    li.className = "empty-list";
    li.textContent = "None recorded for this run yet.";
    els.detections.appendChild(li);
    return;
  }
  for (const detection of detections) {
    const li = document.createElement("li");
    li.className = "detection";
    const head = document.createElement("div");
    head.className = "detection-head";
    const type = document.createElement("p");
    type.className = "detection-type";
    type.textContent = String(detection.patternType || "").replace(/_/g, " ");
    const severity = document.createElement("span");
    severity.className = "severity";
    severity.dataset.severity = detection.severity || "low";
    severity.textContent = detection.severity || "low";
    head.append(type, severity);
    const text = document.createElement("p");
    text.className = "detection-text";
    text.textContent = detection.elementText || detection.explanation || "";
    li.append(head, text);
    els.detections.appendChild(li);
  }
}

function renderRun() {
  const active = Boolean(session);
  els.noRun.hidden = active;
  els.run.hidden = !active;
  if (!active) return;

  const goal = session.goal === "cancel_subscription" ? "Cancellation" : "Inspection";
  const needsApproval = session.status === "approval_required";
  const linked = accounts.find((account) => account.domain === domainOf(session.targetUrl));
  els.runGoal.textContent = goal;
  els.runService.textContent = linked?.serviceName || serviceNameFrom(session.targetUrl, "");
  els.runUrl.textContent = session.targetUrl || "";
  els.runStatus.textContent = String(session.status || "").replace(/_/g, " ");
  els.runStatus.dataset.status = session.status || "";

  // The persisted stage is "planning" while the run is parked at the gate;
  // the user is looking at an approval, so show that stage instead.
  const stage = needsApproval ? "approval" : session.currentStage || "";
  const idx = STAGES.indexOf(stage);
  const pct = session.status === "completed" ? 100 : idx >= 0 ? Math.round(((idx + 1) / STAGES.length) * 100) : 6;
  els.progressBar.style.width = `${pct}%`;
  els.runStage.textContent = stage ? `Stage: ${stage.replace(/_/g, " ")}` : "Working…";

  els.approval.hidden = !needsApproval;
  if (needsApproval) {
    const last = events[events.length - 1];
    els.approvalCopy.textContent =
      (last && last.message) ||
      "The agent reached the final cancellation click. Nothing happens until you approve.";
  }

  const finished = ["completed", "failed", "cancelled"].includes(session.status);
  els.stop.hidden = finished;
  els.approve.disabled = !needsApproval || busy;
  els.reject.disabled = !needsApproval || busy;
  els.openWeb.textContent = "Open in web app";

  renderEvents();
  renderDetections();
}

async function loadSession() {
  const id = state && state.activeSessionId;
  if (!id || !state.connected) {
    session = null;
    events = [];
    renderRun();
    return;
  }
  const [sessionRes, eventsRes] = await Promise.all([
    send({ type: "TK_FETCH_SESSION", sessionId: id }),
    send({ type: "TK_FETCH_EVENTS", sessionId: id }),
  ]);

  if (!sessionRes.ok) {
    if (sessionRes.error.status === 404) {
      await send({ type: "TK_CLEAR_ACTIVE_SESSION" });
      state.activeSessionId = null;
      session = null;
      events = [];
      renderRun();
      return;
    }
    if (sessionRes.error.status === 401) {
      state.connected = false;
      renderConnection();
    }
    showBanner(sessionRes.error.message);
    return;
  }

  showBanner("");
  session = sessionRes.data;
  if (eventsRes.ok) events = eventsRes.data.events || [];
  renderRun();

  if (["completed", "failed", "cancelled"].includes(session.status)) {
    // Keep the result on screen; stop polling until a new run starts.
    clearInterval(pollTimer);
    pollTimer = 0;
    if (session.status === "completed") showToast("Cancellation complete.", "ok");
  }
}

function startPolling() {
  clearInterval(pollTimer);
  pollTimer = window.setInterval(() => {
    if (state && state.connected) void loadSession();
  }, 2000);
}

async function refresh() {
  const res = await send({ type: "TK_GET_STATE" });
  if (!res.ok) {
    showBanner(res.error.message);
    return;
  }
  state = res.data;
  renderConnection();
  renderTabContext();

  if (state.connected) {
    const subs = await send({ type: "TK_LIST_SUBSCRIPTIONS" });
    if (subs.ok) accounts = subs.data.subscriptions || [];
    else if (subs.error.status === 401) state.connected = false;
    renderAccounts();
    renderTabContext();
    await loadSession();
    startPolling();
  } else {
    accounts = [];
    session = null;
    events = [];
    renderAccounts();
    renderRun();
  }
}

async function startRun(goal, targetUrl, subscriptionId) {
  if (busy) return;
  const target = targetUrl || (state.tab && state.tab.url);
  if (!isWebUrl(target)) {
    showToast("Open the account or billing page first.", "error");
    return;
  }
  busy = true;
  showBanner("");
  const button = goal === "cancel_subscription" ? els.startHere : els.inspectHere;
  setBusy(button, true);
  const res = await send({
    type: "TK_START_RUN",
    goal,
    targetUrl: target,
    subscriptionId,
  });
  busy = false;
  setBusy(button, false);
  if (!res.ok) {
    if (res.error.status === 401) {
      showToast("Connect the extension to your account first.", "error");
      switchTab("settings");
      return;
    }
    showBanner(res.error.message);
    return;
  }
  showToast(goal === "cancel_subscription" ? "Agent started. It will ask before the final click." : "Inspection started.", "ok");
  switchTab("run");
  await refresh();
}

async function removeAccount(account) {
  if (!window.confirm(`Remove ${account.serviceName} from your accounts?`)) return;
  const res = await send({ type: "TK_REMOVE_SUBSCRIPTION", id: account.id });
  if (!res.ok) {
    showToast(res.error.message, "error");
    return;
  }
  accounts = accounts.filter((a) => a.id !== account.id);
  renderAccounts();
  renderTabContext();
}

function openAddForm() {
  const tab = state && state.tab;
  const usable = Boolean(tab && tab.url && isWebUrl(tab.url));
  els.fService.value = usable ? serviceNameFrom(tab.url, tab.title) : "";
  els.fUrl.value = usable ? accountUrlFrom(tab.url) : "";
  els.fEmail.value = (state && state.user && state.user.email) || "";
  els.fPlan.value = "";
  els.fPrice.value = "";
  els.fCurrency.value = "INR";
  els.addForm.hidden = false;
  els.addToggle.hidden = true;
  els.fService.focus();
}

function closeAddForm() {
  els.addForm.hidden = true;
  els.addToggle.hidden = false;
}

async function submitAccount(event) {
  event.preventDefault();
  setBusy(els.addSave, true, "Save account");
  const res = await send({
    type: "TK_ADD_SUBSCRIPTION",
    input: {
      serviceName: els.fService.value.trim(),
      accountUrl: accountUrlFrom(els.fUrl.value.trim()),
      accountEmail: els.fEmail.value.trim() || undefined,
      planName: els.fPlan.value.trim() || undefined,
      price: els.fPrice.value.trim() || undefined,
      currency: els.fCurrency.value,
      source: "extension",
    },
  });
  setBusy(els.addSave, false, "Save account");
  if (!res.ok) {
    showToast(res.error.message, "error");
    return;
  }
  accounts = [res.data.subscription, ...accounts];
  closeAddForm();
  renderAccounts();
  renderTabContext();
  showToast(`${res.data.subscription.serviceName} added.`, "ok");
}

async function act(fn) {
  if (busy) return;
  busy = true;
  els.approve.disabled = true;
  els.reject.disabled = true;
  const res = await fn();
  busy = false;
  if (!res.ok) showBanner(res.error.message);
  else showBanner("");
  await loadSession();
}

els.tabs.forEach((tab) => {
  tab.addEventListener("click", () => switchTab(tab.dataset.tab));
});

els.refresh.addEventListener("click", () => void refresh());

els.startHere.addEventListener("click", () => {
  const tab = state && state.tab;
  const known = tab && tab.url ? accounts.find((a) => a.domain === domainOf(tab.url)) : null;
  void startRun("cancel_subscription", tab && tab.url, known && known.id);
});

els.inspectHere.addEventListener("click", () => void startRun("detect_dark_patterns"));

els.approve.addEventListener("click", () =>
  act(() => send({ type: "TK_APPROVE", sessionId: state.activeSessionId }))
);

els.reject.addEventListener("click", () =>
  act(() => send({ type: "TK_REJECT", sessionId: state.activeSessionId }))
);

els.stop.addEventListener("click", async () => {
  if (!window.confirm("Stop this agent run? The page will be left as it is.")) return;
  await act(() => send({ type: "TK_STOP", sessionId: state.activeSessionId }));
});

els.openWeb.addEventListener("click", () => {
  if (state && state.activeSessionId) void openWeb(`/agent?session=${state.activeSessionId}`);
});

els.addToggle.addEventListener("click", openAddForm);
els.addCancel.addEventListener("click", closeAddForm);
els.addForm.addEventListener("submit", (event) => void submitAccount(event));

els.sCode.addEventListener("input", () => {
  els.sCode.value = splitCode(els.sCode.value);
});

els.connectForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setBusy(els.sConnect, true, "Connect");
  const res = await send({
    type: "TK_CONNECT_CODE",
    code: els.sCode.value,
    appUrl: state.appUrl,
  });
  setBusy(els.sConnect, false, "Connect");
  if (!res.ok) {
    showBanner(res.error.message);
    return;
  }
  showBanner("");
  showToast("Connected.", "ok");
  await refresh();
  switchTab("run");
});

els.disconnect.addEventListener("click", async () => {
  if (!window.confirm("Disconnect the extension from this account?")) return;
  await send({ type: "TK_DISCONNECT" });
  showToast("Disconnected.", "ok");
  switchTab("settings");
  await refresh();
});

els.urlForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const res = await send({ type: "TK_SET_APP_URL", appUrl: els.sUrl.value });
  if (!res.ok) {
    showBanner(res.error.message);
    return;
  }
  showBanner("");
  showToast("App address saved.", "ok");
  await refresh();
});

// The service worker records the requested mode when it opens the panel. The
// query parameter is the fallback when the console was opened as a tab.
const requestedMode = new URLSearchParams(location.search).get("mode");
chrome.storage.session.get(["sidePanelMode"]).then(({ sidePanelMode }) => {
  const mode = sidePanelMode || requestedMode;
  if (mode === "add") {
    switchTab("accounts");
    openAddForm();
  } else if (mode === "connect") {
    switchTab("settings");
  } else {
    switchTab("run");
  }
  void refresh();
});

chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "local" && changes.activeSessionId) {
    void refresh();
  }
});
