"use client";

import { useState } from "react";

export function CopyButton({ value, title = "Copy code" }: { value: string; title?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      title={title}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          // Clipboard API unavailable — nothing to fall back to gracefully.
        }
      }}
      className="p-1 rounded bg-surface-container-high text-on-surface-variant hover:text-primary transition-colors flex items-center justify-center"
    >
      <span className="material-symbols-outlined text-[16px]">
        {copied ? "check" : "content_copy"}
      </span>
    </button>
  );
}
