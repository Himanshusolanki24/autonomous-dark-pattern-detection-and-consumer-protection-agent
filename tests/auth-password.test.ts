import { describe, it, expect } from "vitest";
import {
  getDummyPasswordRecord,
  hashPassword,
  passwordProblem,
  verifyPassword,
} from "@/server/auth/password";

describe("hashPassword", () => {
  it("produces a verifiable scrypt record", async () => {
    const record = await hashPassword("correct horse battery staple 1");
    expect(record.hash).toMatch(/^[0-9a-f]{128}$/);
    expect(record.salt).toMatch(/^[0-9a-f]{32}$/);
    expect(record.params).toBe("scrypt$16384$8$1$64");
    await expect(
      verifyPassword("correct horse battery staple 1", record)
    ).resolves.toBe(true);
  });

  it("uses a fresh salt for every record", async () => {
    const a = await hashPassword("same password 1");
    const b = await hashPassword("same password 1");
    expect(a.salt).not.toBe(b.salt);
    expect(a.hash).not.toBe(b.hash);
  });

  it("normalises unicode before hashing", async () => {
    // NFKC turns the composed and decomposed forms into the same string.
    const record = await hashPassword("caf\u00e9 password 1");
    await expect(verifyPassword("cafe\u0301 password 1", record)).resolves.toBe(true);
  });
});

describe("verifyPassword", () => {
  it("rejects the wrong password", async () => {
    const record = await hashPassword("right password 1");
    await expect(verifyPassword("wrong password 1", record)).resolves.toBe(false);
  });

  it("rejects malformed records instead of throwing", async () => {
    await expect(verifyPassword("x", null)).resolves.toBe(false);
    await expect(verifyPassword("x", {})).resolves.toBe(false);
    await expect(
      verifyPassword("x", { hash: "not-hex", salt: "abcd" })
    ).resolves.toBe(false);
    await expect(
      verifyPassword("x", { hash: "00".repeat(64), salt: "abcd" })
    ).resolves.toBe(false);
  });

  it("reuses one dummy record for unknown-email timing", async () => {
    const a = await getDummyPasswordRecord();
    const b = await getDummyPasswordRecord();
    expect(a).toBe(b);
    await expect(
      verifyPassword("anything", a)
    ).resolves.toBe(false);
  });
});

describe("passwordProblem", () => {
  it("accepts a password with a letter, a number and enough length", () => {
    expect(passwordProblem("TrapKiller2026")).toBeNull();
  });

  it("rejects short, long and single-character-class passwords", () => {
    expect(passwordProblem("short1")).toMatch(/10 characters/);
    expect(passwordProblem("a1".repeat(65))).toMatch(/128 characters/);
    expect(passwordProblem("onlyletters")).toMatch(/letter and one number/);
    expect(passwordProblem("1234567890")).toMatch(/letter and one number/);
  });
});
