export type Severity = "Low" | "Medium" | "High" | "Critical";

export interface Pattern {
  name: string;
  family: string;
  example: string;
  severity: Severity;
  copy: string;
}

export const PATTERNS: Pattern[] = [
  {
    name: "Confirmshaming",
    family: "Copy",
    example: "“No thanks, I like paying more.”",
    severity: "High",
    copy: "A decline option is written as a self-deprecating admission, so saying no feels unreasonable.",
  },
  {
    name: "False urgency",
    family: "Pressure",
    example: "“Offer ends in 04:59.”",
    severity: "High",
    copy: "A countdown creates a deadline that is not tied to a real inventory, billing, or policy event.",
  },
  {
    name: "Scarcity",
    family: "Pressure",
    example: "“Only 2 left at this price.”",
    severity: "Medium",
    copy: "Availability is presented as nearly exhausted without a stock source the page can substantiate.",
  },
  {
    name: "Forced continuity",
    family: "Billing",
    example: "“Your free trial converts automatically.”",
    severity: "High",
    copy: "A trial becomes a paid plan without a clear, timely reminder before the first charge.",
  },
  {
    name: "Roach motel",
    family: "Friction",
    example: "“Cancel by phone, weekdays 9–5.”",
    severity: "High",
    copy: "Joining takes one click; leaving requires a channel, a queue, or a business-hours call.",
  },
  {
    name: "Drip pricing",
    family: "Pricing",
    example: "“Service fee added at checkout.”",
    severity: "High",
    copy: "Fees appear late in the flow, so the advertised price is not the price the user ends up paying.",
  },
  {
    name: "Bait and switch",
    family: "Misleading",
    example: "“Advertised price, different product.”",
    severity: "Critical",
    copy: "The promoted offer changes materially at the next step — price, plan, or the product itself.",
  },
  {
    name: "Disguised ads",
    family: "Misleading",
    example: "“Sponsored result styled as editorial.”",
    severity: "Medium",
    copy: "Paid placement is styled to look like neutral content, a search result, or a product recommendation.",
  },
  {
    name: "Nagging",
    family: "Friction",
    example: "“Ask again on every page load.”",
    severity: "Medium",
    copy: "A request the user already declined returns repeatedly, interrupting the task they came to do.",
  },
  {
    name: "Obstruction",
    family: "Friction",
    example: "“Six screens to reach cancel.”",
    severity: "High",
    copy: "The page adds steps, interstitials, or unrelated questions to a task the user already chose to do.",
  },
  {
    name: "Sneaking",
    family: "Default",
    example: "“Item added to cart by default.”",
    severity: "High",
    copy: "An option is selected before the user acts, so inaction is treated as consent.",
  },
  {
    name: "Social proof",
    family: "Pressure",
    example: "“12 people are viewing this.”",
    severity: "Medium",
    copy: "A live activity claim is used to create pressure without a visible, verifiable source.",
  },
  {
    name: "Privacy zuckering",
    family: "Privacy",
    example: "“Share data with 847 partners.”",
    severity: "Critical",
    copy: "Consent for broad data sharing is bundled into a step that appears to be about something else.",
  },
];

/** The address of a pattern's entry in the library, as in /patterns#nagging. */
export const slug = (name: string) => name.toLowerCase().replace(/\W+/g, "-");
