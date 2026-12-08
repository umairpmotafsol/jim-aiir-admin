"use client";

import type { ReactNode } from "react";
import { Trash2 } from "lucide-react";
import type { Moderation } from "@/lib/types";
import { StatusBadge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/page";

/** One review or comment: who and where on top, the text, then the decision. */
export function ModRow({
  head,
  sub,
  text,
  status,
  busy,
  onApprove,
  onReject,
  onDelete,
}: {
  head: ReactNode;
  sub: ReactNode;
  text: string;
  status: Moderation;
  busy: boolean;
  onApprove: () => void;
  onReject: () => void;
  onDelete: () => void;
}) {
  return (
    <li className="grid gap-3 border-b border-line/70 px-5 py-4 last:border-b-0 md:grid-cols-[minmax(0,1fr)_auto] md:items-start md:gap-6">
      <div className="grid min-w-0 gap-1.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">{head}</div>
        <p className="max-w-[75ch] text-sm leading-6 whitespace-pre-line text-slate-800">{text}</p>
        <p className="text-xs text-slate-500">{sub}</p>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 md:justify-end">
        <StatusBadge status={status} className="mr-1" />
        {status !== "rejected" ? (
          <Button size="sm" variant="ghost" onClick={onReject} disabled={busy}>
            {status === "approved" ? "Unpublish" : "Reject"}
          </Button>
        ) : null}
        {status !== "approved" ? (
          <Button size="sm" variant="primary" onClick={onApprove} loading={busy}>
            Approve
          </Button>
        ) : null}
        <IconButton label="Delete" variant="danger-ghost" onClick={onDelete} disabled={busy}>
          <Trash2 />
        </IconButton>
      </div>
    </li>
  );
}

export function ModSkeleton() {
  return (
    <ul>
      {Array.from({ length: 5 }, (_, i) => (
        <li key={i} className="grid gap-2 border-b border-line/70 px-5 py-4 last:border-b-0">
          <Skeleton className="h-4 w-60" />
          <Skeleton className="h-4 w-full max-w-xl" />
          <Skeleton className="h-3 w-40" />
        </li>
      ))}
    </ul>
  );
}
