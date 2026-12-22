"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import type { BrowserState } from "@/lib/types";
import { BACKEND_URL } from "@/lib/api";

/**
 * LiveShot — server-rendered screenshot of a real URL. Uses the backend
 * Playwright browser so sites that block iframe embedding (X-Frame-Options)
 * still render, unlike a client-side <iframe>.
 */
export function LiveShot({ url, isScanning }: { url: string; isScanning?: boolean }) {
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  const src = `${BACKEND_URL}/api/scanner/screenshot?url=${encodeURIComponent(url)}`;

  return (
    <div className="relative min-h-[420px] bg-surface">
      {state === "loading" && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-surface text-zinc-500">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-200 border-t-brand" />
          <p className=" text-[13px]">Rendering {url}…</p>
        </div>
      )}
      {state === "error" ? (
        <div className="flex min-h-[420px] flex-col items-center justify-center gap-2 px-6 text-center text-zinc-500">
          <p className="text-[15px] font-medium text-zinc-600">Could not render this page</p>
          <p className="text-[14px]">The site may be unreachable or blocked navigation.</p>
        </div>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          src={src}
          alt={`Live view of ${url}`}
          className="w-full"
          onLoad={() => setState("ok")}
          onError={() => setState("error")}
        />
      )}
      {isScanning && state === "ok" && (
        <motion.div
          initial={{ top: "0%" }}
          animate={{ top: "100%" }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
          className="pointer-events-none absolute left-0 z-50 h-[3px] w-full bg-brand shadow-[0_0_16px_4px_rgba(79,70,229,0.45)]"
        />
      )}
      <p className="border-t border-border bg-surface px-3 py-1.5 text-[13px] text-zinc-500">
        The top of the page, as we saw it
      </p>
    </div>
  );
}

/** What the agent is looking at, drawn on our server. */
export function PagePreview({ browser }: { browser: BrowserState }) {
  const url = browser.url?.trim();
  if (url && /^https?:\/\//i.test(url)) return <LiveShot url={url} isScanning={browser.isScanning} />;
  return (
    <div className="flex min-h-[420px] items-center justify-center text-[16px] text-zinc-500">No page open yet.</div>
  );
}
