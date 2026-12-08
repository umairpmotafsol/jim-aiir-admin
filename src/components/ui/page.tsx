"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, CircleAlert, Inbox, Search, X } from "lucide-react";
import { cn, formatNumber } from "@/lib/format";
import { Button } from "./button";

export function PageHeader({
  title,
  description,
  actions,
  back,
  meta,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  back?: { href: string; label: string };
  meta?: ReactNode;
}) {
  return (
    <header className="mb-6 grid gap-3">
      {back ? (
        <Link href={back.href} className="inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-slate-600 hover:text-ink">
          <ArrowLeft className="size-4" aria-hidden />
          {back.label}
        </Link>
      ) : null}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="grid min-w-0 gap-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold sm:text-[28px] sm:leading-9">{title}</h1>
            {meta}
          </div>
          {description ? <p className="max-w-[70ch] text-sm leading-6 text-slate-600">{description}</p> : null}
        </div>
        {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
      </div>
    </header>
  );
}

/** Top strip of a list panel: filter tabs on the left, search on the right. */
export function Toolbar({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3 border-b border-line px-4 py-3 sm:px-5">{children}</div>;
}

export function FilterTabs<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string; count?: number }[];
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="-mx-1 flex max-w-full gap-1 overflow-x-auto px-1 py-0.5">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold whitespace-nowrap transition-colors",
              active ? "bg-selected text-selected-ink shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-ink",
            )}
          >
            {o.label}
            {o.count !== undefined ? (
              <span className={cn("num text-xs", active ? "text-selected-muted" : o.count > 0 && o.value === "pending" ? "text-accent-700" : "text-slate-400")}>
                {formatNumber(o.count)}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

/** Search box that reports after the user pauses typing. */
export function SearchInput({
  value,
  onChange,
  placeholder = "Search",
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [text, setText] = useState(value);
  const [synced, setSynced] = useState(value);
  if (value !== synced) {
    setSynced(value);
    setText(value);
  }
  useEffect(() => {
    if (text === value) return;
    const t = setTimeout(() => onChange(text.trim()), 300);
    return () => clearTimeout(t);
  }, [text, value, onChange]);
  return (
    <div className={cn("relative w-full sm:ml-auto sm:w-72", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
      <input
        type="search"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="h-9 w-full rounded-lg border border-line bg-card pr-8 pl-9 text-sm text-ink placeholder:text-slate-400 hover:border-slate-300 focus:border-brand-500 focus:ring-3 focus:ring-brand-500/20 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {text ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            setText("");
            onChange("");
          }}
          className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded text-slate-400 hover:text-ink"
        >
          <X className="size-3.5" />
        </button>
      ) : null}
    </div>
  );
}

export function Pagination({
  page,
  totalPages,
  total,
  onPage,
  noun = "item",
}: {
  page: number;
  totalPages: number;
  total: number;
  onPage: (p: number) => void;
  noun?: string;
}) {
  if (total === 0) return null;
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-[13px] text-slate-600 sm:px-5">
      <span className="num">
        {formatNumber(total)} {total === 1 ? noun : `${noun}s`}
        {totalPages > 1 ? ` · page ${page} of ${totalPages}` : ""}
      </span>
      {totalPages > 1 ? (
        <div className="flex gap-1.5">
          <Button size="sm" onClick={() => onPage(page - 1)} disabled={page <= 1} icon={<ChevronLeft />}>
            Previous
          </Button>
          <Button size="sm" onClick={() => onPage(page + 1)} disabled={page >= totalPages}>
            Next
            <ChevronRight />
          </Button>
        </div>
      ) : null}
    </div>
  );
}

export function EmptyState({ title, body, action, icon }: { title: string; body?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-sm justify-items-center gap-2 text-center">
      <span className="mb-1 grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:text-brand-300">
        {icon ?? <Inbox className="size-5" aria-hidden />}
      </span>
      <p className="font-display text-base font-bold text-ink">{title}</p>
      {body ? <p className="text-sm leading-6 text-slate-600">{body}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  return (
    <div className="mx-auto grid max-w-md justify-items-center gap-2 py-12 text-center">
      <span className="mb-1 grid size-11 place-items-center rounded-xl bg-red-50 text-red-600">
        <CircleAlert className="size-5" aria-hidden />
      </span>
      <p className="font-display text-base font-bold">Could not load this</p>
      <p className="text-sm text-slate-600">{error instanceof Error ? error.message : "Something went wrong."}</p>
      {onRetry ? (
        <Button size="sm" className="mt-2" onClick={onRetry}>
          Try again
        </Button>
      ) : null}
    </div>
  );
}

/** A labelled section inside a detail page. */
export function Section({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  return (
    <section className={cn("card", className)}>
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <div className="grid gap-0.5">
          <h2 className="text-[15px] font-bold">{title}</h2>
          {description ? <p className="text-[13px] text-slate-500">{description}</p> : null}
        </div>
        {actions}
      </header>
      <div className={cn("p-5", bodyClassName)}>{children}</div>
    </section>
  );
}

/** Label / value pairs for record details. */
export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-0.5">
      <dt className="text-xs font-semibold text-slate-500">{label}</dt>
      <dd className="text-sm break-words text-ink">{children || <span className="text-slate-400">Not set</span>}</dd>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse rounded-lg bg-slate-100", className)} />;
}
