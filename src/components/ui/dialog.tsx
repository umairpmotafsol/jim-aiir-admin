"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { X } from "lucide-react";
import { create } from "zustand";
import { cn } from "@/lib/format";
import { Button, IconButton } from "./button";
import { Field, Textarea } from "./field";

/**
 * Native <dialog>: focus trapping, Escape and the top layer come from the browser.
 * Rendered only while open so its form state starts fresh each time.
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
  onSubmit?: (e: FormEvent<HTMLFormElement>) => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (open && d && !d.open) d.showModal();
  }, [open]);
  if (!open) return null;
  const body = (
    <>
      <header className="flex items-start gap-4 border-b border-line px-6 pt-5 pb-4">
        <div className="grid flex-1 gap-1">
          <h2 className="text-lg font-bold">{title}</h2>
          {description ? <p className="text-sm leading-6 text-slate-600">{description}</p> : null}
        </div>
        <IconButton label="Close" onClick={onClose} className="-mt-1 -mr-2">
          <X />
        </IconButton>
      </header>
      {children ? <div className="grid max-h-[70vh] gap-5 overflow-y-auto px-6 py-5">{children}</div> : null}
      {footer ? <footer className="flex flex-wrap justify-end gap-2 border-t border-line bg-surface px-6 py-4">{footer}</footer> : null}
    </>
  );
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className={cn(
        "m-auto w-[calc(100%-2rem)] animate-dialog overflow-hidden rounded-2xl border border-line bg-card p-0 text-ink shadow-lift",
        size === "sm" ? "max-w-md" : size === "md" ? "max-w-xl" : "max-w-3xl",
      )}
    >
      {onSubmit ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSubmit(e);
          }}
        >
          {body}
        </form>
      ) : (
        body
      )}
    </dialog>
  );
}

// ---------- confirm ----------

type ConfirmRequest = {
  title: string;
  body?: ReactNode;
  confirmLabel: string;
  tone?: "primary" | "danger";
  /** Ask for a reason (sent to the vendor or customer by email). */
  reason?: { label: string; placeholder?: string; required?: boolean; hint?: string };
  resolve: (r: { reason: string } | null) => void;
};

const useConfirmStore = create<{ req: ConfirmRequest | null; set: (r: ConfirmRequest | null) => void }>((set) => ({
  req: null,
  set: (req) => set({ req }),
}));

/** Ask before an action. Resolves with the reason (or "") on confirm, null on cancel. */
export function confirmAction(opts: Omit<ConfirmRequest, "resolve">) {
  return new Promise<{ reason: string } | null>((resolve) => {
    useConfirmStore.getState().set({ ...opts, resolve });
  });
}

export function ConfirmHost() {
  const req = useConfirmStore((s) => s.req);
  const set = useConfirmStore((s) => s.set);
  const [reason, setReason] = useState("");
  const close = (r: { reason: string } | null) => {
    req?.resolve(r);
    set(null);
    setReason("");
  };
  if (!req) return null;
  const missing = !!req.reason?.required && !reason.trim();
  return (
    <Dialog
      open
      size="sm"
      title={req.title}
      description={req.body}
      onClose={() => close(null)}
      onSubmit={() => !missing && close({ reason: reason.trim() })}
      footer={
        <>
          <Button onClick={() => close(null)}>Cancel</Button>
          <Button type="submit" variant={req.tone === "danger" ? "danger" : "primary"} disabled={missing} autoFocus={!req.reason}>
            {req.confirmLabel}
          </Button>
        </>
      }
    >
      {req.reason ? (
        <Field label={req.reason.label} hint={req.reason.hint} optional={!req.reason.required} htmlFor="confirm-reason">
          <Textarea
            id="confirm-reason"
            autoFocus
            rows={3}
            value={reason}
            placeholder={req.reason.placeholder}
            onChange={(e) => setReason(e.target.value)}
          />
        </Field>
      ) : null}
    </Dialog>
  );
}
