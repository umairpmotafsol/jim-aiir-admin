import type { ReactNode } from "react";
import { Star } from "lucide-react";
import { cn } from "@/lib/format";
import { statusInfo, TONE_CLASS, TONE_DOT, type StatusTone } from "@/lib/status";

export function Badge({ tone = "neutral", children, className }: { tone?: StatusTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold whitespace-nowrap ring-1 ring-inset",
        TONE_CLASS[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

/** A status word from the API, in the panel's shared vocabulary. */
export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const { label, tone } = statusInfo(status);
  return (
    <Badge tone={tone} className={className}>
      <span className={cn("size-1.5 rounded-full", TONE_DOT[tone])} aria-hidden />
      {label}
    </Badge>
  );
}

/** Orange count for things waiting on the operator. Renders nothing at zero. */
export function CountBadge({ count, className }: { count: number | undefined; className?: string }) {
  if (!count) return null;
  return (
    <span
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent-500 px-1.5 text-[11px] font-bold text-on-accent num",
        className,
      )}
    >
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function Stars({ rating, size = "sm" }: { rating: number; size?: "sm" | "md" }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`} role="img">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          aria-hidden
          className={cn(size === "sm" ? "size-3.5" : "size-4", i <= Math.round(rating) ? "fill-accent-500 text-accent-500" : "text-slate-300")}
        />
      ))}
    </span>
  );
}
