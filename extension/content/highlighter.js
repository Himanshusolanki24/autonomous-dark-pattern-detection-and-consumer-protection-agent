// =============================================================================
// content/highlighter.js
// Renders non-intrusive warning badges and a floating action pill in a shadow
// root so the host page's CSS cannot break it (and vice versa).
// =============================================================================

(() => {
  const detector = globalThis.TrapKillerDetector;
  if (!detector) return;

  const HOST_ID = "trapkiller-root";
  if (document.getElementById(HOST_ID)) {
    // Asked to check a page that is already being checked: show the result again.
    if (globalThis.TrapKillerRecheck) globalThis.TrapKillerRecheck();
    return;
  }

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
      width: min(316px, calc(100vw - 36px)); pointer-events: auto;
      font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
      background: #ff4f6e; color: #1c0409; border-radius: 22px;
      box-shadow: 0 22px 50px -18px rgba(28, 4, 9, 0.6);
      padding: 16px;
    }
    .pill[data-tone="plain"] { background: #f3f5f9; color: #08090a; }
    .title { margin: 0; padding-right: 26px; font-size: 19px; font-weight: 700; line-height: 1.2; letter-spacing: -0.015em; }
    .copy { margin: 6px 0 0; font-size: 13px; line-height: 1.45; }
    .actions { display: flex; gap: 8px; margin-top: 14px; }
    button { font: inherit; border: 0; border-radius: 12px; cursor: pointer; padding: 10px 14px; font-size: 13px; font-weight: 650; }
    button:focus-visible { outline: 3px solid #08090a; outline-offset: 2px; }
    .primary { flex: 1; background: #08090a; color: #f3f5f9; }
    .primary:hover { background: #26282d; }
    .secondary { background: rgba(8, 9, 10, 0.12); color: inherit; }
    .secondary:hover { background: rgba(8, 9, 10, 0.2); }
    .dismiss { position: absolute; top: 10px; right: 10px; width: 30px; height: 30px; padding: 0; background: transparent; color: inherit; font-size: 20px; line-height: 1; }
    .dismiss:hover { background: rgba(8, 9, 10, 0.12); }
    .badge {
      position: fixed; z-index: 2147483646; pointer-events: none;
      font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
      font-size: 11px; font-weight: 700; line-height: 1;
      color: #1c0409; background: #ff4f6e; border-radius: 7px 7px 7px 0;
      padding: 5px 8px; white-space: nowrap; max-width: 220px; overflow: hidden; text-overflow: ellipsis;
    }
    .hidden { display: none !important; }
  `;
  shadow.appendChild(style);

  const pill = document.createElement("div");
  pill.className = "pill hidden";
  pill.setAttribute("role", "region");
  pill.setAttribute("aria-label", "TrapKiller");
  pill.innerHTML = `
    <button class="dismiss" type="button" aria-label="Hide TrapKiller">×</button>
    <p class="title"></p>
    <p class="copy"></p>
    <div class="actions">
      <button class="primary" type="button">Cancel for me</button>
      <button class="secondary" type="button">Show me</button>
    </div>
  `;
  shadow.appendChild(pill);

  const badgeLayer = document.createElement("div");
  shadow.appendChild(badgeLayer);

  const outlineStyle = document.createElement("style");
  outlineStyle.textContent =
    "[data-tk-highlight]{outline:3px solid #ff4f6e !important;outline-offset:2px !important;border-radius:3px !important;}";
  (document.head || document.documentElement).appendChild(outlineStyle);

  const els = {
    title: pill.querySelector(".title"),
    copy: pill.querySelector(".copy"),
    primary: pill.querySelector(".primary"),
    secondary: pill.querySelector(".secondary"),
    dismiss: pill.querySelector(".dismiss"),
  };

  let findings = [];
  let badges = [];
  let signature = "";
  let dismissed = false;
  let working = false;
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

    const subscriptionPage = detector.isSubscriptionPage(location.href);
    const count = findings.length;
    const hide = dismissed || working || (!subscriptionPage && count === 0);
    pill.classList.toggle("hidden", hide);
    schedulePosition();
    if (hide) return;

    pill.dataset.tone = count ? "trap" : "plain";
    els.title.textContent = count ? `${count} trap${count === 1 ? "" : "s"} on this page` : "Leaving this one?";
    els.copy.textContent = subscriptionPage
      ? "TrapKiller can click through to the cancel button and ask you before the last step."
      : "Each one is marked on the page.";
    els.primary.classList.toggle("hidden", !subscriptionPage);
    els.secondary.classList.toggle("hidden", !count);
  }

  let at = -1;
  function showNext(index = (at + 1) % findings.length) {
    const finding = findings[index];
    if (!finding || !finding.element.isConnected) return;
    at = index;
    finding.element.scrollIntoView({ block: "center", behavior: "smooth" });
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
    void send({ type: "TK_DETECTIONS", count: next.length }).then((res) => {
      const running = Boolean(res.ok && res.data && res.data.running);
      if (running === working) return;
      working = running;
      render(findings);
    });
  }

  globalThis.TrapKillerRecheck = () => {
    dismissed = false;
    signature = "";
    run();
  };

  let timer = 0;
  function scheduleRun(delay = 1200) {
    clearTimeout(timer);
    timer = window.setTimeout(run, delay);
  }

  els.primary.addEventListener("click", () => void send({ type: "TK_OPEN_SIDE_PANEL", mode: "cancel" }));
  els.secondary.addEventListener("click", () => showNext());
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
    if (message && message.type === "TK_SHOW_FINDING") showNext(message.index);
    return false;
  });

  scheduleRun(300);
})();
