"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Receipt } from "lucide-react";
import { useApi, useUrlState } from "@/lib/query";
import { formatDateTime, formatMoney, fullName, plural } from "@/lib/format";
import { useStoreNames } from "@/lib/stores";
import type { Order, OrderStatus, Paged, Stats, Store } from "@/lib/types";
import { StatusBadge } from "@/components/ui/badge";
import { Select } from "@/components/ui/field";
import { EmptyState, ErrorState, FilterTabs, PageHeader, Pagination, SearchInput, Toolbar } from "@/components/ui/page";
import { EmptyRow, Panel, SkeletonRows, Table, Td, Th, THead, Tr } from "@/components/ui/table";

type Filter = "" | OrderStatus;

export default function OrdersPage() {
  const router = useRouter();
  const { values, set, page } = useUrlState(["status", "search", "vendor"] as const);
  const stats = useApi<Stats>("/admin/stats");
  const stores = useApi<Paged<Store>>("/admin/vendors", { perPage: 100 });
  const list = useApi<Paged<Order>>("/admin/orders", { status: values.status, search: values.search, vendor: values.vendor, page, perPage: 20 });
  const by = stats.data?.orders.byStatus;
  const storeName = useStoreNames();

  return (
    <>
      <PageHeader title="Orders" description="Every order across AIIR and its stores. Each store fulfils its own part; the order status follows from theirs." />
      <Panel>
        <Toolbar>
          <FilterTabs<Filter>
            label="Order status"
            value={values.status as Filter}
            onChange={(v) => set({ status: v })}
            options={[
              { value: "", label: "All", count: stats.data?.orders.orders },
              { value: "processing", label: "Processing", count: by?.processing ?? 0 },
              { value: "pending", label: "Pending", count: by?.pending ?? 0 },
              { value: "completed", label: "Completed", count: by?.completed ?? 0 },
              { value: "cancelled", label: "Cancelled", count: by?.cancelled ?? 0 },
            ]}
          />
          <Select value={values.vendor} onChange={(e) => set({ vendor: e.target.value })} aria-label="Store" className="w-full sm:ml-auto sm:w-48">
            <option value="">All stores</option>
            {stores.data?.items.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </Select>
          <SearchInput value={values.search} onChange={(v) => set({ search: v })} placeholder="Order number, name or email" className="sm:ml-0" />
        </Toolbar>
        {list.error ? (
          <ErrorState error={list.error} onRetry={() => list.refetch()} />
        ) : (
          <Table>
            <THead>
              <Th>Order</Th>
              <Th>Customer</Th>
              <Th>Placed</Th>
              <Th>Stores</Th>
              <Th>Payment</Th>
              <Th className="text-right">Total</Th>
              <Th>Status</Th>
            </THead>
            <tbody className={list.isPlaceholderData ? "opacity-60" : undefined}>
              {list.isPending ? (
                <SkeletonRows cols={7} />
              ) : list.data?.items.length ? (
                list.data.items.map((o) => (
                  <Tr key={o.id} className="cursor-pointer" onClick={() => router.push(`/orders/${o.id}`)}>
                    <Td>
                      <Link href={`/orders/${o.id}`} className="font-semibold text-ink hover:underline" onClick={(e) => e.stopPropagation()}>
                        #{o.number}
                      </Link>
                      <span className="block text-xs text-slate-500">{plural(o.lines.reduce((n, l) => n + l.quantity, 0), "item")}</span>
                    </Td>
                    <Td>
                      <span className="block font-medium text-ink">{fullName(o.billing) || "Guest"}</span>
                      <span className="block text-xs text-slate-500">{o.email}</span>
                    </Td>
                    <Td className="whitespace-nowrap text-slate-600">{formatDateTime(o.createdAt)}</Td>
                    <Td className="max-w-48 truncate text-slate-600">{o.vendorOrders.map((v) => storeName(v.vendor)).join(", ")}</Td>
                    <Td>
                      <StatusBadge status={o.paymentStatus} />
                      <span className="mt-0.5 block text-xs text-slate-500">{o.paymentMethod}</span>
                    </Td>
                    <Td className="text-right font-semibold text-ink">{formatMoney(o.total, o.currency)}</Td>
                    <Td>
                      <StatusBadge status={o.status} />
                    </Td>
                  </Tr>
                ))
              ) : (
                <EmptyRow cols={7}>
                  <EmptyState
                    icon={<Receipt className="size-5" aria-hidden />}
                    title={values.search || values.status || values.vendor ? "No orders match" : "No orders yet"}
                    body={values.search || values.status || values.vendor ? "Try another status, store or search." : "Orders placed on the storefront appear here."}
                  />
                </EmptyRow>
              )}
            </tbody>
          </Table>
        )}
        {list.data ? <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onPage={(p) => set({ page: p })} noun="order" /> : null}
      </Panel>
    </>
  );
}
