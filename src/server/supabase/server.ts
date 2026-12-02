// =============================================================================
// lib/supabase/server.ts
// Data client for route handlers.
//
// Authentication is custom (scrypt + JWT), so there is no Supabase Auth session
// and `auth.uid()` is always null. RLS would therefore deny every row if this
// client used the anon key. The API layer is the authorization boundary: every
// route resolves the JWT first and filters by that user id. Use the service role
// key when it is available.
// =============================================================================

import type { DbClient } from "./types";
import { createDevClient } from "./dev-store";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

export async function createClient(): Promise<DbClient> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (url) {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!key) {
      // Custom auth has no auth.uid(), so the anon key cannot satisfy RLS and
      // would silently return empty results (or leak if a policy is broad).
      throw new Error(
        "SUPABASE_SERVICE_ROLE_KEY is required when NEXT_PUBLIC_SUPABASE_URL is set. The API uses the service role and enforces ownership itself."
      );
    }
    return createSupabaseClient<Database>(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    }) as unknown as DbClient;
  }

  return createDevClient() as unknown as DbClient;
}
