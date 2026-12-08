"use client";

import Link from "next/link";
import { MessagesSquare } from "lucide-react";
import { useApi, useUrlState } from "@/lib/query";
import { useModeration } from "@/lib/decisions";
import { formatDateTime } from "@/lib/format";
import type { Comment, Moderation, Paged, Post, Settings } from "@/lib/types";
import { EmptyState, ErrorState, FilterTabs, PageHeader, Pagination, SearchInput, Toolbar } from "@/components/ui/page";
import { Panel } from "@/components/ui/table";
import { ModRow, ModSkeleton } from "@/components/community/mod-row";

type Filter = "" | Moderation;

export default function CommentsPage() {
  const { values, set, page } = useUrlState(["status", "search"] as const);
  const list = useApi<Paged<Comment>>("/admin/comments", { status: values.status, search: values.search, page, perPage: 20 });
  const pending = useApi<Paged<Comment>>("/admin/comments", { status: "pending", perPage: 1 });
  const posts = useApi<Paged<Post>>("/admin/posts", { perPage: 100 });
  const settings = useApi<Settings>("/admin/settings");
  const mod = useModeration("comments");
  const title = (slug: string) => posts.data?.items.find((p) => p.slug === slug)?.title ?? slug.replace(/-/g, " ");

  return (
    <>
      <PageHeader
        title="Blog comments"
        description={
          settings.data?.moderateComments === false
            ? "Comments publish straight away (moderation is off in Settings). You can still unpublish or delete them here."
            : "Comments on blog posts wait here until you approve them."
        }
      />
      <Panel>
        <Toolbar>
          <FilterTabs<Filter>
            label="Comment status"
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
            {list.data.items.map((c) => (
              <ModRow
                key={c.id}
                head={
                  <>
                    <span className="font-semibold text-ink">{c.author}</span>
                    <span className="text-slate-500">
                      on{" "}
                      <Link href={`/posts/${c.post}`} className="font-medium text-link hover:underline">
                        {c.postTitle ?? title(c.post)}
                      </Link>
                    </span>
                  </>
                }
                text={c.text}
                sub={
                  <>
                    {c.email}
                    {c.website ? ` · ${c.website}` : ""} · {formatDateTime(c.createdAt)}
                  </>
                }
                status={c.status}
                busy={mod.busy(c.id)}
                onApprove={() => mod.approve(c.id)}
                onReject={() => mod.reject(c.id)}
                onDelete={() => mod.remove(c.id)}
              />
            ))}
          </ul>
        ) : (
          <div className="py-14">
            <EmptyState
              icon={<MessagesSquare className="size-5" aria-hidden />}
              title={values.status === "pending" ? "No comments waiting" : "No comments match"}
            />
          </div>
        )}
        {list.data ? <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onPage={(p) => set({ page: p })} noun="comment" /> : null}
      </Panel>
    </>
  );
}
