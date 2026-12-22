import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { SignJWT } from "jose";
import {
  JWT_AUDIENCE,
  JWT_ISSUER,
  resetJwtSecretCache,
  signSessionToken,
  verifySessionToken,
} from "@/server/auth/jwt";

const TEST_SECRET = "test-only-jwt-secret-that-is-long-enough-123456";

beforeEach(() => {
  vi.stubEnv("AUTH_JWT_SECRET", TEST_SECRET);
  resetJwtSecretCache();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetJwtSecretCache();
});

describe("session tokens", () => {
  it("round-trips identity claims", async () => {
    const { token, expiresAt } = await signSessionToken({
      sub: "user-1",
      email: "person@example.com",
      name: "Person",
      ver: 3,
    });

    expect(token.split(".")).toHaveLength(3);
    expect(new Date(expiresAt).getTime()).toBeGreaterThan(Date.now());

    const claims = await verifySessionToken(token);
    expect(claims).toEqual({
      sub: "user-1",
      email: "person@example.com",
      name: "Person",
      ver: 3,
      iat: expect.any(Number),
    });
  });

  it("rejects a tampered payload", async () => {
    const { token } = await signSessionToken({
      sub: "user-1",
      email: "person@example.com",
      name: null,
      ver: 1,
    });
    const [header, payload, signature] = token.split(".");
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString());
    decoded.sub = "someone-else";
    const forged = [
      header,
      Buffer.from(JSON.stringify(decoded)).toString("base64url"),
      signature,
    ].join(".");

    await expect(verifySessionToken(forged)).resolves.toBeNull();
  });

  it("rejects a token signed with another secret", async () => {
    const { token } = await signSessionToken({
      sub: "user-1",
      email: "person@example.com",
      name: null,
      ver: 1,
    });

    vi.stubEnv("AUTH_JWT_SECRET", "a-completely-different-secret-that-is-long-1234");
    resetJwtSecretCache();

    await expect(verifySessionToken(token)).resolves.toBeNull();
  });

  it("rejects expired tokens", async () => {
    const now = Math.floor(Date.now() / 1000);
    const expired = await new SignJWT({
      email: "person@example.com",
      name: null,
      ver: 1,
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setSubject("user-1")
      .setIssuer(JWT_ISSUER)
      .setAudience(JWT_AUDIENCE)
      .setIssuedAt(now - 120)
      .setExpirationTime(now - 60)
      .sign(new TextEncoder().encode(TEST_SECRET));

    await expect(verifySessionToken(expired)).resolves.toBeNull();
  });

  it("rejects the wrong issuer or audience", async () => {
    const secret = new TextEncoder().encode(TEST_SECRET);
    const wrongIssuer = await new SignJWT({ email: "p@example.com", name: null, ver: 1 })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("user-1")
      .setIssuer("somebody-else")
      .setAudience(JWT_AUDIENCE)
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(secret);
    const wrongAudience = await new SignJWT({ email: "p@example.com", name: null, ver: 1 })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("user-1")
      .setIssuer(JWT_ISSUER)
      .setAudience("another-app")
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(secret);

    await expect(verifySessionToken(wrongIssuer)).resolves.toBeNull();
    await expect(verifySessionToken(wrongAudience)).resolves.toBeNull();
  });

  it("rejects a token without the revocation claim", async () => {
    const token = await new SignJWT({ email: "p@example.com", name: null })
      .setProtectedHeader({ alg: "HS256" })
      .setSubject("user-1")
      .setIssuer(JWT_ISSUER)
      .setAudience(JWT_AUDIENCE)
      .setIssuedAt()
      .setExpirationTime("1h")
      .sign(new TextEncoder().encode(TEST_SECRET));

    await expect(verifySessionToken(token)).resolves.toBeNull();
  });

  it("refuses to sign in production without AUTH_JWT_SECRET", async () => {
    vi.stubEnv("AUTH_JWT_SECRET", "");
    vi.stubEnv("NODE_ENV", "production");
    resetJwtSecretCache();

    await expect(
      signSessionToken({ sub: "u", email: "p@example.com", name: null, ver: 1 })
    ).rejects.toThrow(/AUTH_JWT_SECRET/);
  });
});
