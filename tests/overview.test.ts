import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/overview/route";
import { authRequired, issueSession } from "@/server/auth/session";
import { createUser } from "@/server/auth/users";
import { createAdminClient } from "@/server/supabase/admin";

const ctx = { params: Promise.resolve({}) };
const call = (token?: string) =>
  GET(new Request("http://localhost/api/overview?tz=Asia/Calcutta", { headers: token ? { authorization: `Bearer ${token}` } : {} }), ctx);

describe("GET /api/overview", () => {
  it("counts only the person's own runs, tricks and steps", async () => {
    const db = createAdminClient();
    const tokens: string[] = [];
    for (const [i, name] of ["mine", "other"].entries()) {
      const user = await createUser({ email: `${name}@example.com`, password: "Correct-horse-9!", name });
      const id = `run-${name}`;
      const now = new Date().toISOString();
      await db.from("agent_sessions").insert({ id, user_id: user.id, goal: "cancel_subscription", target_url: "https://www.x.com/a", status: "approval_required", created_at: now } as never);
      for (let k = 0; k <= i; k++) await db.from("dark_pattern_detections").insert({ session_id: id, user_id: user.id, pattern_type: "confirmshaming", created_at: now } as never);
      await db.from("agent_events").insert({ session_id: id, user_id: user.id, message: "x", created_at: now } as never);
      tokens.push((await issueSession(user)).token);
    }
    const body = await (await call(tokens[0])).json();
    const data = body.data ?? body;
    expect(data.runs).toMatchObject([{ id: "run-mine", name: "x.com", kind: "cancel", status: "approval_required", traps: 1 }]);
    expect(data.traps).toEqual({ total: 1, byType: [{ type: "confirmshaming", count: 1 }] });
    expect(data.days).toHaveLength(14);
    expect(data.days.at(-1).steps).toBe(1);
    expect(data.extensionConnected).toBe(false);
  });

  it("is closed to people who are not signed in, on every machine", async () => {
    expect(authRequired()).toBe(true);
    expect((await call()).status).toBe(401);
  });
});
