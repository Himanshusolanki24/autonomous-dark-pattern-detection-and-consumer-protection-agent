// =============================================================================
// lib/security/ssrf.ts
// Server-Side Request Forgery protection for target URLs.
// =============================================================================

import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { ValidationError } from "@/server/security/errors";

export const BLOCKED_PROTOCOLS = ["javascript:", "data:", "file:", "about:"] as const;
export const BLOCKED_HOSTNAMES = ["localhost", "0.0.0.0"] as const;

/** IPv4 private / loopback / link-local / reserved ranges. */
function isPrivateIPv4(ip: string): boolean {
  const parts = ip.split(".").map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p))) return false;

  const [a, b] = parts;
  if (a === 10) return true; // 10.0.0.0/8
  if (a === 127) return true; // loopback
  if (a === 0) return true; // 0.0.0.0/8
  if (a === 169 && b === 254) return true; // link-local
  if (a === 172 && b >= 16 && b <= 31) return true; // 172.16/12
  if (a === 192 && b === 168) return true; // 192.168/16
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64/10
  return false;
}

/** IPv6 loopback / link-local / ULA / mapped IPv4 forms. */
function isPrivateIPv6(ip: string): boolean {
  const lower = ip.toLowerCase();
  if (lower === "::1" || lower === "::") return true;
  if (lower.startsWith("::ffff:")) {
    // URL parsing rewrites ::ffff:127.0.0.1 as ::ffff:7f00:1, so read both forms.
    const rest = lower.slice(7);
    const hex = /^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/.exec(rest);
    const v4 = hex
      ? [hex[1], hex[2]].flatMap((h) => [parseInt(h, 16) >> 8, parseInt(h, 16) & 255]).join(".")
      : rest;
    if (isPrivateIPv4(v4)) return true;
  }
  if (/^fe[89ab]/.test(lower)) return true; // link-local fe80::/10
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true; // ULA
  return false;
}

export function isPrivateAddress(ip: string): boolean {
  const version = isIP(ip);
  if (version === 4) return isPrivateIPv4(ip);
  if (version === 6) return isPrivateIPv6(ip);
  return true; // malformed — treat as unsafe
}

/** 169.254/16 holds the cloud metadata service. No target ever needs it, dev included. */
function isLinkLocal(ip: string): boolean {
  return /^(?:::ffff:)?169\.254\./i.test(ip) || /^::ffff:a9fe:/i.test(ip) || /^fe[89ab]/i.test(ip);
}

/** Dev-only affordance: allow loopback targets for the self-hosted demo site. */
export function privateTargetsAllowed(): boolean {
  return process.env.SUPABASE_DEV_MODE !== "false" && !process.env.VERCEL;
}

function isLoopbackHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    BLOCKED_HOSTNAMES.includes(host as (typeof BLOCKED_HOSTNAMES)[number]) ||
    host.endsWith(".localhost") ||
    host === "127.0.0.1" ||
    host === "::1"
  );
}

/**
 * Validates a URL for server-side navigation.
 * - only http/https
 * - no userinfo, no blocked protocols
 * - hostname not localhost/loopback
 * - resolves IP (when resolvable) is not private
 */
export async function validateTargetUrl(raw: string): Promise<URL> {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new ValidationError("Invalid URL");
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new ValidationError(`Protocol not allowed: ${url.protocol}`);
  }
  if (url.username || url.password) {
    throw new ValidationError("URL credentials are not allowed");
  }
  // "[::1]" and "localhost." are the same places as "::1" and "localhost".
  const host = url.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
  if (isLinkLocal(host)) throw new ValidationError("Private IP addresses are not allowed");
  if (isLoopbackHost(host)) {
    if (!privateTargetsAllowed()) {
      throw new ValidationError("Loopback hostnames are not allowed");
    }
    return url;
  }

  if (isIP(host) !== 0 && isPrivateAddress(host)) {
    if (!privateTargetsAllowed()) {
      throw new ValidationError("Private IP addresses are not allowed");
    }
    return url;
  }

  // Resolve and re-check the effective IP to defeat DNS rebinding.
  try {
    const records = await lookup(host, { all: true });
    for (const { address } of records) {
      if (isLinkLocal(address) || (isPrivateAddress(address) && !privateTargetsAllowed())) {
        throw new ValidationError("Resolved address is not public");
      }
    }
  } catch (err) {
    // DNS failures on local dev (e.g. demo-target host) shouldn't hard-block,
    // but private resolvers are still rejected above.
    if (err instanceof Error && err.message === "Resolved address is not public") {
      throw err;
    }
  }

  return url;
}

/** Synchronous fast-path used before async DNS checks. */
export function validateTargetUrlSync(raw: string): URL {
  const url = new URL(raw.trim());
  if (!["http:", "https:"].includes(url.protocol)) {
    throw new ValidationError(`Protocol not allowed: ${url.protocol}`);
  }
  if (url.username || url.password) throw new ValidationError("URL credentials are not allowed");
  return url;
}