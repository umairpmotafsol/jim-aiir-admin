"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, MessageCircleQuestion, Trash2 } from "lucide-react";
import { del, patch } from "@/lib/api";
import { useAction, useApi, useUrlState } from "@/lib/query";
import { cn, formatDateTime, formatRelative } from "@/lib/format";
import { useStoreNames } from "@/lib/stores";
import type { Inquiry, InquiryStatus, Paged } from "@/lib/types";
import { StatusBadge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { confirmAction } from "@/components/ui/dialog";
import { Checkbox, Select, Textarea } from "@/components/ui/field";
import { EmptyState, ErrorState, FilterTabs, PageHeader, Pagination, SearchInput, Toolbar } from "@/components/ui/page";
import { Panel } from "@/components/ui/table";
import { ModSkeleton } from "@/components/community/mod-row";

type Filter = "" | InquiryStatus;

export default function InquiriesPage() {
  const { values, set, page } = useUrlState(["status", "search", "vendor", "open"] as const);
  const list = useApi<Paged<Inquiry>>("/admin/inquiries", { status: values.status, search: values.search, vendor: values.vendor, page, perPage: 20 });
  const openCount = useApi<Paged<Inquiry>>("/admin/inquiries", { status: "open", vendor: values.vendor, perPage: 1 });

  return (
    <>
      <PageHeader
        title="Product questions"
        description="Questions shoppers ask on product pages. Stores answer their own from the Store Manager; questions about AIIR's products are yours."
      />
      <Panel>
        <Toolbar>
          <FilterTabs<Filter>
            label="Question status"
            value={values.status as Filter}
            onChange={(v) => set({ status: v })}
            options={[
              { value: "", label: "All" },
              { value: "open", label: "Open", count: openCount.data?.total },
              { value: "answered", label: "Answered" },
              { value: "closed", label: "Closed" },
            ]}
          />
          <Select value={values.vendor} onChange={(e) => set({ vendor: e.target.value })} aria-label="Products sold by" className="w-full sm:ml-auto sm:w-52">
            <option value="aiir-own">AIIR&rsquo;s products</option>
            <option value="">All stores</option>
          </Select>
          <SearchInput value={values.search} onChange={(v) => set({ search: v })} placeholder="Name, email, product or text" className="sm:ml-0" />
        </Toolbar>
        {list.error ? (
          <ErrorState error={list.error} onRetry={() => list.refetch()} />
        ) : list.isPending ? (
          <ModSkeleton />
        ) : list.data?.items.length ? (
          <ul className={list.isPlaceholderData ? "opacity-60" : undefined}>
            {list.data.items.map((q) => (
              <InquiryRow key={q.id} inquiry={q} startOpen={values.open === q.id} />
            ))}
          </ul>
        ) : (
          <div className="py-14">
            <EmptyState
              icon={<MessageCircleQuestion className="size-5" aria-hidden />}
              title={values.status === "open" ? "No open questions" : "No questions match"}
              body={values.status === "open" ? "Every question has an answer." : undefined}
            />
          </div>
        )}
        {list.data ? <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onPage={(p) => set({ page: p })} noun="question" /> : null}
      </Panel>
    </>
  );
}

function InquiryRow({ inquiry: q, startOpen }: { inquiry: Inquiry; startOpen: boolean }) {
  const storeName = useStoreNames();
  const [open, setOpen] = useState(startOpen || q.status === "open");
  const [reply, setReply] = useState(q.reply ?? "");
  const [isPublic, setPublic] = useState(q.public);
  const ref = useRef<HTMLLIElement>(null);
  useEffect(() => {
    if (startOpen) ref.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [startOpen]);

  const save = useAction((body: { reply?: string; public?: boolean; status?: InquiryStatus }) => patch(`/admin/inquiries/${q.id}`, body), {
    invalidate: ["/admin/inquiries"],
    success: (_r, b) => (b.reply !== undefined && b.reply !== q.reply ? `Reply emailed to ${q.name}.` : b.status ? `Question ${b.status === "closed" ? "closed" : "reopened"}.` : "Saved."),
  });
  const remove = useAction(() => del(`/admin/inquiries/${q.id}`), { invalidate: ["/admin/inquiries"], success: "Question deleted." });

  const replyChanged = reply.trim() !== (q.reply ?? "");
  const own = q.vendor === null;

  return (
    <li ref={ref} className={cn("border-b border-line/70 last:border-b-0", startOpen && "bg-accent-50/40")}>
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-start gap-4 px-5 py-4 text-left hover:bg-slate-50/60">
        <div className="grid min-w-0 flex-1 gap-1">
          <p className="text-sm">
            <span className="font-semibold text-ink">{q.name}</span>
            <span className="text-slate-500"> asked about </span>
            <span className="font-medium text-ink">{q.productName}</span>
            <span className="text-slate-500"> · {storeName(q.vendor)}</span>
          </p>
          <p className={cn("text-sm leading-6 text-slate-700", !open && "truncate")}>{q.message}</p>
        </div>
        <span className="flex shrink-0 items-center gap-3">
          <span className="hidden text-xs text-slate-500 sm:inline">{formatRelative(q.createdAt)}</span>
          <StatusBadge status={q.status} />
          <ChevronDown className={cn("size-4 text-slate-400 transition-transform", open && "rotate-180")} aria-hidden />
        </span>
      </button>
      {open ? (
        <div className="grid gap-4 px-5 pb-5">
          <p className="text-xs text-slate-500">
            {q.email} · asked {formatDateTime(q.createdAt)} ·{" "}
            <Link href={`/products/${q.productId}`} className="text-link hover:underline">
              Open product
            </Link>
            {q.repliedAt ? ` · answered ${formatDateTime(q.repliedAt)}` : ""}
          </p>
          <div className="grid gap-2">
            <label htmlFor={`reply-${q.id}`} className="text-[13px] font-semibold text-slate-800">
              {q.reply ? "Your answer" : "Answer"}
            </label>
            <Textarea id={`reply-${q.id}`} rows={4} value={reply} onChange={(e) => setReply(e.target.value)} placeholder={`Write to ${q.name}…`} />
            <p className="text-xs text-slate-500">{own ? "Sending emails the answer to the shopper." : "This store normally answers it; your answer is emailed to the shopper and replaces theirs."}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Checkbox
              label="Show this question and answer on the product page"
              checked={isPublic}
              onChange={(e) => {
                setPublic(e.target.checked);
                save.mutate({ public: e.target.checked });
              }}
            />
            <div className="ml-auto flex flex-wrap gap-2">
              <IconButton
                label="Delete question"
                variant="danger-ghost"
                onClick={async () => {
                  const ok = await confirmAction({ title: "Delete this question?", body: "It is removed for good, including from the product page.", confirmLabel: "Delete", tone: "danger" });
                  if (ok) remove.mutate();
                }}
              >
                <Trash2 />
              </IconButton>
              {q.status === "closed" ? (
                <Button size="sm" onClick={() => save.mutate({ status: q.reply ? "answered" : "open" })} disabled={save.isPending}>
                  Reopen
                </Button>
              ) : (
                <Button size="sm" onClick={() => save.mutate({ status: "closed" })} disabled={save.isPending}>
                  Close without answering
                </Button>
              )}
              <Button size="sm" variant="primary" onClick={() => save.mutate({ reply: reply.trim() })} loading={save.isPending} disabled={!reply.trim() || !replyChanged}>
                {q.reply ? "Update answer" : "Send answer"}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </li>
  );
}
