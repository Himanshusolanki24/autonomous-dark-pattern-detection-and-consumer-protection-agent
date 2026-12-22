// =============================================================================
// popup/popup.js
// One look at the current page: check it, allow the site, or start cancelling.
// Works without an account.
// =============================================================================

import { isAllowed, originOf } from "../lib/sites.js";
import { $, domainOf, el, plural, send } from "../ui/common.js";
import { thread } from "../ui/thread.js";

let state = null;

const fail = (text) => {
  $("error").textContent = text || "";
  $("error").hidden = !text;
};

function show({ tone, shape, headline, sub, traps = [] }) {
  $("slab").dataset.tone = tone;
  thread($("thread"), shape);
  $("headline").textContent = headline;
  $("sub").textContent = sub;
  $("traps").hidden = !traps.length;
  $("traps").replaceChildren(
    ...traps.map((trap, index) => {
      const button = el("button", { type: "button" }, el("strong", {}, trap.label), el("span", {}, trap.text));
      button.addEventListener("click", () => void chrome.tabs.sendMessage(state.tab.id, { type: "TK_SHOW_FINDING", index }));
      return el("li", {}, button);
    })
  );
}

function showFindings(findings) {
  $("check").textContent = "Check again";
  if (findings.length) {
    show({
      tone: "trap",
      shape: "tangled",
      headline: `${plural(findings.length, "trap")} on this page`,
      sub: "Pick one below to see it on the page.",
      traps: findings,
    });
  } else {
    show({
      tone: "clear",
      shape: "straight",
      headline: "No traps found here",
      sub: "Nothing on this page matched the tricks we know.",
    });
  }
}

/** The page's findings if it has been checked, else null. */
async function findings() {
  const res = await chrome.tabs.sendMessage(state.tab.id, { type: "TK_GET_FINDINGS" }).catch(() => null);
  return res && res.ok ? res.data.findings : null;
}

async function check() {
  fail("");
  $("check").disabled = true;
  const res = await send({ type: "TK_CHECK_TAB", tabId: state.tab.id });
  if (res.ok) {
    // The first look waits a moment for the page to settle.
    await new Promise((resolve) => setTimeout(resolve, 450));
    showFindings((await findings()) || []);
  } else {
    fail(res.error.message);
  }
  $("check").disabled = false;
}

async function openPanel(mode) {
  try {
    // First in the click, because the browser only allows it then.
    await chrome.sidePanel.open({ tabId: state.tab.id });
    await chrome.storage.session.set({ panelMode: mode });
  } catch {
    await chrome.tabs.create({ url: chrome.runtime.getURL(`sidepanel/sidepanel.html?tab=${state.tab.id}&mode=${mode}`) });
  }
  window.close();
}

$("check").addEventListener("click", () => void check());
$("cancel").addEventListener("click", () => void openPanel("cancel"));
$("panel").addEventListener("click", () => void openPanel("settings"));
$("app").addEventListener("click", async () => {
  await chrome.tabs.create({ url: state.appUrl });
  window.close();
});

$("allow").addEventListener("change", async () => {
  const origins = [originOf(state.tab.url)];
  const allow = $("allow").checked;
  // First in the click, because the browser only asks then.
  const done = await (allow ? chrome.permissions.request({ origins }) : chrome.permissions.remove({ origins })).catch(() => false);
  $("allow").checked = await isAllowed(state.tab.url);
  if (done && allow) await check();
});

async function start() {
  const res = await send({ type: "TK_GET_STATE" });
  if (!res.ok) return fail(res.error.message);
  state = res.data;
  const url = state.tab && state.tab.url;
  const site = originOf(url);
  const host = domainOf(url);

  $("host").textContent = site ? host : "TrapKiller";
  $("allow-copy").textContent = site ? `Always check ${host}` : "Always check this site";
  $("allow").disabled = !site;
  $("allow").checked = site ? await isAllowed(url) : false;
  $("check").disabled = !site;
  $("cancel").disabled = !site;

  if (!site) {
    return show({ tone: "idle", shape: "straight", headline: "Open a website first", sub: "Browser pages like this one cannot be checked." });
  }
  const found = await findings();
  if (found) return showFindings(found);
  show({ tone: "idle", shape: "tangled", headline: "Is this page playing fair?", sub: "TrapKiller cannot see it until you press check." });
}

void start();
