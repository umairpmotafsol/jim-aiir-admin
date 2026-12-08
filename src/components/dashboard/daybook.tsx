"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Mail, MessageCircleQuestion, MessagesSquare, Package, Receipt, Star, Store } from "lucide-react";
import { useApi } from "@/lib/query";
import { useCategoryNames, useStoreNames } from "@/lib/stores";
import { useModeration, useProductDecision, useStoreDecision } from "@/lib/decisions";
import { cn, dayKey, dayLabel, formatMoney, formatTime, fullName, plural } from "@/lib/format";
import type { Comment, ContactMessage, Inquiry, Order, Paged, Product, Review, Store as StoreT } from "@/lib/types";
import { Button, ButtonLink } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState, FilterTabs, Skeleton } from "@/components/ui/page";

type Entry = {
  key: string;
  at: string;
  /** Waiting on the operator (drawn in the accent, sorted into "Needs a decision"). */
  open: boolean;
  kind: "order" | "store" | "product" | "review" | "comment" | "inquiry" | "message";
  title: ReactNode;
  meta?: ReactNode;
  quote?: string;
  actions?: ReactNode;
};

const ICON = { order: Receipt, store: Store, product: Package, review: Star, comment: MessagesSquare, inquiry: MessageCircleQuestion, message: Mail };
const KIND_LABEL = { order: "Order", store: "Store application", product: "Product submission", review: "Review", comment: "Blog comment", inquiry: "Product question", message: "Contact message" };

const PAGE = { perPage: 12 };

type Filter = "all" | "open" | "orders";

