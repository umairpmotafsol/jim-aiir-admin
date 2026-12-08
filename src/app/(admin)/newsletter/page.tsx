"use client";

import { useState } from "react";
import { Download, Send } from "lucide-react";
import { del, get } from "@/lib/api";
import { useAction, useApi, useUrlState } from "@/lib/query";
import { formatDate } from "@/lib/format";
import type { Paged, Subscriber } from "@/lib/types";
import { errorMessage, toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { confirmAction } from "@/components/ui/dialog";
import { EmptyState, ErrorState, PageHeader, Pagination, SearchInput, Toolbar } from "@/components/ui/page";
import { EmptyRow, Panel, SkeletonRows, Table, Td, Th, THead, Tr } from "@/components/ui/table";

export default function NewsletterPage() {
  const { values, set, page } = useUrlState(["search"] as const);
  const list = useApi<Paged<Subscriber>>("/admin/newsletter", { search: values.search, page, perPage: 50 });
  const [exporting, setExporting] = useState(false);

  const remove = useAction((email: string) => del(`/admin/newsletter/${encodeURIComponent(email)}`), {
    invalidate: ["/admin/newsletter"],
    success: (_r, email) => `${email} unsubscribed.`,
  });

  /** Every subscriber, all pages, as a CSV for the mailing tool. */
  const exportCsv = async () => {
    setExporting(true);
    try {
      const rows: Subscriber[] = [];
      for (let p = 1; ; p++) {
        const r = await get<Paged<Subscriber>>("/admin/newsletter", { page: p, perPage: 100 });
        rows.push(...r.items);
        if (p >= r.totalPages) break;
      }
      const csv = ["email,subscribed_at", ...rows.map((s) => `${s.email},${new Date(s.subscribedAt).toISOString()}`)].join("\n");
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `aiir-newsletter-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exported ${rows.length} subscribers.`);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setExporting(false);
    }
  };

  return (
    <>
      <PageHeader
        title="Newsletter"
        description="People who signed up in the storefront footer. Export the list to send a campaign from your mailing tool."
        actions={
          <Button onClick={exportCsv} loading={exporting} icon={<Download />} disabled={!list.data?.total}>
            Export CSV
          </Button>
        }
      />
      <Panel>
        <Toolbar>
          <SearchInput value={values.search} onChange={(v) => set({ search: v })} placeholder="Search emails" />
        </Toolbar>
        {list.error ? (
          <ErrorState error={list.error} onRetry={() => list.refetch()} />
        ) : (
          <Table className="min-w-[480px]">
            <THead>
              <Th>Email</Th>
              <Th>Subscribed</Th>
              <Th>
                <span className="sr-only">Actions</span>
              </Th>
            </THead>
            <tbody className={list.isPlaceholderData ? "opacity-60" : undefined}>
              {list.isPending ? (
                <SkeletonRows cols={3} />
              ) : list.data?.items.length ? (
                list.data.items.map((s) => (
                  <Tr key={s.email}>
                    <Td className="font-medium text-ink">{s.email}</Td>
                    <Td className="text-slate-600">{formatDate(s.subscribedAt)}</Td>
                    <Td className="text-right">
                      <Button
                        size="sm"
                        variant="danger-ghost"
                        disabled={remove.isPending && remove.variables === s.email}
                        onClick={async () => {
                          const ok = await confirmAction({
                            title: `Unsubscribe ${s.email}?`,
                            body: "They are taken off the list. They can sign up again from the storefront.",
                            confirmLabel: "Unsubscribe",
                            tone: "danger",
                          });
                          if (ok) remove.mutate(s.email);
                        }}
                      >
                        Unsubscribe
                      </Button>
                    </Td>
                  </Tr>
                ))
              ) : (
                <EmptyRow cols={3}>
                  <EmptyState icon={<Send className="size-5" aria-hidden />} title={values.search ? "No subscribers match" : "No subscribers yet"} />
                </EmptyRow>
              )}
            </tbody>
          </Table>
        )}
        {list.data ? <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onPage={(p) => set({ page: p })} noun="subscriber" /> : null}
      </Panel>
    </>
  );
}
