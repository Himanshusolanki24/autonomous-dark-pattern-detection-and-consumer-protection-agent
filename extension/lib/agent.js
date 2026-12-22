// =============================================================================
// lib/agent.js
// Cancels a subscription in the person's own tab, where they are already signed
// in. Runs in the service worker, one step at a time: read, decide, click. The
// page is read and judged here; nothing about it is sent anywhere unless the
// person presses "Ask for help", and then only the button names on screen.
//
// State lives in chrome.storage.session, so it is gone when the browser closes.
// =============================================================================

import { doneLine, looksFinal, nextClick, triedKey } from "./planner.js";
import { redactText } from "./redact.js";
import { originOf, whyUnreadable } from "./sites.js";

const MAX_CLICKS = 15;
/** How long to keep looking after a click before asking the person. */
const PATIENCE_MS = 12_000;
const FILES = ["content/detector.js", "content/page.js"];
const HISTORY_LIMIT = 30;
const ACTIVE = ["running", "approval", "needs_you"];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function getRun() {
  return (await chrome.storage.session.get("run")).run || null;
}

export const isActive = (run) => Boolean(run && ACTIVE.includes(run.status));

let queue = Promise.resolve();

/** One change at a time, so a second "yes" or a Stop can never be lost or counted twice. */
function inTurn(work) {
  const result = queue.then(work);
  queue = result.catch(() => {});
  return result;
}

/**
 * Applies a change unless the run was stopped or replaced meanwhile. A change
 * function can return null to refuse.
 */
function update(id, change) {
  return inTurn(async () => {
    const run = await getRun();
    if (!run || run.id !== id || !isActive(run)) return null;
    const changes = typeof change === "function" ? change(run) : change;
    if (!changes) return null;
    const next = { ...run, ...changes };
    await chrome.storage.session.set({ run: next });
    return next;
  });
}

const step = (text, tone = "step") => ({ text, tone, at: Date.now() });

async function inPage(tabId, method, ...args) {
  const [result] = await chrome.scripting.executeScript({
    target: { tabId },
    func: (name, params) => globalThis.TrapKillerPage && globalThis.TrapKillerPage[name](...params),
    args: [method, args],
  });
  return result && result.result;
}

async function readOnce(tabId) {
  await chrome.scripting.executeScript({ target: { tabId }, files: FILES });
  const page = await inPage(tabId, "read");
  if (!page) return null;
  return {
    ...page,
    risky: looksFinal(page.lines.join("\n")),
    done: doneLine(page.lines),
    print: `${page.path}|${page.items.map((item) => item.label).join("|")}|${page.lines.length}`,
  };
}

/** Wait until the page has loaded and stopped changing. */
async function read(tabId) {
  let last = null;
  let error = null;
  for (let i = 0; i < 24; i++) {
    const tab = await chrome.tabs.get(tabId);
    if (tab.status === "complete" || i > 14) {
      try {
        const page = await readOnce(tabId);
        error = null;
        if (page && last && page.print === last.print && (page.items.length || i > 6)) return page;
        last = page;
      } catch (err) {
        // The page can be replaced mid-read. No access at all looks the same, so try a few times.
        error = err;
        if (i > 6) break;
      }
    }
    await wait(400);
  }
  if (last) return last;
  throw error || new Error("The page did not load.");
}

function mergeTraps(before, page) {
  const known = new Set(before.map((trap) => `${trap.type}|${trap.text}`));
  return [...before, ...page.traps.filter((trap) => !known.has(`${trap.type}|${trap.text}`))].slice(0, 20);
}

async function giveBackAccess(origins) {
  if (origins && origins.length) await chrome.permissions.remove({ origins }).catch(() => {});
  await chrome.storage.local.remove("temporaryOrigins");
}

async function finish(id, status, message, tone, extra = {}) {
  const run = await update(id, (r) => ({
    status,
    message,
    pending: null,
    reason: null,
    steps: [...r.steps, step(message, tone)],
    ...extra,
  }));
  if (!run) return null;
  await inPage(run.tabId, "clearRing").catch(() => {});
  await giveBackAccess(run.temporary);
  const { history = [] } = await chrome.storage.local.get("history");
  const entry = { service: run.service, host: run.host, result: status, clicks: run.clicks, traps: run.traps.length, at: Date.now() };
  await chrome.storage.local.set({ history: [entry, ...history].slice(0, HISTORY_LIMIT) });
  return run;
}

const pause = (id, reason, message) =>
  update(id, (r) => ({ status: "needs_you", reason, message, pending: null, steps: [...r.steps, step(message, "wait")] }));

