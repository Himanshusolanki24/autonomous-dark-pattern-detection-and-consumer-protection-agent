import { mkdtemp, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DELETE } from "@/app/api/account/route";
import { issueSession } from "@/server/auth/session";
import { createUser, DEMO_USER_EMAIL, ensureDemoUser, findUserById, resetDemoUserCache, verifyLogin } from "@/server/auth/users";
import { createAdminClient } from "@/server/supabase/admin";

const PASSWORD = "Correct-horse-9!";
const ctx = { params: Promise.resolve({}) };
const call = (token: string, password: string) =>
  DELETE(
    new Request("http://localhost/api/account", {
      method: "DELETE",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify({ password }),
    }),
    ctx
  );

afterEach(() => vi.unstubAllEnvs());

describe("DELETE /api/account", () => {
  it("needs the password, then removes the person's rows and files and nobody else's", async () => {
    const proofs = await mkdtemp(join(tmpdir(), "tk-proofs-"));
    vi.stubEnv("PROOFS_DIR", proofs);
    const db = createAdminClient();
    const people = [];
    for (const name of ["gone", "stays"]) {
      const user = await createUser({ email: `${name}@example.com`, password: PASSWORD, name });
      const id = `session-${name}`;
      await db.from("agent_sessions").insert({ id, user_id: user.id, goal: "cancel_subscription", target_url: "https://x.com", status: "completed" } as never);
      await db.from("subscriptions").insert({ user_id: user.id, service_name: "X", domain: "x.com", account_url: "https://x.com" } as never);
      await db.from("audit_logs").insert({ user_id: user.id, action: "test" } as never);
      await writeFile(join(proofs, `proof_${id}_1.png`), "x");
      people.push({ user, token: (await issueSession(user)).token });
    }
    const [gone, stays] = people;

    expect((await call(gone.token, "wrong-password")).status).toBe(422);
    expect(await findUserById(gone.user.id)).not.toBeNull();

    const res = await call(gone.token, PASSWORD);
    expect(res.status).toBe(200);
    expect(await findUserById(gone.user.id)).toBeNull();
    for (const table of ["agent_sessions", "subscriptions", "audit_logs"] as const) {
      expect((await db.from(table).select("id").eq("user_id", gone.user.id)).data).toEqual([]);
      expect((await db.from(table).select("id").eq("user_id", stays.user.id)).data).toHaveLength(1);
    }
    expect(await readdir(proofs)).toEqual(["proof_session-stays_1.png"]);

    vi.stubEnv("AUTH_REQUIRED", "true");
    expect((await call(gone.token, PASSWORD)).status).toBe(401);
  });

  it("keeps the shared demo account", async () => {
    const demo = await ensureDemoUser();
    const res = await call((await issueSession(demo!)).token, "anything");
    expect(res.status).toBe(403);
  });
});

describe("demo password", () => {
  it("does not work unless the operator sets one, and follows a change", async () => {
    vi.stubEnv("DEMO_PASSWORD", "");
    resetDemoUserCache();
    await ensureDemoUser();
    expect(await verifyLogin(DEMO_USER_EMAIL, "TrapKiller!2026")).toBeNull();

    vi.stubEnv("DEMO_PASSWORD", "operator-chosen-1");
    resetDemoUserCache();
    await ensureDemoUser();
    expect(await verifyLogin(DEMO_USER_EMAIL, "operator-chosen-1")).not.toBeNull();
  });
});
