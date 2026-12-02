// =============================================================================
// content/highlighter.js
// Renders non-intrusive warning badges and a floating action pill in a shadow
// root so the host page's CSS cannot break it (and vice versa).
// =============================================================================

(() => {
  const detector = globalThis.TrapKillerDetector;
  if (!detector) return;

  const HOST_ID = "trapkiller-root";
  if (document.getElementById(HOST_ID)) return;

  const host = document.createElement("div");
  host.id = HOST_ID;
  host.setAttribute("data-tk-ignore", "1");
  (document.documentElement || document.body).appendChild(host);
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = `
    :host { all: initial; }
    * { box-sizing: border-box; }
    .pill {
      position: fixed; right: 18px; bottom: 18px; z-index: 2147483647;
      width: min(330px, calc(100vw - 36px)); pointer-events: auto;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #0b1220; color: #f8fafc; border-radius: 16px;
      box-shadow: 0 18px 45px -18px rgba(11, 18, 32, 0.75), 0 0 0 1px rgba(255,255,255,0.08) inset;
      padding: 14px 14px 12px;
    }
    .head { display: flex; align-items: center; gap: 7px; padding-right: 20px; }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: #f59e0b; box-shadow: 0 0 0 4px rgba(245,158,11,0.16); }
    .brand { font-size: 12px; font-weight: 700; letter-spacing: 0.01em; }
    .count { margin-left: auto; font-size: 10px; font-weight: 600; color: #fbbf24; }
    .title { margin: 8px 0 0; font-size: 13.5px; font-weight: 650; line-height: 1.35; }
    .copy { margin: 3px 0 0; font-size: 11.5px; line-height: 1.5; color: rgba(248,250,252,0.62); }
    .actions { display: flex; gap: 7px; margin-top: 11px; }
    button { font: inherit; border: 0; border-radius: 9px; cursor: pointer; padding: 8px 10px; font-size: 11.5px; font-weight: 650; }
    button:disabled { opacity: 0.55; cursor: default; }
    .primary { flex: 1; background: #fbbf24; color: #111827; }
    .primary:hover:not(:disabled) { background: #fcd34d; }
    .secondary { background: rgba(255,255,255,0.1); color: #f8fafc; }
    .secondary:hover:not(:disabled) { background: rgba(255,255,255,0.17); }
    .dismiss { position: absolute; top: 8px; right: 8px; width: 24px; height: 24px; padding: 0; background: transparent; color: rgba(248,250,252,0.55); font-size: 16px; line-height: 1; }
    .dismiss:hover { color: #fff; }
    .status { margin: 8px 0 0; font-size: 10.5px; line-height: 1.4; color: #fbbf24; min-height: 0; }
    .badge {
      position: fixed; z-index: 2147483646; pointer-events: none;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      font-size: 9.5px; font-weight: 700; line-height: 1;
      color: #111827; background: #fbbf24; border-radius: 5px;
      padding: 4px 6px; box-shadow: 0 2px 8px rgba(0,0,0,0.18);
      white-space: nowrap; max-width: 220px; overflow: hidden; text-overflow: ellipsis;
    }
    .hidden { display: none !important; }
  `;
  shadow.appendChild(style);

  const pill = document.createElement("div");
  pill.className = "pill hidden";
  pill.innerHTML = `
    <div class="head"><span class="dot"></span><span class="brand">TrapKiller</span><span class="count"></span></div>
    <button class="dismiss" type="button" aria-label="Hide TrapKiller">×</button>
    <p class="title"></p>
    <p class="copy"></p>
    <div class="actions">
      <button class="primary" type="button"></button>
      <button class="secondary" type="button"></button>
    </div>
    <p class="status" role="status"></p>
  `;
  shadow.appendChild(pill);

  const badgeLayer = document.createElement("div");
  shadow.appendChild(badgeLayer);

  const outlineStyle = document.createElement("style");
  outlineStyle.textContent =
    "[data-tk-highlight]{outline:2px solid #f59e0b !important;outline-offset:2px !important;border-radius:3px !important;}";
  (document.head || document.documentElement).appendChild(outlineStyle);

  const els = {
    count: pill.querySelector(".count"),
    title: pill.querySelector(".title"),
    copy: pill.querySelector(".copy"),
    primary: pill.querySelector(".primary"),
    secondary: pill.querySelector(".secondary"),
    status: pill.querySelector(".status"),
    dismiss: pill.querySelector(".dismiss"),
  };

  let findings = [];
  let badges = [];
  let signature = "";
  let dismissed = false;
  let lastUrl = location.href;
  let frame = 0;

  function send(message) {
    return new Promise((resolve) => {
      try {
        chrome.runtime.sendMessage(message, (response) => {
          if (chrome.runtime.lastError) {
            resolve({ ok: false, error: { message: chrome.runtime.lastError.message } });
          } else {
            resolve(response || { ok: false, error: { message: "No response from TrapKiller." } });
          }
        });
      } catch (err) {
        resolve({ ok: false, error: { message: (err && err.message) || "Extension reloaded." } });
      }
    });
  }

  function clearVisuals() {
    for (const el of document.querySelectorAll("[data-tk-highlight]")) {
      el.removeAttribute("data-tk-highlight");
    }
    badgeLayer.textContent = "";
    badges = [];
  }

  function positionBadges() {
    frame = 0;
    for (const { element, node } of badges) {
      if (!element || !element.isConnected) {
        node.classList.add("hidden");
        continue;
      }
      const rect = element.getBoundingClientRect();
      const inView =
        rect.width > 0 &&
        rect.height > 0 &&
        rect.bottom > 0 &&
        rect.top < window.innerHeight &&
        rect.right > 0 &&
        rect.left < window.innerWidth;
      if (!inView) {
        node.classList.add("hidden");
        continue;
      }
      node.classList.remove("hidden");
      const top = Math.max(4, rect.top - 19);
      const left = Math.min(Math.max(4, rect.left), window.innerWidth - node.offsetWidth - 4);
      node.style.top = `${top}px`;
      node.style.left = `${left}px`;
    }
  }

  function schedulePosition() {
    if (frame) return;
    frame = requestAnimationFrame(positionBadges);
  }

  function render(findingsList) {
    findings = findingsList;
    clearVisuals();

    for (const finding of findings) {
      if (!finding.element || !finding.element.isConnected) continue;
      finding.element.setAttribute("data-tk-highlight", "1");
      const node = document.createElement("span");
      node.className = "badge";
      node.textContent = finding.label;
      badgeLayer.appendChild(node);
      badges.push({ element: finding.element, node });
    }

    if (dismissed) {
      pill.classList.add("hidden");
      return;
    }

    const subscriptionPage = detector.isSubscriptionPage(location.href);
    const count = findings.length;

    if (!subscriptionPage && count === 0) {
      pill.classList.add("hidden");
      return;
    }

    pill.classList.remove("hidden");
    els.count.textContent = count > 0 ? `${count} trap${count === 1 ? "" : "s"}` : "watch";
    els.status.textContent = "";

    if (subscriptionPage) {
      els.title.textContent = "Cancellation maze detected";
      els.copy.textContent =
        count > 0
          ? `This page has ${count} pattern${count === 1 ? "" : "s"} that make leaving harder. The agent can walk it for you.`
          : "This looks like an account or billing page. The agent can walk the cancellation flow for you.";
      els.primary.textContent = "Send agent to cancel";
      els.secondary.textContent = "Add account";
      els.primary.onclick = startCancel;
      els.secondary.onclick = () => openPanel("add");
    } else {
      els.title.textContent = `${count} dark pattern${count === 1 ? "" : "s"} found`;
      els.copy.textContent = "Open TrapKiller to see the evidence, or hand this page to the agent.";
      els.primary.textContent = "Open TrapKiller";
      els.secondary.textContent = "Add account";
      els.primary.onclick = () => openPanel("default");
      els.secondary.onclick = () => openPanel("add");
    }

    schedulePosition();
  }

  async function openPanel(mode) {
    const res = await send({ type: "TK_OPEN_SIDE_PANEL", mode });
    if (!res.ok) {
      els.status.textContent = "Open the TrapKiller toolbar icon and connect your account first.";
    }
  }

  async function startCancel() {
    els.primary.disabled = true;
    els.status.textContent = "Starting the agent…";
    const res = await send({ type: "TK_START_CANCEL", targetUrl: location.href });
    els.primary.disabled = false;
    if (res.ok) {
      els.status.textContent = "Agent started. Approve the final click in the TrapKiller console.";
    } else {
      els.status.textContent =
        res.error && res.error.status === 401
          ? "Connect the extension to your TrapKiller account first."
          : (res.error && res.error.message) || "The agent could not start.";
      if (res.error && res.error.status === 401) await openPanel("connect");
    }
  }

  function run() {
    if (!document.body) return;
    const next = detector.detect(document);
    const nextSignature = next.map((f) => `${f.type}:${f.text}`).join("|");
    if (nextSignature === signature) {
      schedulePosition();
      return;
    }
    signature = nextSignature;
    render(next);
    void send({ type: "TK_DETECTIONS", count: next.length });
  }

  let timer = 0;
  function scheduleRun(delay = 1200) {
    clearTimeout(timer);
    timer = window.setTimeout(run, delay);
  }

  els.dismiss.addEventListener("click", () => {
    dismissed = true;
    pill.classList.add("hidden");
  });

  window.addEventListener("scroll", schedulePosition, { passive: true });
  window.addEventListener("resize", schedulePosition, { passive: true });

  const observer = new MutationObserver(() => scheduleRun(1800));
  if (document.body) {
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  // SPA route changes do not reload the content script.
  window.setInterval(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      signature = "";
      dismissed = false;
      scheduleRun(900);
    }
  }, 2000);

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message && message.type === "TK_GET_FINDINGS") {
      sendResponse({
        ok: true,
        data: {
          count: findings.length,
          findings: findings.map((f) => ({ type: f.type, label: f.label, severity: f.severity, text: f.text })),
        },
      });
    }
    return false;
  });

  scheduleRun(1000);
})();
