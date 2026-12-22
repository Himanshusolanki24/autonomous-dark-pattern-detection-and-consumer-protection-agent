// =============================================================================
// sidepanel/sidepanel.js
// Watch and steer a run, keep a list of subscriptions, and change settings.
// The run itself lives in the service worker; this only shows its state.
// =============================================================================

import { allowedSites, isAllowed, originOf } from "../lib/sites.js";
import { $, accountUrlFrom, domainOf, el, isWebUrl, plural, send } from "../ui/common.js";
import { thread } from "../ui/thread.js";

const params = new URLSearchParams(location.search);
/** Set when the panel had to open as a normal tab: the page it is about. */
const pinnedTab = Number(params.get("tab")) || undefined;

let state = null;
let accounts = [];

function fail(text) {
  $("error").textContent = text || "";
  $("error").hidden = !text;
}

function view(name) {
  for (const tab of document.querySelectorAll("[data-view]")) {
    const on = tab.dataset.view === name;
    tab.setAttribute("aria-selected", String(on));
    $(`view-${tab.dataset.view}`).hidden = !on;
  }
}

/** Send, show any problem, and say whether it worked. */
async function ask(message, button) {
  fail("");
  if (button) button.disabled = true;
  const res = await send(message);
  if (button) button.disabled = false;
  if (!res.ok) fail(res.error.message);
  return res.ok ? res.data : null;
}

// ── Cancel ───────────────────────────────────────────────────────────────────

const isActive = (run) => Boolean(run && ["running", "approval", "needs_you"].includes(run.status));

/** What the slab says for each state of a run. */
function slabFor(run) {
  switch (run.status) {
    case "running":
      return { tone: "idle", shape: "tangled", busy: true, headline: "Finding the way out", sub: run.message };
    case "approval":
      return { tone: "ask", shape: "tangled", headline: "Click this for you?", sub: `${run.pending.why.replace(/\.$/, "")}. It is outlined on the page.`, main: "Yes, click it" };
    case "needs_you":
      return { tone: "turn", shape: "tangled", headline: "Your turn", sub: run.message, main: "Continue" };
    case "done":
      return { tone: "clear", shape: "straight", headline: `${run.service} is cancelled`, sub: `The page says: “${run.proof}”`, main: "Done" };
    case "already":
      return { tone: "clear", shape: "straight", headline: "It looks cancelled already", sub: run.message, main: "Done" };
    default:
      return { tone: "idle", shape: "tangled", headline: "Run stopped", sub: run.message, main: "Done" };
  }
}

function idleSlab() {
  const url = state.tab && state.tab.url;
  if (!isWebUrl(url)) {
    return {
      tone: "idle",
      shape: "tangled",
      headline: "Cancel a subscription",
      sub: "Open your account page on the website, then click the TrapKiller icon in the toolbar so it can see where you are.",
    };
  }
  return { tone: "idle", shape: "tangled", headline: `Cancel ${domainOf(url)}?`, sub: "Start from your account or billing page.", main: "Start" };
}

function renderRun() {
  const { run } = state;
  const slab = run ? slabFor(run) : idleSlab();
  $("slab").dataset.tone = slab.tone;
  thread($("thread"), slab.shape, slab.busy);
  $("service").textContent = run ? run.service : "";
  $("service").hidden = !run || run.status === "done";
  $("headline").textContent = slab.headline;
  $("sub").textContent = slab.sub;
  $("wanted").hidden = !(run && run.pending);
  $("wanted").textContent = run && run.pending ? run.pending.label : "";
  $("main").hidden = !slab.main;
  $("main").textContent = slab.main || "";
  $("main").disabled = false;
  $("stop").hidden = !isActive(run);

  const stuck = Boolean(run && run.status === "needs_you" && run.reason === "stuck" && state.connected);
  if (!stuck || $("help").hidden) $("help-send").hidden = true;
  $("help-look").hidden = !$("help-send").hidden;
  $("help").hidden = !stuck;

  $("run").hidden = !run;
  $("idle").hidden = Boolean(run);
  if (!run) return void renderHistory();

  $("steps").replaceChildren(
    ...run.steps.map((step) => {
      const li = el("li", {}, step.text);
      li.dataset.tone = step.tone;
      return li;
    })
  );
  $("traps-block").hidden = !run.traps.length;
  $("traps").replaceChildren(...run.traps.map((trap) => el("li", {}, el("strong", {}, trap.label), el("span", {}, trap.text))));

  const sent = run.sent.map((entry) => el("ul", { className: "names" }, ...entry.names.map((name) => el("li", {}, name))));
  const marked = run.status === "done" && run.accountId;
  $("sent").replaceChildren(
    ...(sent.length ? [el("p", { className: "quiet" }, "These button names, when you asked for help:"), ...sent] : []),
    ...(marked ? [el("p", { className: "quiet" }, `${run.service} was marked as cancelled in your TrapKiller list.`)] : []),
    ...(!sent.length && !marked ? [el("p", { className: "quiet" }, "Nothing. The pages were read and judged here.")] : [])
  );
}

