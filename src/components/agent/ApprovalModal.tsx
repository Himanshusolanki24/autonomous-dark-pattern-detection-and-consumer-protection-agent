"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useAgentStore } from "@/stores/agent-store";
import { approveSession, rejectSession } from "@/lib/services/agentService";
import { Ribbon } from "@/components/ui/ribbon";

export function ApprovalModal() {
  const approvalRequired = useAgentStore((s) => s.approvalRequired);
  const task = useAgentStore((s) => s.task);
  const setApprovalRequired = useAgentStore((s) => s.setApprovalRequired);
  const setStatus = useAgentStore((s) => s.setStatus);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);

  const sessionId = task?.id;

  const approve = async () => {
    setError(null);
    setLoading("approve");
    try {
      if (!sessionId) return;
      await approveSession(sessionId);
      setApprovalRequired(false);
      setStatus("running");
    } catch {
      setError("Could not approve — the backend is not reachable. Please try again.");
    } finally {
      setLoading(null);
    }
  };

  const reject = async () => {
    setError(null);
    setLoading("reject");
    try {
      if (!sessionId) return;
      await rejectSession(sessionId);
      setApprovalRequired(false);
      setStatus("failed");
    } catch {
      setError("Could not reject the action — the backend may be unreachable.");
    } finally {
      setLoading(null);
    }
  };

  // Trap focus
  useEffect(() => {
    if (!approvalRequired) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") e.preventDefault();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [approvalRequired]);

  // The condition lives inside AnimatePresence so the exit animation can actually play.
  return (
    <AnimatePresence>
      {approvalRequired && (
        <motion.div
          key="approval"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="approval-title"
          aria-describedby="approval-desc"
        >
          <motion.div
            initial={{ scale: 0.9, y: 36, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.97, y: 10, opacity: 0, transition: { duration: 0.15 } }}
            transition={{ type: "spring", stiffness: 260, damping: 22 }}
            className="relative isolate w-full max-w-[460px] overflow-hidden rounded-[32px] bg-marker px-7 pb-7 pt-44 text-[#1a1400]"
          >
            <Ribbon className="absolute inset-x-0 top-0 -z-10 h-48 w-full" calm={0.7} busy={loading === "approve"} done={false} />
            <h2 id="approval-title" className="text-[38px] font-bold leading-[1.02] tracking-[-0.045em]">
              Click this for you?
            </h2>
            <p id="approval-desc" className="mt-3 text-[17px] font-medium leading-snug">
              The agent found the last button on <strong className="font-bold">{task?.service ?? "this site"}</strong>. Pressing it
              cancels your subscription, and that may not be reversible.
            </p>
            {error && (
              <p role="alert" className="mt-4 rounded-2xl bg-[#3a0f19] px-4 py-3 font-medium text-[#ffc2cd]">
                {error}
              </p>
            )}
            <div className="mt-7 flex gap-2.5">
              <button
                type="button"
                onClick={() => void approve()}
                disabled={loading !== null}
                className="h-14 flex-1 rounded-full bg-[#0c0d0f] text-[17px] font-semibold text-[#f3f5f9] transition-[background-color,transform] hover:bg-[#26282d] active:scale-[0.98] disabled:opacity-60"
              >
                {loading === "approve" ? "Clicking…" : "Yes, click it"}
              </button>
              {/* Focus starts on the safe choice, so a stray Enter cancels nothing. */}
              <button
                type="button"
                autoFocus
                onClick={() => void reject()}
                disabled={loading !== null}
                className="h-14 rounded-full bg-[#1a1400]/15 px-6 text-[17px] font-semibold transition-colors hover:bg-[#1a1400]/25 disabled:opacity-60"
              >
                {loading === "reject" ? "Stopping…" : "No, stop"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