async function askFirst(id, page, item, why) {
  const run = await update(id, (r) => ({
    status: "approval",
    pending: { label: item.label, path: page.path, host: page.host, why },
    message: why,
    steps: [...r.steps, step(`Waiting for you before “${item.label}”`, "wait")],
  }));
  if (run) await inPage(run.tabId, "point", item.i, item.label);
}

/** Give a slow site up to eight seconds to react to a click. */
async function changed(tabId, print) {
  for (let i = 0; i < 20; i++) {
    await wait(400);
    const page = await readOnce(tabId).catch(() => null);
    if (!page || page.print !== print) return;
  }
}

/** Point, give the person a moment to see it, then click. False when the button changed. */
async function press(run, page, item, why, approved) {
  if (!(await inPage(run.tabId, "point", item.i, item.label))) return false;
  await wait(approved ? 350 : 900);
  // Re-checks that the run was not stopped in that moment.
  const next = await update(run.id, (r) => ({
    clicks: r.clicks + 1,
    clickedAt: Date.now(),
    approvedClicks: r.approvedClicks + (approved ? 1 : 0),
    begun: r.begun || /cancel|unsubscribe|renew/i.test(item.label),
    tried: [...r.tried, triedKey(page, item.label)],
    steps: [...r.steps, step(`${approved ? "You approved" : "Clicked"} “${item.label}”`, approved ? "ok" : "step")],
    message: why,
  }));
  if (!next) return false;
  await inPage(run.tabId, "click", item.i, item.label).catch(() => {
    // The page can unload before it answers. The next read shows what happened.
  });
  await changed(run.tabId, page.print);
  return true;
}

let working = null;

/** Only one loop at a time, however many times the person presses Continue. */
function drive(id, onDone) {
  working = (working || Promise.resolve())
    .then(() => loop(id, onDone))
    .catch((err) => finish(id, "stopped", `The run stopped: ${err.message}`, "bad"));
  return working;
}

async function loop(id, onDone) {
  for (;;) {
    let run = await getRun();
    if (!run || run.id !== id || run.status !== "running") return;

    let page;
    try {
      page = await read(run.tabId);
    } catch (error) {
      const tab = await chrome.tabs.get(run.tabId).catch(() => null);
      if (!tab) return void (await finish(id, "stopped", "The tab was closed, so the run stopped.", "bad"));
      if (/error page/i.test(String(error && error.message))) {
        return void (await pause(id, "access", whyUnreadable(error).replace("try again", "press Continue")));
      }
      return void (await pause(
        id,
        "access",
        "This moved to another address that TrapKiller may not read. Click the TrapKiller icon on that page, then press Continue."
      ));
    }
    run = await update(id, (r) => ({ traps: page.done ? r.traps : mergeTraps(r.traps, page), host: page.host }));
    if (!run) return;

    if (page.done) {
      const proof = redactText(page.done);
      if (!run.approvedClicks) {
        await finish(id, "already", "This page already says it is cancelled. Check that it is the right subscription.", "wait", { proof });
        return;
      }
      const ended = await finish(id, "done", "Cancelled. The page confirms it.", "ok", { proof });
      if (ended) await onDone(ended);
      return;
    }
    if (page.asksSecret && run.handled !== page.path) {
      await update(id, { handled: page.path });
      await pause(id, "secret", "This page wants a password, code or card. Only you should type that. Then press Continue.");
      return;
    }
    if (run.clicks >= MAX_CLICKS) {
      await pause(id, "stuck", `${MAX_CLICKS} clicks and still no confirmation. This one needs you.`);
      return;
    }

    const choice = nextClick(page, run.tried, run.begun);
    if (!choice && Date.now() - run.clickedAt < PATIENCE_MS) {
      // "Working…" is not the end. Slow sites often take a few seconds after a click.
      await wait(700);
      continue;
    }
    if (!choice) {
      await pause(
        id,
        "stuck",
        run.approvedClicks
          ? "You approved the click, but the page has not said it is cancelled yet. Check the page before you close it."
          : "No clear way to cancel here. Answer anything the page asks, or open the page that has the cancel button, then press Continue."
      );
      return;
    }
    if (choice.ask) return void (await askFirst(id, page, choice.item, choice.why));
    await press(run, page, choice.item, choice.why, false);
  }
}

