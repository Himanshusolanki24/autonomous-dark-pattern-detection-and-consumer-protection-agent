import { describe, it, expect } from "vitest";
import {
  loginSchema,
  pairCodeSchema,
  parseOrThrow,
  registerSchema,
  startAgentSchema,
  subscriptionCreateSchema,
  subscriptionPatchSchema,
  targetUrlSchema,
} from "@/server/security/validation";

describe("auth schemas", () => {
  it("normalises registration input", () => {
    const parsed = registerSchema.parse({
      email: "  Person@Example.COM ",
      password: "TrapKiller2026",
      name: "  Person  ",
    });
    expect(parsed.email).toBe("person@example.com");
    expect(parsed.name).toBe("Person");
  });

  it("rejects bad registration input and unknown fields", () => {
    expect(registerSchema.safeParse({ email: "nope", password: "TrapKiller2026" }).success).toBe(false);
    expect(registerSchema.safeParse({ email: "a@b.co", password: "short" }).success).toBe(false);
    expect(
      registerSchema.safeParse({ email: "a@b.co", password: "TrapKiller2026", role: "admin" }).success
    ).toBe(false);
  });

  it("allows any non-empty login password so old policies still work", () => {
    expect(loginSchema.parse({ email: "A@B.CO", password: "x" }).email).toBe("a@b.co");
    expect(loginSchema.safeParse({ email: "a@b.co", password: "" }).success).toBe(false);
  });

  it("normalises pairing codes and rejects ambiguous characters", () => {
    expect(pairCodeSchema.parse({ code: "  abcd2345 " }).code).toBe("ABCD2345");
    expect(pairCodeSchema.safeParse({ code: "ABCD1234" }).success).toBe(false);
    expect(pairCodeSchema.safeParse({ code: "ABCD234" }).success).toBe(false);
    expect(pairCodeSchema.safeParse({ code: "ABCD23456" }).success).toBe(false);
  });
});

describe("target and run schemas", () => {
  it("adds https:// to a bare host", () => {
    expect(targetUrlSchema.parse("netflix.com/account")).toBe("https://netflix.com/account");
    expect(targetUrlSchema.parse("http://netflix.com")).toBe("http://netflix.com");
    expect(targetUrlSchema.parse("localhost:3000/demo")).toBe(
      "https://localhost:3000/demo"
    );
  });

  it("rejects non-web protocols", () => {
    expect(targetUrlSchema.safeParse("file:///etc/passwd").success).toBe(false);
    expect(targetUrlSchema.safeParse("javascript:alert(1)").success).toBe(false);
    expect(targetUrlSchema.safeParse("data:text/html,hi").success).toBe(false);
  });

  it("requires an explicit goal", () => {
    const missing = startAgentSchema.safeParse({ targetUrl: "https://netflix.com" });
    expect(missing.success).toBe(false);

    const parsed = startAgentSchema.parse({
      goal: "detect_dark_patterns",
      targetUrl: "https://netflix.com",
    });
    expect(parsed.goal).toBe("detect_dark_patterns");
    expect(parsed.source).toBe("manual");
  });

  it("rejects unknown goals and extra fields", () => {
    expect(
      startAgentSchema.safeParse({ goal: "cancel", targetUrl: "https://netflix.com" }).success
    ).toBe(false);
    expect(
      startAgentSchema.safeParse({
        goal: "cancel_subscription",
        targetUrl: "https://netflix.com",
        autoApprove: true,
      }).success
    ).toBe(false);
  });
});

describe("subscription schemas", () => {
  it("applies defaults and turns blank optional fields into null", () => {
    const parsed = subscriptionCreateSchema.parse({
      serviceName: "Netflix",
      accountUrl: "netflix.com/account",
      accountEmail: "",
      planName: "  ",
      price: "",
      notes: "",
    });
    expect(parsed.accountUrl).toBe("https://netflix.com/account");
    expect(parsed.accountEmail).toBeNull();
    expect(parsed.planName).toBeNull();
    expect(parsed.price).toBeNull();
    expect(parsed.notes).toBeNull();
    expect(parsed.currency).toBe("INR");
    expect(parsed.source).toBe("manual");
  });

  it("rejects a blank service name and an invalid account email", () => {
    expect(
      subscriptionCreateSchema.safeParse({ serviceName: " ", accountUrl: "netflix.com" }).success
    ).toBe(false);
    expect(
      subscriptionCreateSchema.safeParse({
        serviceName: "Netflix",
        accountUrl: "netflix.com",
        accountEmail: "not-an-email",
      }).success
    ).toBe(false);
  });

  it("requires at least one patch field", () => {
    expect(subscriptionPatchSchema.safeParse({}).success).toBe(false);
    expect(subscriptionPatchSchema.safeParse({ status: "paused" }).success).toBe(true);
    expect(subscriptionPatchSchema.safeParse({ status: "deleted" }).success).toBe(false);
  });
});

describe("parseOrThrow", () => {
  it("returns parsed data or throws a validation error", () => {
    expect(parseOrThrow(loginSchema, { email: "A@B.CO", password: "x" }).email).toBe("a@b.co");
    expect(() => parseOrThrow(loginSchema, { email: "bad", password: "x" })).toThrowError(
      /Invalid request/
    );
  });
});
