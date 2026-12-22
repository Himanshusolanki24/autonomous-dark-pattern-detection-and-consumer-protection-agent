import { afterEach, describe, expect, it, vi } from "vitest";
import { redactText, redactUrl, redactedTarget } from "@/server/security/redact";
import { chat } from "@/server/llm/client";

describe("redactText", () => {
  it.each([
    ["Signed in as asha.rao+tv@example.co.in today", "Signed in as [email] today"],
    ["Pay with asha@okaxis now", "Pay with [payment id] now"],
    ["Card 4111 1111 1111 1111 saved", "Card [card] saved"],
    ["Visa •••• 4291", "Visa [card]"],
    ["Visa **** **** **** 4291", "Visa [card]"],
    ["Mastercard ending in 4291.", "Mastercard ending in [card]."],
    ["Call +91 98765 43210 today", "Call [phone] today"],
    ["Mobile 9876543210", "Mobile [phone]"],
    ["Phone (415) 555-0132", "Phone [phone]"],
    ["Aadhaar 1234 5678 9012", "Aadhaar [id]"],
    ["PAN ABCDE1234F", "PAN [id]"],
    ["Hi Asha Rao, your plan renews", "Hi [name], your plan renews"],
    ["Welcome back, Asha!", "Welcome back, [name]!"],
  ])("%s", (input, expected) => expect(redactText(input)).toBe(expected));

  it.each([
    "Only 2 left at this price. Offer ends in 04:59.",
    "₹10,247 total, then ₹649 / month from 16 Sep 2026",
    "Confirmation SV-2026-0916-CX, order 1234567890123456",
    "Welcome to StreamVault. Hello there, 142 hours watched",
    "Yes, cancel my subscription",
  ])("leaves ordinary wording alone: %s", (text) => expect(redactText(text)).toBe(text));

  it("removes the account holder's own details wherever they appear", () => {
    expect(redactText("Plan owner: Asha Rao (asha rao)", ["Asha Rao"])).toBe("Plan owner: [private] ([private])");
  });

  it("gives the same answer when run twice", () => {
    const once = redactText("Hi Asha, card •••• 4291, a@b.com");
    expect(redactText(once)).toBe(once);
  });
});

describe("redactUrl", () => {
  it("drops query strings and fragments, and cleans the path", () => {
    expect(redactUrl("https://x.com/u/a%40b.com/plan?token=abc#k")).toBe("https://x.com/u/[email]/plan");
    expect(redactUrl("https://x.com/account?session=1")).toBe("https://x.com/account");
  });
});

describe("redactedTarget", () => {
  it("still finds the real button behind a redacted label", () => {
    const t = redactedTarget("Continue as [email]")!;
    expect(t.exact.test("Continue as asha@example.com")).toBe(true);
    expect(t.exact.test("Continue as guest and asha")).toBe(true);
    expect(t.exact.test("Cancel as asha@example.com")).toBe(false);
    expect(redactedTarget("Cancel plan")).toBeNull();
  });
});

describe("model requests", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("never carry an email or a card, even when a caller forgets", async () => {
    vi.stubEnv("LLM_API_KEY", "test-key");
    const fetch = vi.fn().mockResolvedValue(Response.json({ choices: [{ message: { content: "ok" } }] }));
    vi.stubGlobal("fetch", fetch);
    await chat({ system: "s", user: "Page: asha@example.com paid with 4111 1111 1111 1111" });
    const body = fetch.mock.calls[0][1].body as string;
    expect(body).toContain("[email] paid with [card]");
    expect(body).not.toMatch(/asha|4111/);
  });
});
