"use client";

import { useState } from "react";
import { cn, formatDate } from "@/lib/format";
import type { SalesDay } from "@/lib/types";

/**
 * Daily columns beside a figure in the key-figures strip. One series, so no legend: the tile's label names it.
 * Earlier days are the light step, today the dark step (lightness, not hue, carries the
 * emphasis). Each column is focusable and shows its day and value; the same numbers are
 * in the screen-reader table below.
 */
export function TrendColumns({
  days,
  value,
  format,
  label,
  className,
}: {
  days: SalesDay[];
  value: (d: SalesDay) => number;
  format: (n: number) => string;
  label: string;
  className?: string;
}) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...days.map(value), 0);
  const tip = active !== null ? days[active] : null;
  return (
    <div className={cn("relative", className)}>
      <div className="flex h-9 items-end gap-[2px]" onPointerLeave={() => setActive(null)} role="presentation">
        {days.map((d, i) => {
          const v = value(d);
          const h = max ? Math.max((v / max) * 100, v ? 6 : 0) : 0;
          const last = i === days.length - 1;
          return (
            <button
              key={d.date}
              type="button"
              tabIndex={i === days.length - 1 ? 0 : -1}
              aria-label={`${formatDate(d.date)}: ${format(v)}`}
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              onKeyDown={(e) => {
                const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
                if (!step) return;
                e.preventDefault();
                const next = (e.currentTarget.parentElement?.children[Math.min(days.length - 1, Math.max(0, i + step))] as HTMLElement | undefined);
                next?.focus();
              }}
              className="group relative flex h-full min-w-0 flex-1 items-end focus:outline-none"
            >
              {/* Zero days still show a hairline on the baseline so the time axis reads. */}
              <span
                className={cn(
                  "block w-full rounded-t-[2px] transition-opacity",
                  v ? (last ? "bg-chart-now" : "bg-chart-bar") : "bg-line",
                  active !== null && active !== i && "opacity-45",
                  "group-focus-visible:outline-2 group-focus-visible:outline-offset-1 group-focus-visible:outline-brand-500",
                )}
                style={{ height: v ? `${h}%` : "2px" }}
              />
            </button>
          );
        })}
      </div>
      <div className="mt-1 flex justify-between text-[10px] leading-3 text-slate-500 num" aria-hidden>
        <span>{formatDate(days[0].date).replace(/ \d{4}$/, "")}</span>
        <span>Today</span>
      </div>
      {tip ? (
        <div
          className="pointer-events-none absolute bottom-full z-10 mb-2 -translate-x-1/2 rounded-lg border border-line bg-card px-2.5 py-1.5 text-xs whitespace-nowrap shadow-lift"
          style={{ left: `${((active! + 0.5) / days.length) * 100}%` }}
        >
          <span className="block font-semibold text-ink num">{format(value(tip))}</span>
          <span className="text-slate-500">{formatDate(tip.date)}</span>
        </div>
      ) : null}
      <table className="sr-only">
        <caption>{label} by day</caption>
        <tbody>
          {days.map((d) => (
            <tr key={d.date}>
              <th scope="row">{formatDate(d.date)}</th>
              <td>{format(value(d))}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
