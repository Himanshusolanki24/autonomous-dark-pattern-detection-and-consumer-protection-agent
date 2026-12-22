import { createHash, generateKeyPairSync, randomBytes, randomUUID, sign, type KeyObject } from "node:crypto";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isoCBOR } from "@simplewebauthn/server/helpers";
import { DELETE as deleteAccountRoute } from "@/app/api/account/route";
import { POST as optionsRoute } from "@/app/api/auth/passkey/options/route";
import { POST as verifyRoute } from "@/app/api/auth/passkey/verify/route";
import { GET as methodsRoute } from "@/app/api/auth/passkeys/route";
import { DELETE as removeRoute } from "@/app/api/auth/passkeys/[id]/route";
import { POST as recoverRoute, PUT as newCodeRoute } from "@/app/api/auth/recovery/route";
import { issueSession } from "@/server/auth/session";
import { createUser, ensureDemoUser, findUserByEmail, verifyLogin } from "@/server/auth/users";
import { createAdminClient } from "@/server/supabase/admin";

const ORIGIN = "http://localhost:3000";
const sha = (data: string | Buffer) => createHash("sha256").update(data).digest();
const b64 = (data: Uint8Array | string) => Buffer.from(data).toString("base64url");

/** A small software authenticator: one ES256 key, "none" attestation. */
class Device {
  id = randomBytes(32);
  counter = 0;
  private key: KeyObject;
  private cose: Uint8Array;

  constructor() {
    const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
    const jwk = publicKey.export({ format: "jwk" });
    this.key = privateKey;
    this.cose = isoCBOR.encode(
      new Map<number, number | Uint8Array>([
        [1, 2],
        [3, -7],
        [-1, 1],
        [-2, new Uint8Array(Buffer.from(jwk.x!, "base64url"))],
        [-3, new Uint8Array(Buffer.from(jwk.y!, "base64url"))],
      ])
    );
  }

  private client(type: string, challenge: string, origin: string) {
    return Buffer.from(JSON.stringify({ type, challenge, origin, crossOrigin: false }));
  }

  private authData(flags: number, extra: Uint8Array = new Uint8Array()) {
    const counter = Buffer.alloc(4);
    counter.writeUInt32BE(this.counter);
    return Buffer.concat([sha("localhost"), Buffer.from([flags]), counter, extra]);
  }

  register(challenge: string, origin = ORIGIN) {
    const length = Buffer.alloc(2);
    length.writeUInt16BE(this.id.length);
    const authData = this.authData(0x45, Buffer.concat([Buffer.alloc(16), length, this.id, this.cose]));
    const attestationObject = isoCBOR.encode(
      new Map<string, unknown>([
        ["fmt", "none"],
        ["attStmt", new Map()],
        ["authData", new Uint8Array(authData)],
      ]) as never
    );
    return this.wrap({
      clientDataJSON: b64(this.client("webauthn.create", challenge, origin)),
      attestationObject: b64(attestationObject),
      transports: ["internal"],
    });
  }

  /** `verified: false` is a device that skipped the fingerprint or PIN. */
  sign(challenge: string, { origin = ORIGIN, verified = true } = {}) {
    this.counter += 1;
    const client = this.client("webauthn.get", challenge, origin);
    const authData = this.authData(verified ? 0x05 : 0x01);
    return this.wrap({
      clientDataJSON: b64(client),
      authenticatorData: b64(authData),
      signature: b64(sign("sha256", Buffer.concat([authData, sha(client)]), this.key)),
    });
  }

  private wrap(response: object) {
    const id = b64(this.id);
    return { id, rawId: id, type: "public-key", response, clientExtensionResults: {} };
  }
}

