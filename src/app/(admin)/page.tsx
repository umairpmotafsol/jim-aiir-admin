"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { useApi } from "@/lib/query";
import { cn, formatLongDay, formatMoney, formatMoneyShort, formatNumber, plural } from "@/lib/format";
import type { OrderStatus, ProductStatus, SalesDay } from "@/lib/types";
import { ORDER_STATUSES, PRODUCT_STATUSES } from "@/lib/types";
import { statusInfo, TONE_DOT } from "@/lib/status";
import { useStats } from "@/components/shell/shell";
import { Daybook } from "@/components/dashboard/daybook";
import { TrendColumns } from "@/components/dashboard/trend";
import { ErrorState, PageHeader, Skeleton } from "@/components/ui/page";

const RANGES = [7, 30, 90] as const;

const QUEUES = [
  { key: "pendingVendors", one: "store", label: "stores", href: "/stores?status=pending" },
  { key: "pendingProducts", one: "product", label: "products", href: "/products?status=pending" },
  { key: "pendingReviews", one: "review", label: "reviews", href: "/reviews?status=pending" },
  { key: "pendingComments", one: "comment", label: "comments", href: "/comments?status=pending" },
  { key: "openInquiries", one: "question", label: "questions", href: "/inquiries?status=open&vendor=aiir-own" },
  { key: "unreadMessages", one: "message", label: "messages", href: "/messages?unread=1" },
] as const;

