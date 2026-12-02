// =============================================================================
// server/api/body.ts
// Safe JSON parsing for route handlers. A malformed body is a 422, not a 500.
// =============================================================================

import { ValidationError } from "@/server/security/errors";

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    throw new ValidationError("Request body must be valid JSON");
  }
}
