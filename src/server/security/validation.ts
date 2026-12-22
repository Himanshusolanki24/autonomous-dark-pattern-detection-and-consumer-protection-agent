// =============================================================================
// lib/security/validation.ts
// Zod schemas for every API surface. Never trust raw JSON.
// =============================================================================

import { z } from "zod";
import { ValidationError } from "./errors";

export const goalSchema = z.enum(["cancel_subscription", "detect_dark_patterns"]);

export const targetUrlSchema = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  // People type "netflix.com", not "https://netflix.com". A scheme without
  // "//" (javascript:, data:, mailto:) is left alone so the refine rejects it;
  // "netflix.com:8080" has a dot before the colon and is still a host.
  .transform((v) => {
    if (/^[a-z][a-z0-9+.-]*:\/\//i.test(v)) return v;
    const colon = v.indexOf(":");
    // "localhost:3000" and "netflix.com:8080" are host:port, not schemes.
    if (colon > 0 && !/^\d+(\/|$)/.test(v.slice(colon + 1))) return v;
    return `https://${v}`;
  })
  // The agent only drives web pages. Reject file:, javascript:, data: and
  // friends before they reach the SSRF guard.
  .refine((v) => /^https?:\/\//i.test(v), "Use an http:// or https:// URL");

export const startAgentSchema = z
  .object({
    // Required on purpose: a run must never guess "cancel" from the URL.
    goal: goalSchema,
    targetUrl: targetUrlSchema,
    /** Optional subscription account the run belongs to (extension handoff). */
    subscriptionId: z.string().trim().min(1).max(200).optional(),
    /** Where the run was started. Metadata only. */
    source: z.enum(["extension", "manual"]).default("manual"),
  })
  .strict();

// -----------------------------------------------------------------------------
// Auth
// -----------------------------------------------------------------------------

const emailSchema = z.string().trim().email().max(254).transform((v) => v.toLowerCase());

export const registerSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(10).max(128),
    name: z.string().trim().max(120).optional(),
  })
  .strict();

export const loginSchema = z
  .object({
    email: emailSchema,
    password: z.string().min(1).max(128),
  })
  .strict();

export const passkeyOptionsSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("signup"), email: emailSchema, name: z.string().trim().max(120).optional() }).strict(),
  z.object({ action: z.literal("signin") }).strict(),
  z.object({ action: z.literal("add") }).strict(),
  z.object({ action: z.literal("confirm") }).strict(),
]);

/** Shape only. The WebAuthn library checks everything inside. */
export const passkeyResponseSchema = z
  .object({ id: z.string().min(1).max(1400), rawId: z.string(), type: z.literal("public-key"), response: z.object({}).passthrough() })
  .passthrough();

export const passkeyVerifySchema = z
  .object({
    action: z.enum(["signup", "signin", "add"]),
    challengeId: z.string().uuid(),
    response: passkeyResponseSchema,
  })
  .strict();

export const recoverySchema = z.object({ email: emailSchema, code: z.string().trim().min(20).max(40) }).strict();

export const pairCodeSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z2-9]{8}$/, "Enter the 8-character connection code"),
  })
  .strict();

// -----------------------------------------------------------------------------
// Subscription accounts (added by the extension or the web app)
// -----------------------------------------------------------------------------

const optionalEmail = z.preprocess(
  (v) => (typeof v === "string" && v.trim() === "" ? null : v),
  z.string().trim().email().max(254).nullable().optional()
);

const optionalText = (max: number) =>
  z.preprocess(
    (v) => (typeof v === "string" && v.trim() === "" ? null : v),
    z.string().trim().max(max).nullable().optional()
  );

export const subscriptionCreateSchema = z
  .object({
    serviceName: z.string().trim().min(1).max(120),
    accountUrl: targetUrlSchema,
    accountEmail: optionalEmail,
    planName: optionalText(120),
    price: optionalText(40),
    currency: z.string().trim().min(1).max(8).default("INR"),
    notes: optionalText(500),
    source: z.enum(["extension", "manual"]).default("manual"),
  })
  .strict();

export const subscriptionPatchSchema = z
  .object({
    serviceName: z.string().trim().min(1).max(120).optional(),
    accountEmail: optionalEmail,
    planName: optionalText(120),
    price: optionalText(40),
    currency: z.string().trim().min(1).max(8).optional(),
    notes: optionalText(500),
    status: z.enum(["active", "cancelling", "cancelled", "paused"]).optional(),
  })
  .strict()
  .refine(
    (v) => Object.values(v).some((value) => value !== undefined),
    { message: "Nothing to update" }
  );

export const scannerSchema = z
  .object({
    url: targetUrlSchema,
  })
  .strict();

export const approvalActionSchema = z
  .object({
    decision: z.enum(["approve", "reject"]).default("approve"),
  })
  .strict()
  .optional();

export const profilePatchSchema = z
  .object({
    full_name: z.string().trim().max(120).optional(),
    avatar_url: z
      .string()
      .trim()
      .url()
      .max(2048)
      .optional()
      .or(z.literal("").transform(() => null)),
  })
  .strict()
  .refine((v) => v.full_name !== undefined || v.avatar_url !== undefined, {
    message: "Nothing to update",
  });

export const activityQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().trim().max(100).optional(),
  status: z.string().trim().max(50).optional(),
  agent: z.string().trim().max(50).optional(),
  date: z.string().trim().max(30).optional(),
});

export const idParamSchema = z.object({
  id: z.string().uuid(),
});

/** Validate an unknown value against a schema, throwing ValidationError. */
export function parseOrThrow<S extends z.ZodTypeAny>(
  schema: S,
  data: unknown,
  what = "request"
): z.output<S> {
  const result = schema.safeParse(data);
  if (!result.success) {
    const first = result.error.issues[0];
    throw new ValidationError(
      `Invalid ${what}: ${first?.path?.join(".") || first?.message || "unknown field"}`
    );
  }
  return result.data;
}

/** Lightweight positive-integer idempotency key check. */
export function validIdempotencyKey(value: string | null): value is string {
  return !!value && value.length >= 8 && value.length <= 128;
}