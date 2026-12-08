"use client";

import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { useToasts } from "@/lib/toast";
import { cn } from "@/lib/format";

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  const dismiss = useToasts((s) => s.dismiss);
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4 sm:items-end sm:pr-6">
      {toasts.map((t) => {
        const Icon = t.tone === "success" ? CircleCheck : t.tone === "error" ? CircleAlert : Info;
        return (
          <div
            key={t.id}
            role={t.tone === "error" ? "alert" : "status"}
            className="pointer-events-auto flex w-full max-w-sm animate-toast items-start gap-3 rounded-xl border border-line bg-card p-3.5 shadow-lift"
          >
            <Icon
              className={cn(
                "mt-0.5 size-5 shrink-0",
                t.tone === "success" ? "text-emerald-600" : t.tone === "error" ? "text-red-600" : "text-primary",
              )}
              aria-hidden
            />
            <div className="flex-1 text-sm leading-5 text-slate-800">
              <p>{t.message}</p>
              {t.action ? (
                <button
                  type="button"
                  onClick={() => {
                    t.action?.onClick();
                    dismiss(t.id);
                  }}
                  className="mt-1 font-semibold text-link hover:underline"
                >
                  {t.action.label}
                </button>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="rounded p-0.5 text-slate-400 hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X className="size-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
