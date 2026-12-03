// =============================================================================
// app/api/agent/[id]/proof/route.ts
// GET — the cancellation proof screenshot captured by the verification stage.
// Production objects live in the private agent-proofs bucket and are served
// through a short-lived signed URL. Local dev falls back to PROOFS_DIR.
// 404 until verification has run.
// =============================================================================

import { NextResponse } from "next/server";
import { readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { api } from "@/server/api/handler";
import { requireUser } from "@/server/auth/guards";
import { getSessionOwned } from "@/server/db/queries";
import { createClient } from "@/server/supabase/server";
import { createAdminClient } from "@/server/supabase/admin";
import { NotFoundError } from "@/server/security/errors";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROOFS_DIR = process.env.PROOFS_DIR ?? `${process.cwd()}/.proofs`;

export const GET = api(async (req: Request, ctx) => {
  const user = await requireUser(req);
  const { id } = await ctx.params;
  // Ownership check — throws if the session isn't the caller's.
  await getSessionOwned(await createClient(), id, user.id);

  // Production stores proofs in the private bucket. The object path is scoped
  // to the owner and session, so a signed URL cannot cross accounts.
  const admin = createAdminClient();
  const { data: task } = await admin
    .from("cancellation_tasks")
    .select("proof_screenshot_path")
    .eq("agent_session_id", id)
    .eq("user_id", user.id)
    .not("proof_screenshot_path", "is", null)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  const stored = task?.proof_screenshot_path ?? null;
  if (stored && stored.startsWith(`${user.id}/${id}/`)) {
    const { data: signed } = await admin.storage
      .from("agent-proofs")
      .createSignedUrl(stored, 120);
    if (!signed?.signedUrl) throw new NotFoundError("Proof screenshot is unavailable");
    return NextResponse.redirect(signed.signedUrl, {
      status: 307,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const prefix = `proof_${id}_`;
  let latest: string | null = null;
  try {
    // .proofs is runtime output, not source: tell Turbopack not to trace it into the build.
    const files = (await readdir(/*turbopackIgnore: true*/ PROOFS_DIR))
      .filter((f) => f.startsWith(prefix) && f.endsWith(".png"))
      .sort();
    latest = files.at(-1) ?? null;
  } catch {
    latest = null;
  }
  if (!latest) throw new NotFoundError("No proof screenshot yet");

  const png = await readFile(/*turbopackIgnore: true*/ join(/*turbopackIgnore: true*/ PROOFS_DIR, latest));
  return new NextResponse(new Uint8Array(png), {
    status: 200,
    headers: { "Content-Type": "image/png", "Cache-Control": "private, max-age=60" },
  });
});
