"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Mail, Reply, Trash2 } from "lucide-react";
import { del, patch } from "@/lib/api";
import { useAction, useApi, useUrlState } from "@/lib/query";
import { cn, formatDateTime, formatRelative } from "@/lib/format";
import type { ContactMessage, Paged } from "@/lib/types";
import { Button, IconButton } from "@/components/ui/button";
import { confirmAction } from "@/components/ui/dialog";
import { EmptyState, ErrorState, FilterTabs, PageHeader, Pagination, SearchInput, Toolbar } from "@/components/ui/page";
import { Panel } from "@/components/ui/table";
import { ModSkeleton } from "@/components/community/mod-row";

type Filter = "" | "1";

export default function MessagesPage() {
  const { values, set, page } = useUrlState(["unread", "search", "open"] as const);
  const list = useApi<Paged<ContactMessage>>("/admin/messages", { unread: values.unread ? true : undefined, search: values.search, page, perPage: 20 });
  const unread = useApi<Paged<ContactMessage>>("/admin/messages", { unread: true, perPage: 1 });

  return (
    <>
      <PageHeader title="Messages" description="Sent through the storefront's contact form. Reply by email; opening a message marks it read." />
      <Panel>
        <Toolbar>
          <FilterTabs<Filter>
            label="Messages"
            value={values.unread as Filter}
            onChange={(v) => set({ unread: v })}
            options={[
              { value: "", label: "All" },
              { value: "1", label: "Unread", count: unread.data?.total },
            ]}
          />
          <SearchInput value={values.search} onChange={(v) => set({ search: v })} placeholder="Name, email, subject or text" />
        </Toolbar>
        {list.error ? (
          <ErrorState error={list.error} onRetry={() => list.refetch()} />
        ) : list.isPending ? (
          <ModSkeleton />
        ) : list.data?.items.length ? (
          <ul className={list.isPlaceholderData ? "opacity-60" : undefined}>
            {list.data.items.map((m) => (
              <MessageRow key={m.id} message={m} startOpen={values.open === m.id} />
            ))}
          </ul>
        ) : (
          <div className="py-14">
            <EmptyState icon={<Mail className="size-5" aria-hidden />} title={values.unread ? "No unread messages" : "No messages"} />
          </div>
        )}
        {list.data ? <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onPage={(p) => set({ page: p })} noun="message" /> : null}
      </Panel>
    </>
  );
}

function MessageRow({ message: m, startOpen }: { message: ContactMessage; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const ref = useRef<HTMLLIElement>(null);
  const mark = useAction((read: boolean) => patch(`/admin/messages/${m.id}`, { read }), { invalidate: ["/admin/messages"] });
  const remove = useAction(() => del(`/admin/messages/${m.id}`), { invalidate: ["/admin/messages"], success: "Message deleted." });

  useEffect(() => {
    if (!startOpen) return;
    ref.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [startOpen]);
  // Opening an unread message marks it read (once).
  const { mutate } = mark;
  useEffect(() => {
    if (open && !m.read) mutate(true);
  }, [open, m.read, mutate]);

  const replyHref = `mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject}`)}&body=${encodeURIComponent(`\n\n---\nOn ${formatDateTime(m.createdAt)}, ${m.name} wrote:\n${m.message}`)}`;

  return (
    <li ref={ref} className="border-b border-line/70 last:border-b-0">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-start gap-4 px-5 py-4 text-left hover:bg-slate-50/60">
        <span className={cn("mt-2 size-2 shrink-0 rounded-full", m.read ? "bg-transparent" : "bg-accent-500")} aria-label={m.read ? undefined : "Unread"} />
        <div className="grid min-w-0 flex-1 gap-0.5">
          <p className="flex items-baseline gap-2 text-sm">
            <span className={cn("truncate text-ink", !m.read && "font-semibold")}>{m.name}</span>
            <span className="truncate text-xs text-slate-500">{m.email}</span>
          </p>
          <p className={cn("truncate text-sm", m.read ? "text-slate-700" : "font-semibold text-ink")}>{m.subject}</p>
          {!open ? <p className="truncate text-[13px] text-slate-500">{m.message}</p> : null}
        </div>
        <span className="flex shrink-0 items-center gap-3">
          <span className="text-xs text-slate-500">{formatRelative(m.createdAt)}</span>
          <ChevronDown className={cn("size-4 text-slate-400 transition-transform", open && "rotate-180")} aria-hidden />
        </span>
      </button>
      {open ? (
        <div className="grid gap-4 pr-5 pb-5 pl-11">
          <p className="max-w-[75ch] text-sm leading-6 whitespace-pre-line text-slate-800">{m.message}</p>
          <div className="flex flex-wrap items-center gap-2">
            <a href={replyHref} className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-brand-600 px-3 text-[13px] font-semibold text-white hover:bg-brand-700 dark:bg-brand-500 dark:text-brand-950">
              <Reply className="size-4" aria-hidden />
              Reply by email
            </a>
            <Button size="sm" variant="ghost" onClick={() => mark.mutate(false)} disabled={!m.read || mark.isPending}>
              Mark unread
            </Button>
            <IconButton
              label="Delete message"
              variant="danger-ghost"
              className="ml-auto"
              onClick={async () => {
                const ok = await confirmAction({ title: "Delete this message?", body: `From ${m.name}. It is removed for good.`, confirmLabel: "Delete", tone: "danger" });
                if (ok) remove.mutate();
              }}
            >
              <Trash2 />
            </IconButton>
          </div>
        </div>
      ) : null}
    </li>
  );
}
