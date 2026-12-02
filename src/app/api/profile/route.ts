// =============================================================================
// app/api/profile/route.ts
// GET — profile. PATCH — update profile (name / avatar).
// =============================================================================

import { createClient } from "@/server/supabase/server";
import { createAdminClient } from "@/server/supabase/admin";
import { api, jsonOk } from "@/server/api/handler";
import { readJson } from "@/server/api/body";
import { requireUser } from "@/server/auth/session";
import { parseOrThrow, profilePatchSchema } from "@/server/security/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = api(async (req: Request) => {
  const user = await requireUser(req);
  const supabase = await createClient();

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, avatar_url, created_at")
    .eq("id", user.id)
    .maybeSingle();

  return jsonOk({
    id: user.id,
    email: profile?.email ?? user.email ?? null,
    name: profile?.full_name ?? null,
    avatarUrl: profile?.avatar_url ?? null,
    createdAt: profile?.created_at ?? null,
  });
});

export const PATCH = api(async (req: Request) => {
  const user = await requireUser(req);
  const supabase = await createClient();
  const body = parseOrThrow(profilePatchSchema, await readJson(req), "profile");

  const patch = {
    full_name: body.full_name,
    avatar_url: body.avatar_url,
  };

  let { data: updated } = await supabase
    .from("profiles")
    .update(patch)
    .eq("id", user.id)
    .select("id, email, full_name, avatar_url, created_at")
    .maybeSingle();

  // The row normally exists (created with the account), but an account created
  // before migration 006 may not have one yet.
  if (!updated) {
    const { data: inserted } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        email: user.email,
        full_name: body.full_name ?? user.name,
        avatar_url: body.avatar_url ?? null,
      })
      .select("id, email, full_name, avatar_url, created_at")
      .maybeSingle();
    updated = inserted;
  }

  // Keep the JWT-facing name in step with the display profile.
  if (body.full_name !== undefined) {
    await createAdminClient()
      .from("app_users")
      .update({ name: body.full_name })
      .eq("id", user.id);
  }

  return jsonOk({
    id: user.id,
    email: updated?.email ?? user.email ?? null,
    name: updated?.full_name ?? null,
    avatarUrl: updated?.avatar_url ?? null,
    createdAt: updated?.created_at ?? null,
  });
});
