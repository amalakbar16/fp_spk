"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface CopyTsvButtonProps {
  label?: string;
  getText: () => string;
}

function legacyCopyFallback(text: string): boolean {
  const prev = document.activeElement as HTMLElement | null;
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;inset-block-start:0;opacity:0";
  document.body.append(area);
  area.select();
  try {
    return document.execCommand("copy");
  } finally {
    area.remove();
    prev?.focus({ preventScroll: true });
  }
}

export function CopyTsvButton({
  label = "Salin ke Excel",
  getText,
}: CopyTsvButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  async function handleCopy() {
    const text = getText();
    if (!text) return;

    if (timerRef.current) clearTimeout(timerRef.current);
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = legacyCopyFallback(text);
    }

    setStatus(ok ? "copied" : "failed");
    timerRef.current = setTimeout(() => {
      setStatus("idle");
    }, 2200);
  }

  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="min-h-[28px] min-w-[24px] inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
      >
        {status === "copied" ? (
          <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        ) : (
          <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
        )}
        <span>{label}</span>
      </button>
      <span
        role="status"
        className={`text-[11px] font-medium transition-opacity duration-150 ${
          status === "copied"
            ? "opacity-100 text-emerald-700"
            : status === "failed"
            ? "opacity-100 text-rose-700"
            : "opacity-0 pointer-events-none select-none"
        }`}
      >
        {status === "copied"
          ? "Tersalin (TSV)"
          : status === "failed"
          ? "Gagal menyalin"
          : ""}
      </span>
    </span>
  );
}
