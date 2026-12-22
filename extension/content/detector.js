// =============================================================================
// content/detector.js
// Fast, local dark-pattern heuristics. No network calls: the same phrase table
// runs in the page. Results are intentionally conservative — the agent and the
// full scanner remain the authority.
// =============================================================================

(() => {
  const RULES = [
    {
      type: "confirmshaming",
      label: "Confirmshaming",
      severity: "high",
      patterns: [
        /\bno,?\s+thanks\b.{0,60}\b(?:save|saving|discount|offer|deal|benefit)/i,
        /\b(?:i(?:'| a)?m (?:good|fine)|i(?:'| do)?ll pass)\b.{0,50}\b(?:save|saving|discount|offer)/i,
        /\b(?:continue|proceed|checkout)\b.{0,30}\bwithout\b.{0,30}\b(?:saving|discount|benefits?)/i,
        /\b(?:i(?:'| wi)?ll (?:pay|keep paying) more|i like paying more)\b/i,
        /\b(?:give up|forfeit|lose)\b.{0,30}\b(?:discount|benefits?|savings?)\b/i,
        /\bkeep (?:my )?(?:benefits|discount|savings)\b/i,
      ],
    },
    {
      type: "false_urgency",
      label: "False urgency",
      severity: "medium",
      patterns: [
        /\b(?:only|just)\s+\d+\s+(?:left|remaining|spots?|seats?)\b/i,
        /\b\d+\s+(?:people|users|others|customers)\s+(?:are|have|just|recently)\b/i,
        /\b(?:hurry|act now|last chance|today only|limited time|ends soon)\b/i,
        /\b(?:offer|deal|discount|price|sale)\b.{0,40}\b(?:expires?|ends?)\b/i,
        /\bexpires? in\b.{0,20}\b(?:minutes?|hours?|days?)\b/i,
      ],
    },
    {
      type: "roach_motel",
      label: "Hard to cancel",
      severity: "high",
      patterns: [
        /\b(?:call|phone|contact|email)\s+(?:us|support|customer service)\b.{0,40}\bto cancel\b/i,
        /\bcancel(?:lation)?\b.{0,40}\b(?:not available|unavailable|by phone|via phone|in writing|by mail)\b/i,
        /\b(?:to cancel|before you cancel)\b.{0,60}\b(?:call|contact|email|write)\b/i,
        /\b(?:cancellation|early termination)\s+fee\b/i,
        /\bretention (?:offer|specialist|team)\b/i,
        /\b(?:you(?:'| a)?ll need to|please)\b.{0,30}\b(?:call|contact)\b.{0,30}\b(?:cancel|unsubscribe)\b/i,
      ],
    },
    {
      type: "drip_pricing",
      label: "Drip pricing",
      severity: "medium",
      patterns: [
        /\b(?:service|processing|convenience|booking|platform|transaction|handling)\s+fee\b/i,
        /\b(?:fees?|charges?)\s+(?:will be|are|get)\s+added\b/i,
        /\bplus\s+(?:taxes|fees|charges)\b/i,
        /\b(?:added|calculated)\s+at\s+(?:checkout|payment)\b/i,
      ],
    },
    {
      type: "forced_continuity",
      label: "Forced continuity",
      severity: "medium",
      patterns: [
        /\bauto(?:matically)?[- ]?renews?\b/i,
        /\bwill (?:automatically )?renew\b/i,
        /\bcontinuous membership\b/i,
        /\bfree trial\b.{0,80}\b(?:after|then)\b.{0,60}\b(?:charge|billed|renew|paid)\b/i,
        /\b(?:subscription|membership)\b.{0,30}\b(?:renews?|continues?)\b/i,
      ],
    },
    {
      type: "hidden_costs",
      label: "Hidden costs",
      severity: "medium",
      patterns: [
        /\b(?:price|cost|total|rate)\b.{0,30}\b(?:may|can|will)\s+(?:vary|change)\b/i,
        /\badditional (?:charges|fees|costs) (?:may )?apply\b/i,
        /\bexcludes? (?:taxes|fees|charges)\b/i,
      ],
    },
    {
      type: "nagging",
      label: "Nagging",
      severity: "medium",
      patterns: [
        /\b(?:remind me later|maybe later|ask me later)\b/i,
        /\b(?:are you sure|do you really want)\b.{0,80}\b(?:cancel|leave|stop|unsubscribe|delete)\b/i,
      ],
    },
    {
      type: "forced_action",
      label: "Forced action",
      severity: "medium",
      patterns: [
        /\b(?:must|required|need)\b.{0,30}\b(?:create an account|sign up|register|add a card|provide (?:your )?phone)\b.{0,40}\b(?:to (?:continue|checkout|proceed|subscribe))\b/i,
        /\b(?:to continue|before you continue)\b.{0,40}\b(?:create an account|sign up|register)\b/i,
      ],
    },
  ];

  const SKIP_TAGS = new Set([
    "SCRIPT",
    "STYLE",
    "NOSCRIPT",
    "TEXTAREA",
    "CODE",
    "PRE",
    "SVG",
    "CANVAS",
    "IFRAME",
  ]);
  const MAX_ELEMENTS = 4500;
  const MAX_FINDINGS = 12;
  const TEXT_LIMIT = 240;

  function isVisible(el) {
    if (!el || !el.getBoundingClientRect) return false;
    const style = getComputedStyle(el);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 2 && rect.height > 2;
  }

  function normalize(text) {
    return String(text || "").replace(/\s+/g, " ").trim();
  }

  function textOf(el) {
    return normalize(el.innerText || el.textContent).slice(0, TEXT_LIMIT);
  }

  function isOurNode(el) {
    return Boolean(el.closest && el.closest("#trapkiller-root"));
  }

  function labelForCheckbox(input) {
    const bits = [];
    if (input.id) {
      const escaped = globalThis.CSS && CSS.escape ? CSS.escape(input.id) : input.id.replace(/"/g, '\\"');
      const label = document.querySelector(`label[for="${escaped}"]`);
      if (label) bits.push(label.innerText);
    }
    const wrapping = input.closest("label");
    if (wrapping) bits.push(wrapping.innerText);
    bits.push(input.getAttribute("aria-label"), input.name, input.id);
    const parent = input.parentElement;
    if (parent) bits.push(parent.innerText);
    return normalize(bits.filter(Boolean).join(" ")).slice(0, TEXT_LIMIT);
  }

  function detect(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const findings = [];
    const seen = new Set();
    const claimed = new Set();
    let scanned = 0;

    const push = (type, label, severity, element, text) => {
      const clean = normalize(text).slice(0, 180);
      if (!clean) return;
      const key = `${type}:${clean.slice(0, 90)}`;
      if (seen.has(key)) return;
      seen.add(key);
      findings.push({ type, label, severity, element, text: clean });
    };

    const candidates = scope.querySelectorAll(
      "button, a, label, span, p, h1, h2, h3, h4, li, div, strong, em"
    );

    for (const el of candidates) {
      if (scanned++ > MAX_ELEMENTS || findings.length >= MAX_FINDINGS) break;
      if (SKIP_TAGS.has(el.tagName) || isOurNode(el)) continue;
      // Skip large containers: highlight the specific control, not a whole section.
      if (el.children.length > 4) continue;
      if (el.closest("[data-tk-ignore]")) continue;
      if (!isVisible(el)) continue;

      const text = textOf(el);
      if (!text || text.length < 3) continue;

      // Do not report a child if an ancestor already matched.
      let ancestor = el.parentElement;
      let parentClaimed = false;
      while (ancestor) {
        if (claimed.has(ancestor)) {
          parentClaimed = true;
          break;
        }
        ancestor = ancestor.parentElement;
      }
      if (parentClaimed) continue;

      for (const rule of RULES) {
        const hit = rule.patterns.find((re) => re.test(text));
        if (hit) {
          // Mark the words themselves, not the card around them. The smaller
          // element comes later in this loop.
          if ([...el.children].some((child) => isVisible(child) && hit.test(textOf(child)))) break;
          push(rule.type, rule.label, rule.severity, el, text);
          claimed.add(el);
          break;
        }
      }
    }

    // Pre-checked consent boxes are a structural signal, not a phrase.
    for (const input of scope.querySelectorAll('input[type="checkbox"]:checked')) {
      if (findings.length >= MAX_FINDINGS) break;
      if (input.disabled || isOurNode(input)) continue;
      const text = labelForCheckbox(input);
      if (!text) continue;
      if (/\b(?:renew|auto|subscribe|offers?|newsletter|marketing|terms|privacy|consent)\b/i.test(text)) {
        push("forced_continuity", "Pre-checked consent", "medium", input, text);
      }
    }

    // Countdown widgets are often rendered as a bare timer with no urgency copy.
    for (const el of scope.querySelectorAll('[class*="countdown" i], [class*="timer" i], [data-countdown]')) {
      if (findings.length >= MAX_FINDINGS) break;
      if (isOurNode(el) || !isVisible(el)) continue;
      const text = textOf(el);
      if (/\d/.test(text)) {
        push("false_urgency", "Countdown timer", "medium", el, text || "Countdown timer");
      }
    }

    return findings;
  }

  function isSubscriptionPage(rawUrl) {
    try {
      const url = new URL(rawUrl || location.href);
      return /\b(?:account|billing|subscription|membership|manage|plan|cancel|renew|payment|checkout)\b/i.test(
        url.pathname + url.search
      );
    } catch {
      return false;
    }
  }

  globalThis.TrapKillerDetector = { detect, isSubscriptionPage, RULES };
})();
