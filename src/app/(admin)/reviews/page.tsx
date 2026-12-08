"use client";

import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { useApi, useUrlState } from "@/lib/query";
import { useModeration } from "@/lib/decisions";
import { formatDateTime } from "@/lib/format";
import type { Moderation, Paged, Review, Settings } from "@/lib/types";
import { Stars } from "@/components/ui/badge";
import { EmptyState, ErrorState, FilterTabs, PageHeader, Pagination, SearchInput, Toolbar } from "@/components/ui/page";
import { Panel } from "@/components/ui/table";
import { ModRow, ModSkeleton } from "@/components/community/mod-row";

type Filter = "" | Moderation;

export default function ReviewsPage() {
  const { values, set, page } = useUrlState(["status", "search"] as const);
  const list = useApi<Paged<Review>>("/admin/reviews", { status: values.status, search: values.search, page, perPage: 20 });
  const pending = useApi<Paged<Review>>("/admin/reviews", { status: "pending", perPage: 1 });
  const settings = useApi<Settings>("/admin/settings");
  const mod = useModeration("reviews");

  return (
    <>
      <PageHeader
        title="Reviews"
        description={
          settings.data
            ? settings.data.moderateReviews
              ? "New product reviews wait here until you approve them. Approved reviews count towards product and store ratings."
              : "Reviews publish straight away (moderation is off in Settings). You can still unpublish or delete them here."
            : "Product reviews from shoppers."
        }
      />
      <Panel>
        <Toolbar>
          <FilterTabs<Filter>
            label="Review status"
            value={values.status as Filter}
            onChange={(v) => set({ status: v })}
            options={[
              { value: "", label: "All" },
              { value: "pending", label: "Pending", count: pending.data?.total },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
            ]}
          />
          <SearchInput value={values.search} onChange={(v) => set({ search: v })} placeholder="Author, email or text" />
        </Toolbar>
        {list.error ? (
          <ErrorState error={list.error} onRetry={() => list.refetch()} />
        ) : list.isPending ? (
          <ModSkeleton />
        ) : list.data?.items.length ? (
          <ul className={list.isPlaceholderData ? "opacity-60" : undefined}>
            {list.data.items.map((r) => (
              <ModRow
                key={r.id}
                head={
                  <>
                    <Stars rating={r.rating} />
                    <span className="font-semibold text-ink">{r.author}</span>
                    {r.verified ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                        <BadgeCheck className="size-3.5" aria-hidden /> Verified buyer
                      </span>
                    ) : null}
                    <span className="text-slate-500">
                      on{" "}
                      <Link href={`/products/${r.productId}`} className="font-medium text-link hover:underline">
                        {r.productName}
                      </Link>
                    </span>
                  </>
                }
                text={r.text}
                sub={
                  <>
                    {r.email} · {formatDateTime(r.createdAt)}
                    {r.vendor ? ` · store: ${r.vendor}` : ""}
                  </>
                }
                status={r.status}
                busy={mod.busy(r.id)}
                onApprove={() => mod.approve(r.id)}
                onReject={() => mod.reject(r.id)}
                onDelete={() => mod.remove(r.id)}
              />
            ))}
          </ul>
        ) : (
          <div className="py-14">
            <EmptyState
              icon={<Star className="size-5" aria-hidden />}
              title={values.status === "pending" ? "No reviews waiting" : "No reviews match"}
              body={values.status === "pending" ? "New reviews appear here for approval." : undefined}
            />
          </div>
        )}
        {list.data ? <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onPage={(p) => set({ page: p })} noun="review" /> : null}
      </Panel>
    </>
  );
}
