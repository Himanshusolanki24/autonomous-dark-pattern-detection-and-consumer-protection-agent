"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

interface Look {
  code: string;
  copy: string;
  saved: string;
  done: string;
}

const APP_LOOK: Look = {
  code: "my-3 select-all rounded-xl border border-border-strong bg-surface px-3 py-3 text-center text-[15px] font-semibold tabular-nums tracking-wide",
  copy: buttonVariants({ variant: "outline", size: "sm", className: "w-full" }),
  saved: "mt-4 flex items-center gap-2 text-[12.5px]",
  done: buttonVariants({ className: "mt-3 w-full" }),
};

/** Shown once. Moving on is only possible after saying it was saved. */
export function RecoveryCode({
  code,
  doneLabel,
  onDone,
  look,
}: {
  code: string;
  doneLabel: string;
  onDone: () => void;
  look?: Look;
}) {
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);
  const styles = look ?? APP_LOOK;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
    } catch {
      // Clipboard can be blocked. The code is selectable on the page.
    }
  };

  return (
    <div>
      {!look && (
        <p className="text-[12.5px] leading-5 text-zinc-500">
          If you lose every device with your passkey, this code gets you back in. We cannot show it again.
        </p>
      )}
      <p data-testid="recovery-code" className={styles.code}>
        {code}
      </p>
      <button type="button" className={styles.copy} onClick={() => void copy()}>
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {copied ? "Copied" : "Copy code"}
      </button>
      <label className={styles.saved}>
        <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} className="accent-[#ffd54a]" />
        I saved this code somewhere safe
      </label>
      <button type="button" className={styles.done} disabled={!saved} onClick={onDone}>
        {doneLabel}
      </button>
    </div>
  );
}
