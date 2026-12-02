import { describe, it, expect, vi } from "vitest";
import type { AgentState } from "@/server/agent/state";
import type { RuntimeContext } from "@/server/agent/graph";

const page = vi.hoisted(() => ({
  current: {
    url: "https://shop.test/account",
    title: "Account",
    visibleText: "Manage your plan.",
    elements: [],
    pageState: "confirmation" as "confirmation" | "success" | "form" | "unknown",
  },
}));

vi.mock("@/server/browser/perception", () => ({
  perceive: async () => page.current,
}));
vi.mock("@/server/graph/neo4j", () => ({
  recordOutcome: async () => {},
}));
vi.mock("@/server/agent/events", () => ({ emitEvent: async () => {} }));

import { verifyNode } from "@/server/agent/agents/verification";

const state = (over: Partial<AgentState> = {}) =>
  ({
    sessionId: "s",
    userId: "u",
    goal: "cancel_subscription",
    targetUrl: "https://shop.test/account",
    status: "running",
    actionCount: 1,
    ...over,
  }) as AgentState;

const ctx = { browser: { page: {} }, supabase: {}, proofsDir: undefined } as unknown as RuntimeContext;

describe("verifyNode", () => {
  it("completes an inspection without cancellation markers", async () => {
    page.current = {
      url: "https://shop.test/account",
      title: "Account",
      visibleText: "Manage your plan. Cancel anytime.",
      elements: [],
      pageState: "confirmation",
    };
    const out = await verifyNode(state({ goal: "detect_dark_patterns" }), ctx);
    expect(out.status).toBe("completed");
    expect(out.errorMessage).toBeUndefined();
  });

  it("still requires a cancellation marker for a cancellation run", async () => {
    page.current = {
      url: "https://shop.test/account",
      title: "Account",
      visibleText: "Manage your plan.",
      elements: [],
      pageState: "confirmation",
    };
    const out = await verifyNode(state(), ctx);
    expect(out.status).toBe("failed");
    expect(out.errorMessage).toMatch(/not confirmed/i);
  });

  it("verifies a cancellation when the page confirms it", async () => {
    page.current = {
      url: "https://shop.test/cancelled",
      title: "Cancelled",
      visibleText: "Your subscription is cancelled.",
      elements: [],
      pageState: "success",
    };
    const out = await verifyNode(state(), ctx);
    expect(out.status).toBe("completed");
    expect(out.evidence).toMatch(/Verified/);
  });
});
