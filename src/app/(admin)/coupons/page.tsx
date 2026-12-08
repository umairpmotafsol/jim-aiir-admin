"use client";

import { useState } from "react";
import { Pencil, Plus, TicketPercent, Trash2 } from "lucide-react";
import { ApiError, del, patch, post } from "@/lib/api";
import { useAction, useApi, useUrlState } from "@/lib/query";
import { formatDate, formatMoney, formatNumber } from "@/lib/format";
import type { Coupon, Paged } from "@/lib/types";
import { StatusBadge } from "@/components/ui/badge";
import { Button, IconButton } from "@/components/ui/button";
import { confirmAction, Dialog } from "@/components/ui/dialog";
import { AffixInput, Field, Input, Select, Switch } from "@/components/ui/field";
import { EmptyState, ErrorState, PageHeader, Pagination, SearchInput, Toolbar } from "@/components/ui/page";
import { EmptyRow, Panel, SkeletonRows, Table, Td, Th, THead, Tr } from "@/components/ui/table";

const couponState = (c: Coupon) =>
  !c.active ? "inactive" : c.expiresAt && new Date(c.expiresAt) < new Date() ? "expired" : c.usageLimit !== null && c.usedCount >= c.usageLimit ? "expired" : "active";

export default function CouponsPage() {
  const { values, set, page } = useUrlState(["search"] as const);
  const list = useApi<Paged<Coupon>>("/admin/coupons", { search: values.search, page, perPage: 20 });
  const [editing, setEditing] = useState<Coupon | "new" | null>(null);

  const toggle = useAction((c: Coupon) => patch(`/admin/coupons/${c.code}`, { active: !c.active }), {
    invalidate: ["/admin/coupons"],
    success: (_r, c) => `${c.code} ${c.active ? "turned off" : "turned on"}.`,
  });
  const remove = useAction((code: string) => del(`/admin/coupons/${code}`), { invalidate: ["/admin/coupons"], success: "Coupon deleted." });

  return (
    <>
      <PageHeader
        title="Coupons"
        description="Discount codes shoppers enter in the cart. They apply to the whole order, across stores."
        actions={
          <Button variant="primary" icon={<Plus />} onClick={() => setEditing("new")}>
            New coupon
          </Button>
        }
      />
      <Panel>
        <Toolbar>
          <SearchInput value={values.search} onChange={(v) => set({ search: v })} placeholder="Search codes" />
        </Toolbar>
        {list.error ? (
          <ErrorState error={list.error} onRetry={() => list.refetch()} />
        ) : (
          <Table>
            <THead>
              <Th>Code</Th>
              <Th>Discount</Th>
              <Th>Minimum order</Th>
              <Th>Used</Th>
              <Th>Expires</Th>
              <Th>Status</Th>
              <Th>
                <span className="sr-only">Actions</span>
              </Th>
            </THead>
            <tbody>
              {list.isPending ? (
                <SkeletonRows cols={7} rows={4} />
              ) : list.data?.items.length ? (
                list.data.items.map((c) => (
                  <Tr key={c.code}>
                    <Td>
                      <span className="rounded-md border border-dashed border-brand-300 bg-brand-50 px-2 py-1 font-mono text-[13px] font-semibold tracking-wide text-brand-800 dark:text-brand-300">
                        {c.code}
                      </span>
                      {c.description ? <p className="mt-1.5 max-w-xs truncate text-xs text-slate-500">{c.description}</p> : null}
                    </Td>
                    <Td className="font-semibold text-ink">{c.type === "percent" ? `${c.amount}% off` : `${formatMoney(c.amount)} off`}</Td>
                    <Td className="text-slate-600">{c.minSubtotal ? formatMoney(c.minSubtotal) : "None"}</Td>
                    <Td className="text-slate-700 num">
                      {formatNumber(c.usedCount)}
                      {c.usageLimit !== null ? <span className="text-slate-500"> / {formatNumber(c.usageLimit)}</span> : null}
                    </Td>
                    <Td className="whitespace-nowrap text-slate-600">{c.expiresAt ? formatDate(c.expiresAt) : "Never"}</Td>
                    <Td>
                      <StatusBadge status={couponState(c)} />
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <Button size="sm" variant="ghost" onClick={() => toggle.mutate(c)} disabled={toggle.isPending && toggle.variables?.code === c.code}>
                          {c.active ? "Turn off" : "Turn on"}
                        </Button>
                        <IconButton label={`Edit ${c.code}`} onClick={() => setEditing(c)}>
                          <Pencil />
                        </IconButton>
                        <IconButton
                          label={`Delete ${c.code}`}
                          variant="danger-ghost"
                          onClick={async () => {
                            const ok = await confirmAction({
                              title: `Delete ${c.code}?`,
                              body: "Shoppers can no longer use it. Orders that already used it keep their discount. Turning it off keeps the record instead.",
                              confirmLabel: "Delete coupon",
                              tone: "danger",
                            });
                            if (ok) remove.mutate(c.code);
                          }}
                        >
                          <Trash2 />
                        </IconButton>
                      </div>
                    </Td>
                  </Tr>
                ))
              ) : (
                <EmptyRow cols={7}>
                  <EmptyState
                    icon={<TicketPercent className="size-5" aria-hidden />}
                    title="No coupons yet"
                    body="Create a code for a campaign or a partner."
                    action={
                      <Button variant="primary" size="sm" onClick={() => setEditing("new")}>
                        New coupon
                      </Button>
                    }
                  />
                </EmptyRow>
              )}
            </tbody>
          </Table>
        )}
        {list.data ? <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onPage={(p) => set({ page: p })} noun="coupon" /> : null}
      </Panel>
      {editing ? <CouponDialog coupon={editing === "new" ? null : editing} onClose={() => setEditing(null)} /> : null}
    </>
  );
}

