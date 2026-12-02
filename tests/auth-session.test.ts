import { describe, it, expect } from "vitest";
import { randomUUID } from "node:crypto";
import { bumpTokenVersion, createUser } from "@/server/auth/users";
import { issueSession, requireUser } from "@/server/auth/session";

const password = "TrapKiller2026";

async function fixture() {
  const user = await createUser({
    email: `session-${randomUUID()}@example.com`,
    password,
  });
  const session = await issueSession(user);
  return { user, session };
}

function cookieRequest(cookie: string, headers: Record<string, string> = {}) {
  return new Request("http://localhost:3000/api/subscriptions", {
    method: "POST",
    headers: { cookie, ...headers },
  });
}

describe("requireUser", () => {
  it("accepts a cookie session with the matching CSRF token", async () => {
    const { user, session } = await fixture();
    const cookie = `tk_session=${session.token}; tk_csrf=${session.csrfToken}`;
    const req = cookieRequest(cookie, { "x-csrf-token": session.csrfToken });

    await expect(requireUser(req)).resolves.toMatchObject({ id: user.id });
  });

  it("rejects a cookie write without the CSRF token", async () => {
    const { session } = await fixture();
    const cookie = `tk_session=${session.token}; tk_csrf=${session.csrfToken}`;

    await expect(requireUser(cookieRequest(cookie))).rejects.toMatchObject({
      code: "UNAUTHENTICATED",
    });
  });

  it("rejects a cookie write when the CSRF cookie is missing", async () => {
    const { session } = await fixture();
    const cookie = `tk_session=${session.token}`;
    const req = cookieRequest(cookie, { "x-csrf-token": session.csrfToken });

    await expect(requireUser(req)).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });

  it("rejects a cookie write from another origin", async () => {
    const { session } = await fixture();
    const cookie = `tk_session=${session.token}; tk_csrf=${session.csrfToken}`;
    const req = cookieRequest(cookie, {
      "x-csrf-token": session.csrfToken,
      origin: "https://evil.example",
    });

    await expect(requireUser(req)).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("does not require CSRF for bearer-token writes", async () => {
    const { user, session } = await fixture();
    const req = new Request("http://localhost:3000/api/subscriptions", {
      method: "POST",
      headers: { authorization: `Bearer ${session.token}` },
    });

    await expect(requireUser(req)).resolves.toMatchObject({ id: user.id });
  });

  it("rejects a token revoked by a token_version bump", async () => {
    const { user, session } = await fixture();
    await bumpTokenVersion(user.id);

    const req = new Request("http://localhost:3000/api/subscriptions", {
      method: "POST",
      headers: { authorization: `Bearer ${session.token}` },
    });

    await expect(requireUser(req)).rejects.toMatchObject({ code: "UNAUTHENTICATED" });
  });
});
