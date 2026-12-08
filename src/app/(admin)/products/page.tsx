"use client";

import Link from "next/link";
import { Package, Plus } from "lucide-react";
import { useApi, useUrlState } from "@/lib/query";
import { useProductDecision } from "@/lib/decisions";
import { formatDate, formatMoney, formatNumber } from "@/lib/format";
import { useCategoryNames, useStoreNames } from "@/lib/stores";
import type { Paged, Product, ProductStatus, Stats, Store } from "@/lib/types";
import { StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Select } from "@/components/ui/field";
import { Thumb } from "@/components/ui/image-upload";
import { EmptyState, ErrorState, FilterTabs, PageHeader, Pagination, SearchInput, Toolbar } from "@/components/ui/page";
import { EmptyRow, Panel, SkeletonRows, Table, Td, Th, THead, Tr } from "@/components/ui/table";

type Filter = "" | ProductStatus;

export default function ProductsPage() {
  const { values, set, page } = useUrlState(["status", "search", "vendor"] as const);
  const stats = useApi<Stats>("/admin/stats");
  const stores = useApi<Paged<Store>>("/admin/vendors", { perPage: 100 });
  const list = useApi<Paged<Product>>("/admin/products", { status: values.status, vendor: values.vendor, search: values.search, page, perPage: 20 });
  const decide = useProductDecision();
  const by = stats.data?.products;
  const total = by ? Object.values(by).reduce((a, b) => a + (b ?? 0), 0) : undefined;
  const storeName = useStoreNames();
  const categoryNames = useCategoryNames();

  return (
    <>
      <PageHeader
        title="Products"
        description="AIIR's own products and every store's listings. Store submissions wait for approval when product approval is on."
        actions={
          <ButtonLink href="/products/new" variant="primary" icon={<Plus />}>
            Add product
          </ButtonLink>
        }
      />
      <Panel>
        <Toolbar>
          <FilterTabs<Filter>
            label="Product status"
            value={values.status as Filter}
            onChange={(v) => set({ status: v })}
            options={[
              { value: "", label: "All", count: total },
              { value: "pending", label: "Awaiting approval", count: by?.pending ?? 0 },
              { value: "published", label: "Published", count: by?.published ?? 0 },
              { value: "draft", label: "Drafts", count: by?.draft ?? 0 },
              { value: "rejected", label: "Rejected", count: by?.rejected ?? 0 },
            ]}
          />
          <Select value={values.vendor} onChange={(e) => set({ vendor: e.target.value })} aria-label="Sold by" className="w-full sm:ml-auto sm:w-48">
            <option value="">All sellers</option>
            <option value="aiir-own">AIIR (own products)</option>
            {stores.data?.items.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </Select>
          <SearchInput value={values.search} onChange={(v) => set({ search: v })} placeholder="Search products" className="sm:ml-0" />
        </Toolbar>
        {list.error ? (
          <ErrorState error={list.error} onRetry={() => list.refetch()} />
        ) : (
          <Table>
            <THead>
              <Th>Product</Th>
              <Th>Sold by</Th>
              <Th className="text-right">Price</Th>
              <Th className="text-right">Stock</Th>
              <Th className="text-right">Sales</Th>
              <Th>Status</Th>
              <Th>
                <span className="sr-only">Actions</span>
              </Th>
            </THead>
            <tbody className={list.isPlaceholderData ? "opacity-60" : undefined}>
              {list.isPending ? (
                <SkeletonRows cols={7} />
              ) : list.data?.items.length ? (
                list.data.items.map((p) => (
                  <Tr key={p.id}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <Thumb src={p.images[0]?.thumb ?? p.images[0]?.src} alt="" className="size-11" />
                        <div className="min-w-0">
                          <Link href={`/products/${p.id}`} className="block truncate font-semibold text-ink hover:underline">
                            {p.name}
                          </Link>
                          <span className="block truncate text-xs text-slate-500">
                            {categoryNames(p.categories)} · updated {formatDate(p.updatedAt)}
                          </span>
                        </div>
                      </div>
                    </Td>
                    <Td className="whitespace-nowrap text-slate-700">{storeName(p.vendor)}</Td>
                    <Td className="text-right">
                      <span className="font-semibold text-ink">{formatMoney(p.price)}</span>
                      {p.onSale ? <span className="block text-xs text-slate-500 line-through">{formatMoney(p.regularPrice)}</span> : null}
                    </Td>
                    <Td className="whitespace-nowrap text-right text-slate-700">
                      {p.stock === null ? (p.inStock ? "In stock" : <span className="text-red-700">Out</span>) : p.stock === 0 ? <span className="text-red-700">0</span> : formatNumber(p.stock)}
                    </Td>
                    <Td className="text-right text-slate-700">{formatNumber(p.totalSales)}</Td>
                    <Td>
                      <StatusBadge status={p.status} />
                    </Td>
                    <Td>
                      <div className="flex justify-end gap-1.5">
                        {p.status === "pending" ? (
                          <>
                            <Button size="sm" variant="ghost" onClick={() => decide.reject(p)} disabled={decide.busy(p.id)}>
                              Reject
                            </Button>
                            <Button size="sm" variant="primary" onClick={() => decide.publish(p)} loading={decide.busy(p.id)}>
                              Publish
                            </Button>
                          </>
                        ) : (
                          <ButtonLink href={`/products/${p.id}`} size="sm">
                            Edit
                          </ButtonLink>
                        )}
                      </div>
                    </Td>
                  </Tr>
                ))
              ) : (
                <EmptyRow cols={7}>
                  <EmptyState
                    icon={<Package className="size-5" aria-hidden />}
                    title={values.status === "pending" ? "No products awaiting approval" : "No products match"}
                    body={values.status === "pending" ? "Store submissions appear here for review." : "Try another status, seller or search."}
                  />
                </EmptyRow>
              )}
            </tbody>
          </Table>
        )}
        {list.data ? <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onPage={(p) => set({ page: p })} noun="product" /> : null}
      </Panel>
    </>
  );
}
