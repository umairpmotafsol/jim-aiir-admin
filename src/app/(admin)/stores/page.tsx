"use client";

import Link from "next/link";
import { Store as StoreIcon } from "lucide-react";
import { useApi, useUrlState } from "@/lib/query";
import { useStoreDecision } from "@/lib/decisions";
import { formatDate } from "@/lib/format";
import type { Paged, Store, VendorStatus } from "@/lib/types";
import { Stars, StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Thumb } from "@/components/ui/image-upload";
import { EmptyState, ErrorState, FilterTabs, PageHeader, Pagination, SearchInput, Toolbar } from "@/components/ui/page";
import { EmptyRow, Panel, SkeletonRows, Table, Td, Th, THead, Tr } from "@/components/ui/table";

type Filter = "" | VendorStatus;

export default function StoresPage() {
  const { values, set, page } = useUrlState(["status", "search"] as const);
  const list = useApi<Paged<Store>>("/admin/vendors", { status: values.status, search: values.search, page, perPage: 20 });
  const counts = {
    pending: useApi<Paged<Store>>("/admin/vendors", { status: "pending", perPage: 1 }).data?.total,
    active: useApi<Paged<Store>>("/admin/vendors", { status: "active", perPage: 1 }).data?.total,
    suspended: useApi<Paged<Store>>("/admin/vendors", { status: "suspended", perPage: 1 }).data?.total,
    rejected: useApi<Paged<Store>>("/admin/vendors", { status: "rejected", perPage: 1 }).data?.total,
  };
  const decide = useStoreDecision();

  return (
    <>
      <PageHeader title="Stores" description="Sellers on AIIR. New applications wait here for approval; approving or rejecting emails the applicant." />
      <Panel>
        <Toolbar>
          <FilterTabs<Filter>
            label="Store status"
            value={values.status as Filter}
            onChange={(v) => set({ status: v })}
            options={[
              { value: "", label: "All" },
              { value: "pending", label: "Applications", count: counts.pending },
              { value: "active", label: "Active", count: counts.active },
              { value: "suspended", label: "Suspended", count: counts.suspended },
              { value: "rejected", label: "Rejected", count: counts.rejected },
            ]}
          />
          <SearchInput value={values.search} onChange={(v) => set({ search: v })} placeholder="Search stores" />
        </Toolbar>
        {list.error ? (
          <ErrorState error={list.error} onRetry={() => list.refetch()} />
        ) : (
          <Table>
            <THead>
              <Th>Store</Th>
              <Th>Contact</Th>
              <Th>Rating</Th>
              <Th>Joined</Th>
              <Th>Status</Th>
              <Th>
                <span className="sr-only">Actions</span>
              </Th>
            </THead>
            <tbody className={list.isPlaceholderData ? "opacity-60" : undefined}>
              {list.isPending ? (
                <SkeletonRows cols={6} />
              ) : list.data?.items.length ? (
                list.data.items.map((s) => (
                  <Tr key={s.slug}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Thumb src={s.logo} className="size-10 rounded-full" />
                        <div className="min-w-0">
                          <Link href={`/stores/${s.slug}`} className="block font-semibold text-ink hover:underline">
                            {s.name}
                          </Link>
                          <span className="block text-xs text-slate-500">/store/{s.slug}</span>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <span className="block text-slate-700">{s.email}</span>
                      <span className="block text-xs text-slate-500">{s.address?.city || s.phone || ""}</span>
                    </Td>
                    <Td>
                      {s.reviewCount ? (
                        <span className="flex items-center gap-1.5">
                          <Stars rating={s.rating} />
                          <span className="text-xs text-slate-500 num">({s.reviewCount})</span>
                        </span>
                      ) : (
                        <span className="text-xs text-slate-500">No reviews</span>
                      )}
                    </Td>
                    <Td className="whitespace-nowrap text-slate-600">{formatDate(s.createdAt)}</Td>
                    <Td>
                      <StatusBadge status={s.status} />
                    </Td>
                    <Td>
                      <div className="flex justify-end gap-1.5">
                        {s.status === "pending" ? (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => decide.reject(s)} disabled={decide.busy(s.slug)}>
                              Reject
                            </Button>
                            <Button size="sm" variant="primary" onClick={() => decide.approve(s)} loading={decide.busy(s.slug)}>
                              Approve
                            </Button>
                          </>
                        ) : (
                          <ButtonLink href={`/stores/${s.slug}`} size="sm">
                            Manage
                          </ButtonLink>
                        )}
                      </div>
                    </Td>
                  </Tr>
                ))
              ) : (
                <EmptyRow cols={6}>
                  <EmptyState
                    icon={<StoreIcon className="size-5" aria-hidden />}
                    title={values.status === "pending" ? "No applications waiting" : "No stores match"}
                    body={values.status === "pending" ? "New vendor registrations appear here." : undefined}
                  />
                </EmptyRow>
              )}
            </tbody>
          </Table>
        )}
        {list.data ? <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onPage={(p) => set({ page: p })} noun="store" /> : null}
      </Panel>
    </>
  );
}
