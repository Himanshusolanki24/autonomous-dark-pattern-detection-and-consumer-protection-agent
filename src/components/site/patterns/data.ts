export type Severity = "Low" | "Medium" | "High" | "Critical";

export interface Pattern {
  name: string;
  family: string;
  example: string;
  severity: Severity;
  rule: string;
  detector: string;
  copy: string;
}

export const PATTERNS: Pattern[] = [
  {
    name: "Confirmshaming",
    family: "Copy",
    example: "“No thanks, I like paying more.”",
    severity: "High",
    rule: "COPY-07 · decline-label",
    detector: "rules + model",
    copy: "A decline option is written as a self-deprecating admission, so saying no feels unreasonable.",
  },
  {
    name: "False urgency",
    family: "Pressure",
    example: "“Offer ends in 04:59.”",
    severity: "High",
    rule: "URGENCY-03 · reset-timer",
    detector: "rules",
    copy: "A countdown creates a deadline that is not tied to a real inventory, billing, or policy event.",
  },
  {
    name: "Scarcity",
    family: "Pressure",
    example: "“Only 2 left at this price.”",
    severity: "Medium",
    rule: "URGENCY-05 · stock-claim",
    detector: "rules + model",
    copy: "Availability is presented as nearly exhausted without a stock source the page can substantiate.",
  },
  {
    name: "Forced continuity",
    family: "Billing",
    example: "“Your free trial converts automatically.”",
    severity: "High",
    rule: "BILLING-01 · auto-renew",
    detector: "rules",
    copy: "A trial becomes a paid plan without a clear, timely reminder before the first charge.",
  },
  {
    name: "Roach motel",
    family: "Friction",
    example: "“Cancel by phone, weekdays 9–5.”",
    severity: "High",
    rule: "FRICTION-04 · no-web-exit",
    detector: "rules + model",
    copy: "Joining takes one click; leaving requires a channel, a queue, or a business-hours call.",
  },
  {
    name: "Drip pricing",
    family: "Pricing",
    example: "“Service fee added at checkout.”",
    severity: "High",
    rule: "PRICE-02 · late-fee",
    detector: "rules",
    copy: "Fees appear late in the flow, so the advertised price is not the price the user ends up paying.",
  },
  {
    name: "Bait and switch",
    family: "Misleading",
    example: "“Advertised price, different product.”",
    severity: "Critical",
    rule: "MISLEAD-01 · offer-mismatch",
    detector: "model",
    copy: "The promoted offer changes materially at the next step — price, plan, or the product itself.",
  },
  {
    name: "Disguised ads",
    family: "Misleading",
    example: "“Sponsored result styled as editorial.”",
    severity: "Medium",
    rule: "MISLEAD-04 · native-ad",
    detector: "model",
    copy: "Paid placement is styled to look like neutral content, a search result, or a product recommendation.",
  },
  {
    name: "Nagging",
    family: "Friction",
    example: "“Ask again on every page load.”",
    severity: "Medium",
    rule: "FRICTION-07 · repeat-prompt",
    detector: "rules",
    copy: "A request the user already declined returns repeatedly, interrupting the task they came to do.",
  },
  {
    name: "Obstruction",
    family: "Friction",
    example: "“Six screens to reach cancel.”",
    severity: "High",
    rule: "FRICTION-02 · step-count",
    detector: "rules + model",
    copy: "The page adds steps, interstitials, or unrelated questions to a task the user already chose to do.",
  },
  {
    name: "Sneaking",
    family: "Default",
    example: "“Item added to cart by default.”",
    severity: "High",
    rule: "DEFAULT-02 · pre-check",
    detector: "rules",
    copy: "An option is selected before the user acts, so inaction is treated as consent.",
  },
  {
    name: "Social proof",
    family: "Pressure",
    example: "“12 people are viewing this.”",
    severity: "Medium",
    rule: "PRESSURE-06 · live-claim",
    detector: "rules + model",
    copy: "A live activity claim is used to create pressure without a visible, verifiable source.",
  },
  {
    name: "Privacy zuckering",
    family: "Privacy",
    example: "“Share data with 847 partners.”",
    severity: "Critical",
    rule: "PRIVACY-01 · bundled-consent",
    detector: "rules + model",
    copy: "Consent for broad data sharing is bundled into a step that appears to be about something else.",
  },
];