const ctx = (params: Record<string, string> = {}) => ({ params: Promise.resolve(params) });
function request(body?: unknown, token?: string, method = "POST") {
  return new Request(`${ORIGIN}/api/x`, {
    method,
    headers: {
      "content-type": "application/json",
      "user-agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      "x-forwarded-for": randomUUID(),
      ...(token ? { authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const json = async (res: Response): Promise<any> => res.json();
const options = async (body: object, token?: string) => json(await optionsRoute(request(body, token), ctx()));
const verify = (body: object, token?: string) => verifyRoute(request(body, token), ctx());
const sessionToken = (res: Response) => /tk_session=([^;]+)/.exec(res.headers.get("set-cookie") ?? "")![1];

async function signUp(device = new Device()) {
  const email = `passkey-${randomUUID()}@example.com`;
  const { challengeId, options: o } = await options({ action: "signup", email });
  const res = await verify({ action: "signup", challengeId, response: device.register(o.challenge) });
  expect(res.status).toBe(200);
  return { email, device, token: sessionToken(res), code: (await json(res)).recoveryCode as string };
}

async function signIn(device: Device, opts?: Parameters<Device["sign"]>[1]) {
  const { challengeId, options: o } = await options({ action: "signin" });
  return verify({ action: "signin", challengeId, response: device.sign(o.challenge, opts) });
}

afterEach(() => vi.unstubAllEnvs());

describe("passkeys", () => {
  it("makes an account with no password, stores only a public key, and signs back in", async () => {
    const { email, device, token } = await signUp();
    const row = (await findUserByEmail(email))!;
    expect(row.password_hash).toBeNull();
    expect(await verifyLogin(email, "")).toBeNull();
    expect(await verifyLogin(email, "null")).toBeNull();

    const methods = await json(await methodsRoute(request(undefined, token, "GET"), ctx()));
    expect(methods).toMatchObject({ hasPassword: false, hasRecoveryCode: true });
    expect(methods.passkeys).toHaveLength(1);
    expect(methods.passkeys[0].name).toBe("Mac");

    const res = await signIn(device);
    expect(res.status).toBe(200);
    expect((await json(res)).user.email).toBe(email);
  });

  it("refuses a replayed answer, another website's answer, and a skipped fingerprint", async () => {
    const { device } = await signUp();
    const { challengeId, options: o } = await options({ action: "signin" });
    const body = { action: "signin", challengeId, response: device.sign(o.challenge) };
    expect((await verify(body)).status).toBe(200);
    expect((await verify(body)).status).toBe(422);
    expect((await signIn(device, { origin: "https://trapki11er.com" })).status).toBe(401);
    expect((await signIn(device, { verified: false })).status).toBe(401);
    expect((await signIn(new Device())).status).toBe(401);
  });

  it("does not use one kind of challenge for another", async () => {
    const { device, token } = await signUp();
    const { challengeId, options: o } = await options({ action: "confirm" }, token);
    expect((await verify({ action: "signin", challengeId, response: device.sign(o.challenge) })).status).toBe(422);
  });

  it("adds a second passkey only right after signing in", async () => {
    const user = await createUser({ email: `add-${randomUUID()}@example.com`, password: "TrapKiller2026" });
    const { token } = await issueSession(user);
    const second = new Device();
    const { challengeId, options: o } = await options({ action: "add" }, token);
    expect((await verify({ action: "add", challengeId, response: second.register(o.challenge) }, token)).status).toBe(201);
    expect((await signIn(second)).status).toBe(200);

    vi.useFakeTimers({ now: Date.now() + 11 * 60 * 1000, toFake: ["Date"] });
    const late = await optionsRoute(request({ action: "add" }, token), ctx());
    vi.useRealTimers();
    expect(late.status).toBe(403);
    expect((await json(late)).error.code).toBe("SIGN_IN_AGAIN");
  });

  it("will not remove the only way in, or someone else's passkey", async () => {
    const a = await signUp();
    const b = await signUp();
    const id = b64(a.device.id);
    const remove = (token: string) => removeRoute(request(undefined, token, "DELETE"), ctx({ id }));
    expect((await remove(b.token)).status).toBe(404);
    expect((await remove(a.token)).status).toBe(422);
  });

  it("recovers once with the code, signs out other devices, and gives a new code", async () => {
    const { email, token, code } = await signUp();
    const recover = (c: string) => recoverRoute(request({ email, code: c }), ctx());
    expect((await recover("AAAAA-AAAAA-AAAAA-AAAAA")).status).toBe(401);
    const res = await recover(code.toLowerCase().replaceAll("-", " "));
    expect(res.status).toBe(200);
    const next = (await json(res)).recoveryCode;
    expect(next).not.toBe(code);
    expect((await recover(code)).status).toBe(401);
    expect((await methodsRoute(request(undefined, token, "GET"), ctx())).status).toBe(401);
    expect((await methodsRoute(request(undefined, sessionToken(res), "GET"), ctx())).status).toBe(200);
    const row = (await findUserByEmail(email))!;
    expect(JSON.stringify(row)).not.toContain(next.replaceAll("-", ""));
  });

  it("deletes the account after a passkey check, and never with someone else's", async () => {
    const a = await signUp();
    const b = await signUp();
    const remove = async (device: Device) => {
      const { challengeId, options: o } = await options({ action: "confirm" }, a.token);
      const passkey = { challengeId, response: device.sign(o.challenge) };
      return deleteAccountRoute(request({ passkey }, a.token, "DELETE"), ctx());
    };
    expect((await remove(b.device)).status).toBe(401);
    expect(await findUserByEmail(a.email)).not.toBeNull();
    expect((await remove(a.device)).status).toBe(200);
    expect(await findUserByEmail(a.email)).toBeNull();
    const left = await createAdminClient().from("passkeys").select("id").eq("id", b64(a.device.id));
    expect(left.data).toEqual([]);
    expect((await signIn(a.device)).status).toBe(401);
  });

  it("leaves the shared demo account alone", async () => {
    vi.stubEnv("AUTH_REQUIRED", "false");
    await ensureDemoUser();
    expect((await optionsRoute(request({ action: "add" }), ctx())).status).toBe(403);
    expect((await newCodeRoute(request(undefined, undefined, "PUT"), ctx())).status).toBe(403);
  });
});