const RESULTS = { done: "Cancelled", already: "Already cancelled", stopped: "Stopped" };

async function renderHistory() {
  const { history = [] } = await chrome.storage.local.get("history");
  $("history-block").hidden = !history.length;
  $("history").replaceChildren(
    ...history.map((entry) =>
      el(
        "li",
        {},
        el(
          "div",
          {},
          el("strong", {}, entry.service),
          el(
            "span",
            { className: "quiet" },
            `${RESULTS[entry.result]} on ${new Date(entry.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })} after ${plural(entry.clicks, "click")}`
          )
        )
      )
    )
  );
}

/**
 * Ask the browser for this one site, unless it is allowed already. Returns the
 * origins to hand back when the run ends, or null when the person said no.
 */
async function borrow(url) {
  const origin = originOf(url);
  if (!origin || (await isAllowed(url))) return [];
  const granted = await chrome.permissions.request({ origins: [origin] }).catch(() => false);
  return granted ? [origin] : null;
}

const NO_ACCESS = "TrapKiller needs to read this site while it works. Access is given back when the run ends.";

async function start(url, tab, account) {
  const temporary = await borrow(url);
  if (!temporary) return fail(NO_ACCESS);
  const tabId = tab ? tab.id : (await chrome.tabs.create({ url })).id;
  view("cancel");
  await ask({
    type: "TK_RUN_START",
    tabId,
    service: account ? account.serviceName : domainOf(url),
    accountId: account && account.id,
    temporary,
  });
}

$("main").addEventListener("click", async () => {
  const { run, tab } = state;
  if (!run) {
    return start(tab.url, tab, accounts.find((account) => account.domain === domainOf(tab.url)));
  }
  if (run.status === "approval") return ask({ type: "TK_RUN_APPROVE" }, $("main"));
  if (run.status === "needs_you") {
    // The page may have moved to another site, which needs its own yes.
    const page = await chrome.tabs.get(run.tabId).catch(() => null);
    const temporary = page && page.url ? await borrow(page.url) : [];
    if (!temporary) return fail(NO_ACCESS);
    return ask({ type: "TK_RUN_CONTINUE", temporary }, $("main"));
  }
  await ask({ type: "TK_RUN_CLEAR" });
  await refresh();
});

$("stop").addEventListener("click", () => void ask({ type: "TK_RUN_STOP" }, $("stop")));
$("clear").addEventListener("click", async () => {
  await chrome.storage.local.remove("history");
  await renderHistory();
});

$("help-look").addEventListener("click", async () => {
  const data = await ask({ type: "TK_RUN_NAMES" }, $("help-look"));
  if (!data) return;
  $("names").replaceChildren(...data.names.map((name) => el("li", {}, name)));
  $("help-send").hidden = false;
  $("help-look").hidden = true;
});
$("help-go").addEventListener("click", () => void ask({ type: "TK_RUN_ASK" }, $("help-go")));

// ── Accounts ─────────────────────────────────────────────────────────────────

function renderAccounts() {
  $("add").hidden = !state.connected || !$("add-form").hidden;
  $("accounts-empty").hidden = accounts.length > 0;
  $("accounts-empty").textContent = state.connected
    ? "Nothing here yet. Add a service you pay for."
    : "Connect your TrapKiller account in Settings to keep a list here.";
  $("accounts").replaceChildren(
    ...accounts.map((account) => {
      const cancelled = account.status === "cancelled";
      const details = [account.planName, account.price && `${account.currency} ${account.price}`].filter(Boolean).join(", ");
      const actions = el("div", { className: "actions" });
      if (!cancelled) {
        const go = el("button", { type: "button", className: "btn small main" }, "Cancel");
        go.setAttribute("aria-label", `Cancel ${account.serviceName}`);
        go.addEventListener("click", () => void start(account.accountUrl, null, account));
        actions.append(go);
      }
      const remove = el("button", { type: "button", className: "btn small" }, "Remove");
      remove.setAttribute("aria-label", `Remove ${account.serviceName} from the list`);
      remove.addEventListener("click", async () => {
        if (!window.confirm(`Remove ${account.serviceName} from this list? This does not cancel it.`)) return;
        if (await ask({ type: "TK_REMOVE_SUBSCRIPTION", id: account.id }, remove)) await loadAccounts();
      });
      actions.append(remove);
      return el(
        "li",
        {},
        el("div", {}, el("strong", {}, account.serviceName), el("span", { className: "quiet" }, cancelled ? "Cancelled" : details || account.domain)),
        actions
      );
    })
  );
}

async function loadAccounts() {
  accounts = [];
  if (state.connected) {
    const res = await send({ type: "TK_LIST_SUBSCRIPTIONS" });
    if (res.ok) accounts = res.data.subscriptions || [];
    else if (res.error.status === 401) state.connected = false;
    else fail(res.error.message);
  }
  renderAccounts();
}

