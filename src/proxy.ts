// =============================================================================
// proxy.ts
// Next.js proxy (replaces the deprecated middleware convention).
// Handles CORS for cross-origin API calls from a split frontend and from the
// Chrome/Edge extension. Extension calls use a bearer JWT, not cookies.
// =============================================================================

import { type NextRequest, NextResponse } from "next/server";

const ALLOWED_ORIGINS = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(",").map((o) => o.trim().replace(/\/$/, ""))
  : ["http://localhost:3000"];

const EXTENSION_ORIGIN = /^(chrome|moz|safari-web)-extension:\/\/[a-z0-9-]+$/i;

function isAllowed(origin: string): boolean {
  return ALLOWED_ORIGINS.includes(origin.replace(/\/$/, "")) || EXTENSION_ORIGIN.test(origin);
}

function applyCors(request: NextRequest, response: NextResponse): NextResponse {
  const origin = request.headers.get("origin");
  if (origin && isAllowed(origin)) {
    response.headers.set("Access-Control-Allow-Origin", origin);
    response.headers.set("Vary", "Origin");
    // Credentials are only meaningful for the cookie-based web client.
    if (!EXTENSION_ORIGIN.test(origin)) {
      response.headers.set("Access-Control-Allow-Credentials", "true");
    }
  }
  return response;
}

export async function proxy(request: NextRequest) {
  if (request.method === "OPTIONS") {
    const response = applyCors(request, new NextResponse(null, { status: 204 }));
    response.headers.set("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    response.headers.set(
      "Access-Control-Allow-Headers",
      "Content-Type, Authorization, Idempotency-Key, X-CSRF-Token"
    );
    response.headers.set("Access-Control-Max-Age", "600");
    return response;
  }

  return applyCors(request, NextResponse.next());
}

export const config = {
  matcher: ["/api/:path*"],
};
