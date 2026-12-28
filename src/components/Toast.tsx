"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import type { ToastNotice } from "@/types/kinetix";

interface ToastStackProps {
  toasts: ToastNotice[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none fixed right-4 top-16 z-50 flex w-[calc(100vw-2rem)] max-w-[340px] flex-col gap-2"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.tone === "rose"
            ? AlertCircle
            : toast.tone === "amber"
              ? Info
              : CheckCircle2;
        const iconTone =
          toast.tone === "rose"
            ? "text-rose-700"
            : toast.tone === "amber"
              ? "text-amber-700"
              : toast.tone === "emerald"
                ? "text-emerald-700"
                : "text-teal-700";

        return (
          <div
            key={toast.id}
            role="status"
            className="animate-toast pointer-events-auto flex items-start gap-2.5 rounded-lg border border-zinc-200 bg-white p-3 shadow-sm"
          >
            <Icon
              className={`mt-0.5 h-4 w-4 shrink-0 ${iconTone}`}
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold leading-tight text-zinc-950">
                {toast.title}
              </p>
              <p className="mt-0.5 text-[11px] leading-snug text-zinc-500 tabular-nums">
                {toast.detail}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