export function Daybook() {
  const [filter, setFilter] = useState<Filter>("all");
  const orders = useApi<Paged<Order>>("/admin/orders", PAGE);
  const stores = useApi<Paged<StoreT>>("/admin/vendors", { status: "pending", ...PAGE });
  const products = useApi<Paged<Product>>("/admin/products", { status: "pending", ...PAGE });
  const reviews = useApi<Paged<Review>>("/admin/reviews", { status: "pending", ...PAGE });
  const comments = useApi<Paged<Comment>>("/admin/comments", { status: "pending", ...PAGE });
  const inquiries = useApi<Paged<Inquiry>>("/admin/inquiries", { status: "open", vendor: "aiir-own", ...PAGE });
  const messages = useApi<Paged<ContactMessage>>("/admin/messages", { unread: true, ...PAGE });

  const storeName = useStoreNames();
  const categoryNames = useCategoryNames();
  const store = useStoreDecision();
  const product = useProductDecision();
  const review = useModeration("reviews");
  const comment = useModeration("comments");

  const all = [orders, stores, products, reviews, comments, inquiries, messages];
  const loading = all.some((q) => q.isPending);

  const entries: Entry[] = [
    ...(orders.data?.items ?? []).map<Entry>((o) => ({
      key: `o-${o.id}`,
      at: o.createdAt,
      open: false,
      kind: "order",
      title: (
        <>
          <Link href={`/orders/${o.id}`} className="font-semibold text-ink hover:underline">
            Order #{o.number}
          </Link>{" "}
          placed by {fullName(o.billing) || o.email}
        </>
      ),
      meta: (
        <>
          {formatMoney(o.total, o.currency)} · {plural(o.lines.reduce((n, l) => n + l.quantity, 0), "item")} · {o.paymentMethod}
        </>
      ),
      actions: (
        <>
          <StatusBadge status={o.status} />
          <ButtonLink href={`/orders/${o.id}`} size="sm">
            Open
          </ButtonLink>
        </>
      ),
    })),
    ...(stores.data?.items ?? []).map<Entry>((s) => ({
      key: `s-${s.slug}`,
      at: s.createdAt,
      open: true,
      kind: "store",
      title: (
        <>
          <Link href={`/stores/${s.slug}`} className="font-semibold text-ink hover:underline">
            {s.name}
          </Link>{" "}
          applied to sell on AIIR
        </>
      ),
      meta: [s.email, s.address?.city].filter(Boolean).join(" · "),
      actions: (
        <>
          <Button size="sm" variant="ghost" onClick={() => store.reject(s)} disabled={store.busy(s.slug)}>
            Reject
          </Button>
          <Button size="sm" variant="primary" onClick={() => store.approve(s)} loading={store.busy(s.slug)}>
            Approve
          </Button>
        </>
      ),
    })),
    ...(products.data?.items ?? []).map<Entry>((p) => ({
      key: `p-${p.id}`,
      at: p.updatedAt,
      open: true,
      kind: "product",
      title: (
        <>
          <Link href={`/products/${p.id}`} className="font-semibold text-ink hover:underline">
            {p.name}
          </Link>{" "}
          submitted by {storeName(p.vendor)}
        </>
      ),
      meta: (
        <>
          {formatMoney(p.price)}
          {p.onSale ? " on sale" : ""} · {categoryNames(p.categories)}
        </>
      ),
      actions: (
        <>
          <Button size="sm" variant="ghost" onClick={() => product.reject(p)} disabled={product.busy(p.id)}>
            Reject
          </Button>
          <Button size="sm" variant="primary" onClick={() => product.publish(p)} loading={product.busy(p.id)}>
            Publish
          </Button>
        </>
      ),
    })),
    ...(reviews.data?.items ?? []).map<Entry>((r) => ({
      key: `r-${r.id}`,
      at: r.createdAt,
      open: true,
      kind: "review",
      title: (
        <>
          <span className="font-semibold text-ink">{r.rating}-star review</span> of {r.productName} by {r.author}
        </>
      ),
      quote: r.text,
      actions: (
        <>
          <Button size="sm" variant="ghost" onClick={() => review.reject(r.id)} disabled={review.busy(r.id)}>
            Reject
          </Button>
          <Button size="sm" variant="primary" onClick={() => review.approve(r.id)} loading={review.busy(r.id)}>
            Approve
          </Button>
        </>
      ),
    })),
    ...(comments.data?.items ?? []).map<Entry>((c) => ({
      key: `c-${c.id}`,
      at: c.createdAt,
      open: true,
      kind: "comment",
      title: (
        <>
          <span className="font-semibold text-ink">{c.author}</span> commented on{" "}
          <Link href={`/posts/${c.post}`} className="font-medium text-ink hover:underline">
            {c.postTitle ?? c.post}
          </Link>
        </>
      ),
      quote: c.text,
      actions: (
        <>
          <Button size="sm" variant="ghost" onClick={() => comment.reject(c.id)} disabled={comment.busy(c.id)}>
            Reject
          </Button>
          <Button size="sm" variant="primary" onClick={() => comment.approve(c.id)} loading={comment.busy(c.id)}>
            Approve
          </Button>
        </>
      ),
    })),
    ...(inquiries.data?.items ?? []).map<Entry>((q) => ({
      key: `q-${q.id}`,
      at: q.createdAt,
      open: true,
      kind: "inquiry",
      title: (
        <>
          <span className="font-semibold text-ink">{q.name}</span> asked about {q.productName}
        </>
      ),
      quote: q.message,
      actions: (
        <ButtonLink href={`/inquiries?open=${q.id}`} size="sm" variant="primary">
          Answer
        </ButtonLink>
      ),
    })),
    ...(messages.data?.items ?? []).map<Entry>((m) => ({
      key: `m-${m.id}`,
      at: m.createdAt,
      open: true,
      kind: "message",
      title: (
        <>
          <span className="font-semibold text-ink">{m.name}</span> wrote: {m.subject}
        </>
      ),
      quote: m.message,
      actions: (
        <ButtonLink href={`/messages?open=${m.id}`} size="sm">
          Read
        </ButtonLink>
      ),
    })),
  ]
    .filter((e) => (filter === "open" ? e.open : filter === "orders" ? e.kind === "order" : true))
    .sort((a, b) => +new Date(b.at) - +new Date(a.at));

  const openCount = [stores, products, reviews, comments, inquiries, messages].reduce((n, q) => n + (q.data?.total ?? 0), 0);

  const days: { key: string; label: string; items: Entry[] }[] = [];
  for (const e of entries) {
    const k = dayKey(e.at);
    const last = days[days.length - 1];
    if (last?.key === k) last.items.push(e);
    else days.push({ key: k, label: dayLabel(e.at), items: [e] });
  }

  return (
    <section className="card" aria-labelledby="daybook-title">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
        <h2 id="daybook-title" className="text-base font-bold">
          Daybook
        </h2>
        <FilterTabs<Filter>
          label="Show"
          value={filter}
          onChange={setFilter}
          options={[
            { value: "all", label: "Everything" },
            { value: "open", label: "Needs a decision", count: loading ? undefined : openCount },
            { value: "orders", label: "Orders" },
          ]}
        />
      </header>

      <div className="px-5 pb-3">
        {loading ? (
          <div className="grid gap-3 py-5">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : days.length === 0 ? (
          <div className="py-14">
            <EmptyState
              title={filter === "open" ? "Nothing is waiting on you" : "No activity yet"}
              body={
                filter === "open"
                  ? "Store applications, product submissions, reviews, comments, questions and messages appear here as they arrive."
                  : "Orders and submissions appear here as they arrive."
              }
            />
          </div>
        ) : (
          days.map((day) => (
            <div key={day.key} className="animate-enter">
              <h3 className="flex items-center gap-3 pt-5 pb-1.5 font-display text-[13px] font-bold text-primary">
                {day.label}
                <span className="h-px flex-1 bg-brand-200" aria-hidden />
                <span className="font-sans text-xs font-medium text-slate-500">{plural(day.items.length, "entry", "entries")}</span>
              </h3>
              <ol>
                {day.items.map((e) => {
                  const Icon = ICON[e.kind];
                  return (
                    <li
                      key={e.key}
                      className="grid grid-cols-[3rem_2rem_minmax(0,1fr)] items-start gap-x-3 gap-y-2 border-t border-line/70 py-3 first:border-t-0 sm:grid-cols-[3.25rem_2rem_minmax(0,1fr)_auto] sm:items-center"
                    >
                      <time dateTime={e.at} className="pt-1.5 text-[13px] text-slate-500 num sm:pt-0">
                        {formatTime(e.at)}
                      </time>
                      <span
                        className={cn(
                          "grid size-8 place-items-center rounded-lg",
                          e.open ? "bg-accent-100 text-accent-700" : "bg-brand-100 text-brand-700 dark:text-brand-300",
                        )}
                        title={KIND_LABEL[e.kind]}
                      >
                        <Icon className="size-4" aria-hidden />
                        <span className="sr-only">{KIND_LABEL[e.kind]}</span>
                      </span>
                      <div className="min-w-0 text-sm leading-6 text-slate-700">
                        <p className="truncate">{e.title}</p>
                        {e.quote ? (
                          <p className="truncate text-[13px] text-slate-500">&ldquo;{e.quote}&rdquo;</p>
                        ) : e.meta ? (
                          <p className="truncate text-[13px] text-slate-500">{e.meta}</p>
                        ) : null}
                      </div>
                      <div className="col-start-3 flex flex-wrap items-center gap-2 sm:col-start-4 sm:justify-end">{e.actions}</div>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