function toggleForm(open) {
  $("add-form").hidden = !open;
  renderAccounts();
  if (!open) return;
  const { tab } = state;
  const here = tab && isWebUrl(tab.url);
  const title = here ? String(tab.title).split(/[|\u2013\u2014-]/)[0].trim() : "";
  $("add-form").reset();
  $("f-service").value = title.length > 1 && title.length < 60 ? title : here ? domainOf(tab.url) : "";
  $("f-url").value = here ? accountUrlFrom(tab.url) : "";
  $("f-service").focus();
}

$("add").addEventListener("click", () => toggleForm(true));
$("add-cancel").addEventListener("click", () => toggleForm(false));
$("add-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const input = {
    serviceName: $("f-service").value.trim(),
    accountUrl: accountUrlFrom($("f-url").value.trim()),
    planName: $("f-plan").value.trim() || undefined,
    price: $("f-price").value.trim() || undefined,
    currency: $("f-currency").value,
  };
  if (!(await ask({ type: "TK_ADD_SUBSCRIPTION", input }, $("add-save")))) return;
  toggleForm(false);
  await loadAccounts();
});

// ── Settings ─────────────────────────────────────────────────────────────────

function renderSettings() {
  const { connected, user, expiresAt } = state;
  $("connected").hidden = !connected;
  $("disconnected").hidden = connected;
  $("user").textContent = connected ? (user && (user.email || user.name)) || "Connected" : "";
  $("expiry").textContent = expiresAt
    ? `Connected until ${new Date(expiresAt).toLocaleDateString(undefined, { day: "numeric", month: "long" })}`
    : "";
  $("app-url").value = state.appUrl;
}

async function renderSites() {
  const sites = await allowedSites();
  $("sites-empty").hidden = sites.length > 0;
  $("sites").replaceChildren(
    ...sites.map((origin) => {
      const host = domainOf(origin.replace("/*", ""));
      const remove = el("button", { type: "button", className: "btn small" }, "Remove");
      remove.setAttribute("aria-label", `Stop reading ${host}`);
      remove.addEventListener("click", () => void chrome.permissions.remove({ origins: [origin] }));
      return el("li", {}, el("div", {}, host), remove);
    })
  );
}

$("code").addEventListener("input", () => {
  const raw = $("code").value.replace(/[^a-z0-9]/gi, "").toUpperCase();
  $("code").value = raw.length > 4 ? `${raw.slice(0, 4)}-${raw.slice(4, 8)}` : raw;
});
$("code-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (await ask({ type: "TK_CONNECT_CODE", code: $("code").value, appUrl: state.appUrl })) await refresh();
});
$("password-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const done = await ask({
    type: "TK_CONNECT_PASSWORD",
    email: $("email").value,
    password: $("password").value,
    appUrl: state.appUrl,
  });
  $("password").value = "";
  if (done) await refresh();
});
$("get-code").addEventListener("click", () => void chrome.tabs.create({ url: `${state.appUrl}/connections` }));
$("disconnect").addEventListener("click", async () => {
  if (await ask({ type: "TK_DISCONNECT" }, $("disconnect"))) await refresh();
});
$("url-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (await ask({ type: "TK_SET_APP_URL", appUrl: $("app-url").value })) await refresh();
});

// ── Keeping up ───────────────────────────────────────────────────────────────

async function readState() {
  const res = await send({ type: "TK_GET_STATE", tabId: pinnedTab });
  if (!res.ok) return fail(res.error.message);
  state = res.data;
  renderRun();
}

async function refresh() {
  await readState();
  if (!state) return;
  renderSettings();
  await Promise.all([loadAccounts(), renderSites()]);
}

/** Moving between tabs changes what "this page" is, but only matters between runs. */
let soon = 0;
function tabMoved() {
  clearTimeout(soon);
  soon = setTimeout(() => {
    if (state && !state.run) void readState();
  }, 150);
}
chrome.tabs.onActivated.addListener(tabMoved);
chrome.tabs.onUpdated.addListener((_id, change) => change.status === "complete" && tabMoved());
// Opening the popup is what lets us see a page's address, and it asks for this same state.
chrome.runtime.onMessage.addListener((message) => {
  if (message && message.type === "TK_GET_STATE") tabMoved();
});

function applyMode(mode) {
  if (["cancel", "accounts", "settings"].includes(mode)) view(mode);
}

chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "session") return;
  if (changes.panelMode && changes.panelMode.newValue) {
    applyMode(changes.panelMode.newValue);
    void chrome.storage.session.remove("panelMode");
  }
  if (changes.run && state) {
    state.run = changes.run.newValue || null;
    renderRun();
    if (state.run && state.run.status === "done") void loadAccounts();
  }
});
chrome.permissions.onAdded.addListener(() => void renderSites());
chrome.permissions.onRemoved.addListener(() => void renderSites());

for (const tab of document.querySelectorAll("[data-view]")) {
  tab.addEventListener("click", () => {
    fail("");
    view(tab.dataset.view);
  });
}

chrome.storage.session.get("panelMode").then(({ panelMode }) => {
  applyMode(params.get("mode") || panelMode);
  // Used once, so the next plain opening starts at Cancel.
  void chrome.storage.session.remove("panelMode");
  return refresh();
});