function CouponDialog({ coupon: c, onClose }: { coupon: Coupon | null; onClose: () => void }) {
  const [code, setCode] = useState(c?.code ?? "");
  const [type, setType] = useState<Coupon["type"]>(c?.type ?? "percent");
  const [amount, setAmount] = useState(c ? String(c.amount) : "");
  const [description, setDescription] = useState(c?.description ?? "");
  const [minSubtotal, setMin] = useState(c?.minSubtotal ? String(c.minSubtotal) : "");
  const [expiresAt, setExpires] = useState(c?.expiresAt ? c.expiresAt.slice(0, 10) : "");
  const [usageLimit, setLimit] = useState(c?.usageLimit ? String(c.usageLimit) : "");
  const [active, setActive] = useState(c?.active ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const body = () => ({
    ...(c ? {} : { code: code.trim().toUpperCase() }),
    type,
    amount: Number(amount),
    description: description.trim(),
    active,
    minSubtotal: minSubtotal ? Number(minSubtotal) : 0,
    // End of the chosen day, so "expires 31 Dec" still works on 31 Dec.
    expiresAt: expiresAt ? new Date(`${expiresAt}T23:59:59`).toISOString() : null,
    usageLimit: usageLimit ? Number(usageLimit) : null,
  });
  const save = useAction(() => (c ? patch(`/admin/coupons/${c.code}`, body()) : post("/admin/coupons", body())), {
    invalidate: ["/admin/coupons"],
    success: c ? "Coupon saved." : "Coupon created.",
    silentError: true,
    onSuccess: onClose,
  });

  const submit = () => {
    const e: Record<string, string> = {};
    if (!c && !/^[A-Za-z0-9_-]{3,30}$/.test(code.trim())) e.code = "Use 3–30 letters, numbers, dashes or underscores.";
    const n = Number(amount);
    if (!(n > 0)) e.amount = "Enter an amount greater than 0.";
    else if (type === "percent" && n > 100) e.amount = "A percentage cannot be more than 100.";
    if (usageLimit && !(Number.isInteger(Number(usageLimit)) && Number(usageLimit) >= 1)) e.usageLimit = "Use a whole number, 1 or more.";
    setErrors(e);
    if (Object.keys(e).length) return;
    save.mutate(undefined, { onError: (err) => setErrors(err instanceof ApiError ? { ...err.fields, _form: err.message } : {}) });
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title={c ? `Edit ${c.code}` : "New coupon"}
      onSubmit={submit}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" loading={save.isPending}>
            {c ? "Save" : "Create coupon"}
          </Button>
        </>
      }
    >
      {errors._form ? <p className="text-sm text-red-700">{errors._form}</p> : null}
      <Field label="Code" error={errors.code} hint={c ? "Codes cannot be changed." : "Shoppers type this in the cart. Not case-sensitive."} htmlFor="c-code">
        <Input id="c-code" value={code} disabled={!!c} autoFocus={!c} onChange={(e) => setCode(e.target.value.toUpperCase())} className="font-mono tracking-wide uppercase" />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Discount type" htmlFor="c-type">
          <Select id="c-type" value={type} onChange={(e) => setType(e.target.value as Coupon["type"])}>
            <option value="percent">Percentage off</option>
            <option value="fixed">Fixed amount off</option>
          </Select>
        </Field>
        <Field label="Amount" error={errors.amount} htmlFor="c-amount">
          <AffixInput id="c-amount" inputMode="decimal" prefix={type === "fixed" ? "$" : undefined} suffix={type === "percent" ? "%" : undefined} value={amount} onChange={(e) => setAmount(e.target.value)} />
        </Field>
        <Field label="Minimum order" optional error={errors.minSubtotal} htmlFor="c-min">
          <AffixInput id="c-min" inputMode="decimal" prefix="$" value={minSubtotal} onChange={(e) => setMin(e.target.value)} />
        </Field>
        <Field label="Usage limit" optional hint="Total uses across all shoppers." error={errors.usageLimit} htmlFor="c-limit">
          <Input id="c-limit" inputMode="numeric" className="num" value={usageLimit} onChange={(e) => setLimit(e.target.value)} />
        </Field>
        <Field label="Expires" optional error={errors.expiresAt} htmlFor="c-exp">
          <Input id="c-exp" type="date" value={expiresAt} onChange={(e) => setExpires(e.target.value)} />
        </Field>
      </div>
      <Field label="Description" optional hint="For your reference; shoppers do not see it." htmlFor="c-desc">
        <Input id="c-desc" value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <Switch checked={active} onChange={setActive} label="Active" description="Turn off to pause the code without deleting it." />
    </Dialog>
  );
}