export default function TodayPage() {
  const [range, setRange] = useState<(typeof RANGES)[number]>(30);
  const stats = useStats();
  const sales = useApi<{ days: SalesDay[] }>("/admin/stats/sales", { days: range });
  const days = sales.data?.days;
  const revenue = days?.reduce((s, d) => s + d.revenue, 0) ?? 0;
  const orderCount = days?.reduce((s, d) => s + d.orders, 0) ?? 0;
  const q = stats.data?.queues;
  const waiting = q ? Object.values(q).reduce((a, b) => a + b, 0) : 0;

  const rangeToggle = (
    <div role="group" aria-label="Period for revenue and orders" className="flex rounded-md border border-line bg-surface p-0.5">
      {RANGES.map((r) => (
        <button
          key={r}
          type="button"
          aria-pressed={range === r}
          aria-label={`${r} days`}
          onClick={() => setRange(r)}
          className={cn(
            "h-6 rounded-[5px] px-2 text-xs font-semibold num transition-colors",
            range === r ? "bg-selected text-selected-ink" : "text-slate-600 hover:text-ink",
          )}
        >
          {r}d
        </button>
      ))}
    </div>
  );

  const waitingBody = q ? (
    <div className="flex items-start gap-4">
      <p className={cn("font-display text-[26px] leading-8 font-bold num", waiting > 0 ? "text-accent-700" : "text-ink")}>{formatNumber(waiting)}</p>
      {waiting > 0 ? (
        <ul className="flex flex-wrap gap-1.5 pt-0.5">
          {QUEUES.filter((x) => q[x.key] > 0).map((x) => (
            <li key={x.key}>
              <Link
                href={x.href}
                className="inline-flex h-6 items-center gap-1 rounded-full border border-line bg-surface px-2 text-xs text-slate-700 transition-colors hover:border-accent-400 hover:text-ink"
              >
                <b className="font-bold text-ink num">{q[x.key]}</b> {q[x.key] === 1 ? x.one : x.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="pt-1.5 text-[13px] text-slate-600">Every queue is clear.</p>
      )}
    </div>
  ) : (
    <FigureSkeleton />
  );

  return (
    <>
      <PageHeader title="Today" description={`${formatLongDay(new Date())} · everything that happened on AIIR, newest first.`} />

      {stats.error ? (
        <div className="card mb-6">
          <ErrorState error={stats.error} onRetry={() => stats.refetch()} />
        </div>
      ) : null}

      {/* Phone order follows the story: the count waiting, then the ledger, then the figures. */}
      <div className="flex flex-col gap-6">
        <section aria-label="Waiting on you" className={cn("card px-5 py-4 sm:hidden", waiting > 0 && "border-accent-300/70 dark:border-accent-700/40")}>
          <h2 className="mb-1.5 font-sans text-[13px] font-semibold text-slate-600">Waiting on you</h2>
          {waitingBody}
        </section>

        <section aria-label="Key figures" className="card order-3 grid gap-px overflow-hidden bg-line sm:order-none sm:grid-cols-2 xl:grid-cols-[1fr_1fr_0.8fr_1.3fr]">
          <Figure label={`Revenue · ${range} days`} hint="Processing and completed orders" action={rangeToggle}>
            {days ? (
              <div className={cn("flex items-start gap-5 transition-opacity", sales.isPlaceholderData && "opacity-50")}>
                <p className="shrink-0 font-display text-[26px] leading-8 font-bold num">{formatMoneyShort(revenue)}</p>
                <TrendColumns days={days} value={(d) => d.revenue} format={(n) => formatMoney(n)} label="Revenue" className="hidden min-w-0 flex-1 sm:block" />
              </div>
            ) : (
              <FigureSkeleton />
            )}
          </Figure>
          <Figure label={`Orders · ${range} days`} hint="Cancelled orders excluded">
            {days ? (
              <div className={cn("flex items-start gap-5 transition-opacity", sales.isPlaceholderData && "opacity-50")}>
                <p className="shrink-0 font-display text-[26px] leading-8 font-bold num">{formatNumber(orderCount)}</p>
                <TrendColumns days={days} value={(d) => d.orders} format={(n) => formatNumber(n)} label="Orders" className="hidden min-w-0 flex-1 sm:block" />
              </div>
            ) : (
              <FigureSkeleton />
            )}
          </Figure>
          <Figure
            label="Customers"
            hint="Registered customer accounts"
            action={
              <Link href="/users?role=customer" className="inline-flex items-center gap-1 text-xs font-semibold text-link hover:underline">
                See all <ArrowRight className="size-3" aria-hidden />
              </Link>
            }
          >
            {stats.data ? (
              <>
                <p className="font-display text-[26px] leading-8 font-bold num">{formatNumber(stats.data.customers)}</p>
                <p className="mt-0.5 text-xs text-slate-600">
                  {plural(stats.data.orders.orders, "order")} all time · {formatMoneyShort(stats.data.orders.revenue)}
                </p>
              </>
            ) : (
              <FigureSkeleton />
            )}
          </Figure>
          <Figure label="Waiting on you" hint="Items that need a decision or a reply" className="hidden sm:block">
            {waitingBody}
          </Figure>
        </section>

        <div className="order-2 grid items-start gap-6 sm:order-none xl:grid-cols-[minmax(0,1fr)_320px]">
          <Daybook />
          <aside className="grid gap-6">
            <Breakdown<OrderStatus>
              title="Orders by status"
              href="/orders"
              statuses={ORDER_STATUSES}
              counts={stats.data?.orders.byStatus}
              linkFor={(s) => `/orders?status=${s}`}
            />
            <Breakdown<ProductStatus>
              title="Catalogue"
              href="/products"
              statuses={PRODUCT_STATUSES}
              counts={stats.data?.products}
              linkFor={(s) => `/products?status=${s}`}
            />
          </aside>
        </div>
      </div>
    </>
  );
}

/** One cell of the key-figures strip: label (with an optional control) over its figure. */
function Figure({ label, hint, action, className, children }: { label: string; hint: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section aria-label={label} className={cn("bg-card px-5 py-4", className)}>
      <div className="flex h-6 items-center justify-between gap-2">
        <h2 className="font-sans text-[13px] font-semibold text-slate-600" title={hint}>
          {label}
        </h2>
        {action}
      </div>
      <div className="mt-1.5">{children}</div>
    </section>
  );
}

function FigureSkeleton() {
  return <Skeleton className="h-8 w-28" />;
}

/** Meter list: name, bar, figure per status; bars share one scale (the largest count). */
function Breakdown<S extends string>({
  title,
  href,
  statuses,
  counts,
  linkFor,
}: {
  title: string;
  href: string;
  statuses: readonly S[];
  counts: Partial<Record<S, number>> | undefined;
  linkFor: (s: S) => string;
}) {
  const max = counts ? Math.max(1, ...statuses.map((s) => counts[s] ?? 0)) : 1;
  return (
    <section className="card">
      <header className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <h2 className="text-[15px] font-bold">{title}</h2>
        <Link href={href} className="text-[13px] font-semibold text-link hover:underline">
          View all
        </Link>
      </header>
      <ul className="grid gap-1 p-3">
        {statuses.map((s) => {
          const n = counts?.[s] ?? 0;
          const { label, tone } = statusInfo(s);
          return (
            <li key={s}>
              <Link href={linkFor(s)} className="grid grid-cols-[6.5rem_minmax(0,1fr)_2.5rem] items-center gap-3 rounded-lg px-2 py-2 text-sm hover:bg-slate-50">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className={cn("size-2 rounded-full", TONE_DOT[tone])} aria-hidden />
                  {label}
                </span>
                <span className="h-2 overflow-hidden rounded-full bg-slate-100">
                  {counts ? (
                    <span className="block h-full rounded-full bg-chart-bar transition-[width] duration-500" style={{ width: `${(n / max) * 100}%` }} />
                  ) : null}
                </span>
                <span className="text-right font-semibold text-ink num">{counts ? formatNumber(n) : "–"}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
