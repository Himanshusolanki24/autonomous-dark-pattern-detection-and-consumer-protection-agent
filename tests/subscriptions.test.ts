import { describe, it, expect } from "vitest";
import { randomUUID } from "node:crypto";
import {
  createSubscription,
  deleteSubscription,
  getSubscriptionOwned,
  listSubscriptions,
  normalizeAccountUrl,
  normalizeDomain,
  updateSubscription,
} from "@/server/db/subscriptions";
import { createUser } from "@/server/auth/users";
import { createDevClient } from "@/server/supabase/dev-store";
import type { DbClient } from "@/server/supabase/types";

const db = createDevClient() as unknown as DbClient;
const password = "TrapKiller2026";

async function user() {
  return createUser({ email: `sub-${randomUUID()}@example.com`, password });
}

describe("normalizeDomain", () => {
  it("lower-cases and strips www", () => {
    expect(normalizeDomain("https://WWW.Netflix.COM/account")).toBe("netflix.com");
    expect(normalizeDomain("http://netflix.com:8080/billing")).toBe("netflix.com");
  });

  it("keeps subdomains distinct from the apex", () => {
    expect(normalizeDomain("https://help.netflix.com")).toBe("help.netflix.com");
  });

  it("falls back to a lower-cased string for invalid input", () => {
    expect(normalizeDomain("Not A URL")).toBe("not a url");
  });
});

describe("normalizeAccountUrl", () => {
  it("drops query strings and fragments", () => {
    expect(normalizeAccountUrl("https://netflix.com/account?session=secret#billing")).toBe(
      "https://netflix.com/account"
    );
  });

  it("leaves a URL without query or fragment unchanged", () => {
    expect(normalizeAccountUrl("https://netflix.com/account")).toBe(
      "https://netflix.com/account"
    );
  });
});

describe("subscription accounts", () => {
  it("creates an account with a normalized domain", async () => {
    const owner = await user();
    const row = await createSubscription(db, owner.id, {
      serviceName: "Netflix",
      accountUrl: "https://www.netflix.com/account",
      planName: "Premium",
      price: "649",
      currency: "INR",
      source: "extension",
    });

    expect(row.user_id).toBe(owner.id);
    expect(row.domain).toBe("netflix.com");
    expect(row.account_url).toBe("https://www.netflix.com/account");
    expect(row.status).toBe("active");
    expect(row.source).toBe("extension");
  });

  it("stores the account URL without query strings or fragments", async () => {
    const owner = await user();
    const row = await createSubscription(db, owner.id, {
      serviceName: "Netflix",
      accountUrl: "https://netflix.com/account?session=secret#billing",
    });

    expect(row.account_url).toBe("https://netflix.com/account");
  });

  it("rejects a second account on the same domain for one user", async () => {
    const owner = await user();
    await createSubscription(db, owner.id, {
      serviceName: "Netflix",
      accountUrl: "https://www.netflix.com/account",
    });

    await expect(
      createSubscription(db, owner.id, {
        serviceName: "Netflix billing",
        accountUrl: "https://netflix.com/billing",
      })
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("allows different users to track the same domain", async () => {
    const a = await user();
    const b = await user();
    await createSubscription(db, a.id, {
      serviceName: "Netflix",
      accountUrl: "https://netflix.com/account",
    });
    await expect(
      createSubscription(db, b.id, {
        serviceName: "Netflix",
        accountUrl: "https://netflix.com/account",
      })
    ).resolves.toMatchObject({ user_id: b.id });
  });

  it("scopes reads and writes to the owner", async () => {
    const owner = await user();
    const stranger = await user();
    const row = await createSubscription(db, owner.id, {
      serviceName: "Spotify",
      accountUrl: "https://open.spotify.com/account",
    });

    await expect(getSubscriptionOwned(db, stranger.id, row.id)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(
      updateSubscription(db, stranger.id, row.id, { planName: "Hacked" })
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expect(deleteSubscription(db, stranger.id, row.id)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });

    const ownerRows = await listSubscriptions(db, owner.id);
    expect(ownerRows.map((r) => r.id)).toContain(row.id);
    const strangerRows = await listSubscriptions(db, stranger.id);
    expect(strangerRows.map((r) => r.id)).not.toContain(row.id);
  });

  it("updates only provided fields and deletes for the owner", async () => {
    const owner = await user();
    const row = await createSubscription(db, owner.id, {
      serviceName: "YouTube",
      accountUrl: "https://youtube.com/account",
      planName: "Individual",
    });

    const updated = await updateSubscription(db, owner.id, row.id, {
      planName: "Family",
      status: "paused",
    });
    expect(updated.plan_name).toBe("Family");
    expect(updated.status).toBe("paused");
    expect(updated.service_name).toBe("YouTube");

    await deleteSubscription(db, owner.id, row.id);
    await expect(getSubscriptionOwned(db, owner.id, row.id)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});
