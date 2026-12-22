import { describe, expect, it } from "vitest";
import { plainStep } from "@/lib/plain-step";

describe("plainStep", () => {
  it.each([
    ["Perceived StreamVault — Account", "Read “StreamVault — Account”"],
    ["Found 2 dark pattern(s) · knowledge graph: 0 prior finding(s) on this site", "Found 2 tricks"],
    ["Found 1 dark pattern(s)", "Found 1 trick"],
    ["No dark patterns detected on this page · knowledge graph: 0 prior finding(s) on this site", "No tricks on this page"],
    ['Step 2: click "Yes, cancel my subscription"', "Clicking “Yes, cancel my subscription”"],
    ["Approval required before: final cancellation", "Waiting for your yes"],
    ["Something the agent has never said", "Something the agent has never said"],
  ])("%s", (raw, plain) => expect(plainStep(raw)).toBe(plain));
});
