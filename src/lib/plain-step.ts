/** The agent's log lines, in words a person would use. Unknown lines pass through. */
const RULES: [RegExp, string][] = [
  [/\s*·\s*knowledge graph:.*$/i, ""],
  [/^Perceiving the current page$/, "Reading the page"],
  [/^Perceived (.+)$/, "Read “$1”"],
  [/^Scanning the page for dark patterns$/, "Looking for tricks"],
  [/^No dark patterns detected.*$/, "No tricks on this page"],
  [/^Found 1 dark pattern\(s\)$/, "Found 1 trick"],
  [/^Found (\d+) dark pattern\(s\)$/, "Found $1 tricks"],
  [/^Planning the next step$/, "Choosing the next step"],
  [/^Step \d+: click "(.*)"$/, "Clicking “$1”"],
  [/^Step \d+ failed; retrying$/, "That did not work, trying again"],
  [/^Executed click$/, "Clicked"],
  [/^Executed (.+)$/, "Done: $1"],
  [/^Approval required before: .*$/, "Waiting for your yes"],
  [/^Verifying the outcome$/, "Checking the result"],
  [/^(?:Task complete|Outcome verified) — cancellation confirmed$/, "The page says it is cancelled"],
  [/^Task completed successfully$/, "Finished"],
];

export function plainStep(message: string): string {
  return RULES.reduce((text, [find, put]) => text.replace(find, put), message);
}
