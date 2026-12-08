"use client";

import Link from "next/link";
import { Newspaper, Plus } from "lucide-react";
import { useApi, useUrlState } from "@/lib/query";
import { formatDate } from "@/lib/format";
import type { Paged, Post } from "@/lib/types";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Thumb } from "@/components/ui/image-upload";
import { EmptyState, ErrorState, FilterTabs, PageHeader, Pagination, SearchInput, Toolbar } from "@/components/ui/page";
import { EmptyRow, Panel, SkeletonRows, Table, Td, Th, THead, Tr } from "@/components/ui/table";

type Filter = "" | "published" | "draft";

export default function PostsPage() {
  const { values, set, page } = useUrlState(["status", "search"] as const);
  const list = useApi<Paged<Post>>("/admin/posts", { status: values.status, search: values.search, page, perPage: 20 });

  return (
    <>
      <PageHeader
        title="Blog posts"
        description="Articles on the AIIR blog."
        actions={
          <ButtonLink href="/posts/new" variant="primary" icon={<Plus />}>
            New post
          </ButtonLink>
        }
      />
      <Panel>
        <Toolbar>
          <FilterTabs<Filter>
            label="Post status"
            value={values.status as Filter}
            onChange={(v) => set({ status: v })}
            options={[
              { value: "", label: "All" },
              { value: "published", label: "Published" },
              { value: "draft", label: "Drafts" },
            ]}
          />
          <SearchInput value={values.search} onChange={(v) => set({ search: v })} placeholder="Search titles" />
        </Toolbar>
        {list.error ? (
          <ErrorState error={list.error} onRetry={() => list.refetch()} />
        ) : (
          <Table>
            <THead>
              <Th>Post</Th>
              <Th>Category</Th>
              <Th>Author</Th>
              <Th>Published</Th>
              <Th>Status</Th>
            </THead>
            <tbody className={list.isPlaceholderData ? "opacity-60" : undefined}>
              {list.isPending ? (
                <SkeletonRows cols={5} rows={4} />
              ) : list.data?.items.length ? (
                list.data.items.map((p) => (
                  <Tr key={p.slug}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Thumb src={p.image} className="h-11 w-16" />
                        <div className="min-w-0">
                          <Link href={`/posts/${p.slug}`} className="block max-w-md truncate font-semibold text-ink hover:underline">
                            {p.title}
                          </Link>
                          <span className="block max-w-md truncate text-xs text-slate-500">{p.excerpt || `/blog/${p.slug}`}</span>
                        </div>
                      </div>
                    </Td>
                    <Td className="text-slate-700">{p.category}</Td>
                    <Td className="text-slate-700">{p.author}</Td>
                    <Td className="whitespace-nowrap text-slate-600">{p.publishedAt ? formatDate(p.publishedAt) : "Not yet"}</Td>
                    <Td>
                      <StatusBadge status={p.status} />
                    </Td>
                  </Tr>
                ))
              ) : (
                <EmptyRow cols={5}>
                  <EmptyState icon={<Newspaper className="size-5" aria-hidden />} title="No posts match" />
                </EmptyRow>
              )}
            </tbody>
          </Table>
        )}
        {list.data ? <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onPage={(p) => set({ page: p })} noun="post" /> : null}
      </Panel>
    </>
  );
}
