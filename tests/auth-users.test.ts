import { describe, it, expect } from "vitest";
import { randomUUID } from "node:crypto";
import {
  bumpTokenVersion,
  consumePairingCode,
  createPairingCode,
  createUser,
  findUserByEmail,
  hashPairingCode,
  verifyLogin,
} from "@/server/auth/users";
import { createAdminClient } from "@/server/supabase/admin";

const password = "TrapKiller2026";

function uniqueEmail() {
  return `user-${randomUUID()}@example.com`;
}

describe("accounts", () => {
  it("stores a lower-cased email and a hashed password, then logs in", async () => {
    const email = `Mixed-${randomUUID()}@Example.com`;
    const created = await createUser({ email, password, name: "  Person  " });

    expect(created.email).toBe(email.toLowerCase());
    expect(created.name).toBe("Person");
    expect(created.password_hash).toMatch(/^[0-9a-f]{128}$/);
    expect(created.password_salt).toMatch(/^[0-9a-f]{32}$/);
    expect(created.password_hash).not.toContain(password);

    const byEmail = await findUserByEmail(email.toUpperCase());
    expect(byEmail?.id).toBe(created.id);

    await expect(verifyLogin(email, password)).resolves.toMatchObject({
      id: created.id,
    });
    await expect(verifyLogin(email, "wrong password 1")).resolves.toBeNull();
    await expect(
      verifyLogin(`missing-${randomUUID()}@example.com`, password)
    ).resolves.toBeNull();
  });

  it("refuses duplicate emails case-insensitively", async () => {
    const email = uniqueEmail();
    await createUser({ email, password });
    await expect(
      createUser({ email: email.toUpperCase(), password })
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("refuses a password that fails the policy", async () => {
    await expect(
      createUser({ email: uniqueEmail(), password: "short" })
    ).rejects.toMatchObject({ code: "INVALID_REQUEST" });
  });

  it("bumps token_version so old JWTs can be revoked", async () => {
    const user = await createUser({ email: uniqueEmail(), password });
    expect(user.token_version).toBe(1);

    await bumpTokenVersion(user.id);

    const updated = await findUserByEmail(user.email);
    expect(updated?.token_version).toBe(2);
  });
});

describe("pairing codes", () => {
  it("creates an 8-character code and stores only its hash", async () => {
    const user = await createUser({ email: uniqueEmail(), password });
    const { code, expiresAt } = await createPairingCode(user.id);

    expect(code).toMatch(/^[A-Z2-9]{8}$/);
    expect(new Date(expiresAt).getTime()).toBeGreaterThan(Date.now());

    const { data } = await createAdminClient()
      .from("extension_pairings")
      .select("*")
      .eq("user_id", user.id);
    const rows = (data ?? []) as unknown as { code_hash: string }[];
    expect(rows).toHaveLength(1);
    expect(rows[0].code_hash).toBe(hashPairingCode(code));
    expect(rows[0].code_hash).not.toBe(code);
    expect(rows[0].code_hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("consumes a code exactly once", async () => {
    const user = await createUser({ email: uniqueEmail(), password });
    const { code } = await createPairingCode(user.id);

    const first = await consumePairingCode(code);
    expect(first?.id).toBe(user.id);

    await expect(consumePairingCode(code)).resolves.toBeNull();
  });

  it("accepts lower-case and padded input", async () => {
    const user = await createUser({ email: uniqueEmail(), password });
    const { code } = await createPairingCode(user.id);

    const consumed = await consumePairingCode(`  ${code.toLowerCase()}  `);
    expect(consumed?.id).toBe(user.id);
  });

  it("rejects unknown, malformed and expired codes", async () => {
    await expect(consumePairingCode("AAAAAAAA")).resolves.toBeNull();
    await expect(consumePairingCode("short")).resolves.toBeNull();
    await expect(consumePairingCode("AAAA0AAA")).resolves.toBeNull();

    const user = await createUser({ email: uniqueEmail(), password });
    const code = "ABCDEFGH";
    await createAdminClient()
      .from("extension_pairings")
      .insert({
        user_id: user.id,
        code_hash: hashPairingCode(code),
        expires_at: new Date(Date.now() - 60_000).toISOString(),
        used_at: null,
      });

    await expect(consumePairingCode(code)).resolves.toBeNull();
  });
});