export async function startRun({ tabId, service, accountId, temporary }, onDone) {
  if (isActive(await getRun())) throw new Error("A run is already open. Stop it first.");
  const tab = await chrome.tabs.get(tabId);
  const url = tab.url || tab.pendingUrl;
  if (!originOf(url)) throw new Error("Open the website you want to cancel first.");
  const host = new URL(url).hostname;
  const run = {
    id: crypto.randomUUID(),
    tabId,
    host,
    service: service || host,
    accountId: accountId || null,
    temporary: temporary || [],
    status: "running",
    reason: null,
    message: "Reading the page",
    pending: null,
    steps: [step(`Started on ${host}`)],
    traps: [],
    tried: [],
    sent: [],
    clicks: 0,
    approvedClicks: 0,
    clickedAt: 0,
    begun: false,
    handled: null, // Page whose password or card fields the person has dealt with
    proof: null,
  };
  // Remembered outside the session, so access is handed back even after a crash.
  await inTurn(async () => {
    if (isActive(await getRun())) throw new Error("A run is already open. Stop it first.");
    if (run.temporary.length) await chrome.storage.local.set({ temporaryOrigins: run.temporary });
    await chrome.storage.session.set({ run });
  });
  void drive(run.id, onDone);
  return run;
}

/** The person said yes to the button that is on screen. */
export async function approve(onDone) {
  const run = await getRun();
  if (!run || run.status !== "approval") throw new Error("There is nothing to approve.");
  const { pending } = run;
  // Whoever gets here first spends the approval.
  const going = await update(run.id, (r) =>
    r.status === "approval" && r.pending.label === pending.label && r.pending.path === pending.path
      ? { status: "running", pending: null, message: "Clicking" }
      : null
  );
  if (!going) return;
  const page = await read(run.tabId).catch(() => null);
  const item = page && page.path === pending.path && page.items.find((it) => it.label === pending.label);
  // Approval covers that one button on that one page. Anything else is asked again.
  if (item) await press(going, page, item, "Checking the result", true);
  else await update(run.id, (r) => ({ steps: [...r.steps, step("The page changed, so that approval was not used", "wait")] }));
  void drive(run.id, onDone);
}

/** After the person did something on the page themselves. */
export async function resume({ temporary = [] }, onDone) {
  const run = await getRun();
  if (!run || run.status !== "needs_you") throw new Error("There is nothing to continue.");
  const origins = [...new Set([...run.temporary, ...temporary])];
  if (origins.length) await chrome.storage.local.set({ temporaryOrigins: origins });
  // They may have changed the page, so earlier clicks can be worth trying again.
  const going = await update(run.id, (r) => r.status === "needs_you" && ({
    status: "running",
    reason: null,
    message: "Reading the page",
    clickedAt: 0,
    temporary: origins,
    tried: [],
    clicks: run.clicks >= MAX_CLICKS ? 0 : r.clicks,
    steps: [...r.steps, step("You continued the run")],
  }));
  if (!going) return;
  void drive(run.id, onDone);
}

export async function stopRun(message = "You stopped the run. Nothing else was clicked.") {
  const run = await getRun();
  return run ? finish(run.id, "stopped", message, "bad") : null;
}

/** The exact list "Ask for help" would send. */
export async function namesToSend(terms) {
  const run = await getRun();
  if (!run || run.status !== "needs_you") return [];
  const page = await read(run.tabId);
  return [...new Set(page.items.map((item) => redactText(item.label, terms).slice(0, 80)))].slice(0, 40);
}

/** Ask the server which name leads to cancelling. Its answer is only a suggestion to approve. */
export async function askForHelp(terms, suggest) {
  const run = await getRun();
  const names = await namesToSend(terms);
  if (!names.length) throw new Error("There are no buttons on this page to ask about.");
  const { index } = await suggest(names);
  await update(run.id, (r) => ({ sent: [...r.sent, { what: "Button names", names, at: Date.now() }] }));
  const page = await read(run.tabId);
  const item = page.items.find((it) => redactText(it.label, terms).slice(0, 80) === names[index]);
  if (!item) {
    await update(run.id, { message: "No helpful button was found. This page needs you." });
    return;
  }
  await askFirst(run.id, page, item, "Suggested by TrapKiller's AI. Check it before you say yes.");
}

/** A worker restart loses the loop, and a browser restart loses the run. Tidy up after both. */
export async function recover() {
  const run = await getRun();
  if (isActive(run)) {
    if (run.status === "running") await pause(run.id, "stuck", "The browser paused this run. Press Continue to carry on.");
    return;
  }
  const { temporaryOrigins } = await chrome.storage.local.get("temporaryOrigins");
  if (temporaryOrigins) await giveBackAccess(temporaryOrigins);
}
