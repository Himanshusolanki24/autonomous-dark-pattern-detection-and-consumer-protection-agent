"use client";

// The extension's own redaction, run on whatever the visitor types.

import { useState } from "react";
import { redactText } from "../../../extension/lib/redact.js";
import s from "./own.module.css";

const SAMPLE = "Hi Priya, your Visa •••• 4291 will be charged. Receipt sent to priya@example.com. Questions? +91 98765 43210";

export function Redact() {
  const [text, setText] = useState(SAMPLE);
  const parts: string[] = redactText(text).split(/(\[(?:email|payment id|card|id|phone|name)\])/);

  return (
    <div className={s.redact}>
      <label>
        What you see
        <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={240} spellCheck={false} rows={4} />
      </label>
      <div>
        <p id="redact-out">What our AI gets</p>
        <p className={s.redacted} aria-labelledby="redact-out" role="status">
          {parts.map((part, i) => (i % 2 ? <mark key={i}>{part.slice(1, -1)}</mark> : part))}
        </p>
      </div>
    </div>
  );
}
