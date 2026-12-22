// =============================================================================
// app/api/agent/[id]/route.ts
// GET — full session detail incl. detections.
// =============================================================================

import { createClient } from "@/server/supabase/server";
import { api, jsonOk } from "@/server/api/handler";
import { requireUser } from "@/server/auth/guards";
import { getSessionOwned, listSessionDetections } from "@/server/db/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = api(async (req, ctx) => {
  const user = await requireUser(req);
  const { id } = await ctx.params;
  const supabase = await createClient();

  const session = await getSessionOwned(supabase, id, user.id);
  const { data: task } = await supabase
    .from("cancellation_tasks")
    .select("service_name")
    .eq("agent_session_id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  const detections = await listSessionDetections(supabase, id);

  return jsonOk({
    id: session.id,
    goal: session.goal,
    service: task?.service_name ?? null,
    status: session.status,
    currentStage: session.current_stage,
    targetUrl: session.target_url,
    state: session.state,
    startedAt: session.started_at,
    completedAt: session.completed_at,
    errorMessage: session.error_message,
    createdAt: session.created_at,
    detections: detections.map((d) => ({
      id: d.id,
      patternType: d.pattern_type,
      severity: d.severity,
      confidence: d.confidence,
      explanation: d.explanation,
      elementText: d.element_text,
    })),
    ownedBy: user.id,
  });
});