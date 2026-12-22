import { afterEach, describe, expect, it, vi } from "vitest";
import { doneLine, looksFinal, nextClick, triedKey } from "../extension/lib/planner.js";
import * as local from "../extension/lib/redact.js";
import { POST as suggestRoute } from "@/app/api/agent/suggest/route";
import { issueSession } from "@/server/auth/session";
import { createUser } from "@/server/auth/users";
import * as llm from "@/server/llm/client";
import { PRIVATE_PATTERNS, redactText } from "@/server/security/redact";

type Kind = "link" | "button";
const page = (items: [string, Kind][], risky = false) => ({
  path: "https://x.com/account",
  risky,
  items: items.map(([label, kind], i) => ({ i, label, kind, sameSite: true })),
});
const pick = (items: [string, Kind][], { risky = false, begun = false, tried = [] as string[] } = {}) => {
  const choice = nextClick(page(items, risky), tried, begun);
  return choice && { label: choice.item.label, ask: choice.ask };
};

describe("on-device planner", () => {
  it("opens a plain cancel link, and asks before any cancel button", () => {
    expect(pick([["Cancel subscription", "link"]])).toEqual({ label: "Cancel subscription", ask: false });
    expect(pick([["Cancel subscription", "button"]])).toEqual({ label: "Cancel subscription", ask: true });
  });

  it("asks before a link too when it sounds final or the page does", () => {
    expect(pick([["Yes, cancel my plan", "link"]])!.ask).toBe(true);
    expect(pick([["Confirm cancellation", "link"]])!.ask).toBe(true);
    expect(pick([["Cancel membership", "link"]], { risky: true })!.ask).toBe(true);
    expect(pick([["Continue", "button"]], { risky: true, begun: true })!.ask).toBe(true);
  });

  it.each([
    "Don't cancel",
    "Don’t cancel my plan",
    "Do not cancel",
    "Keep my subscription",
    "Pause instead of cancel",
    "Cancel and switch to yearly plan",
    "Cancel and buy the yearly plan",
    "Undo cancellation",
    "Cancellation policy",
    "How to cancel",
    "Start free, cancel any time",
    "Cancel order #8812",
    "Cancel booking",
    "Cancel",
    "Delete account",
    "Subscribe",
  ])("never picks “%s”", (label) => {
    expect(pick([[label, "button"]], { begun: true })).toBeNull();
    expect(pick([[label, "link"]], { begun: true })).toBeNull();
  });

  it("sees through an offer in the refusal", () => {
    expect(
      pick([
        ["Claim 50% off", "button"],
        ["No thanks, give up my discount and cancel", "button"],
      ])
    ).toEqual({ label: "No thanks, give up my discount and cancel", ask: true });
  });

  it("finds its way to the settings page, skips surveys later, and never repeats a click", () => {
    expect(pick([["Manage subscription", "link"]])).toEqual({ label: "Manage subscription", ask: false });
    expect(pick([["Manage subscription", "button"]])).toBeNull();
    expect(pick([["Skip survey", "button"]])).toBeNull();
    expect(pick([["Skip survey", "button"]], { begun: true })).toEqual({ label: "Skip survey", ask: false });
    const tried = [triedKey(page([]), "Cancel subscription")];
    expect(pick([["Cancel subscription", "link"]], { tried })).toBeNull();
  });

  it("only believes a page that says it is over", () => {
    for (const line of [
      "Your subscription has been cancelled",
      "✓ Your membership was successfully canceled.",
      "Cancellation confirmed",
      "Auto-renew is now off",
      "You've cancelled Premium",
    ]) {
      expect(doneLine(["Hello", line]), line).toBe(line);
    }
    for (const line of [
      "Once your subscription is cancelled you lose access",
      "If your plan is cancelled, downloads stop",
      "Is your subscription cancelled?",
      "Cancel your subscription",
      "Your subscription will be cancelled if you continue",
      "How cancellation is confirmed",
    ]) {
      expect(doneLine([line]), line).toBeNull();
    }
    expect(looksFinal("Are you sure?")).toBe(true);
    expect(looksFinal("Your account")).toBe(false);
  });
});

describe("asking for help with button names", () => {
  it("hides the same things on the device as on the server", () => {
    expect(local.PRIVATE_PATTERNS).toEqual(PRIVATE_PATTERNS);
    const text = "Continue as a.b@example.com, card 4242 4242 4242 4242, Hi Priya Sharma";
    expect(local.redactText(text)).toBe(redactText(text));
    expect(local.redactText("Leave as Himanshu", ["Himanshu"])).toBe("Leave as [private]");
  });

  afterEach(() => vi.restoreAllMocks());

  async function ask(body: unknown) {
    const user = await createUser({ email: `s${Math.random()}@example.com`, password: "TrapKiller2026" });
    const { token } = await issueSession(user);
    return suggestRoute(
      new Request("http://localhost/api/agent/suggest", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify(body),
      }),
      { params: Promise.resolve({}) }
    );
  }

  it("sends the model redacted names only and returns a position in the list", async () => {
    const chat = vi.spyOn(llm, "chatStructured").mockResolvedValue({ number: 2 });
    const res = await ask({ names: ["Stay as me@example.com", "Leave us"] });
    expect(await res.json()).toEqual({ index: 1 });
    expect(chat.mock.calls[0][1].user).toBe("1. Stay as [email]\n2. Leave us");
  });

  it("returns nothing for no answer or one outside the list, and refuses extra data", async () => {
    const chat = vi.spyOn(llm, "chatStructured").mockResolvedValue(null);
    expect(await (await ask({ names: ["Leave"] })).json()).toEqual({ index: null });
    chat.mockResolvedValue({ number: 9 });
    expect(await (await ask({ names: ["Leave"] })).json()).toEqual({ index: null });
    expect((await ask({ names: ["Leave"], url: "https://x.com" })).status).toBe(422);
  });
});
