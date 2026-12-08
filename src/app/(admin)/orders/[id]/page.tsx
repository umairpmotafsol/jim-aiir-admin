"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Mail, Phone } from "lucide-react";
import { patch } from "@/lib/api";
import { useAction, useApi } from "@/lib/query";
import { COUNTRIES, cn, formatDateTime, formatMoney, fullName } from "@/lib/format";
import { ORDER_STATUSES, PAYMENT_STATUSES, type Address, type Order, type OrderStatus, type PaymentStatus } from "@/lib/types";
import { statusInfo, TONE_DOT } from "@/lib/status";
import { useStoreNames } from "@/lib/stores";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { confirmAction } from "@/components/ui/dialog";
import { Field, Select, Textarea } from "@/components/ui/field";
import { Thumb } from "@/components/ui/image-upload";
import { ErrorState, PageHeader, Section, Skeleton } from "@/components/ui/page";

export default function OrderPage() {
  const { id } = useParams<{ id: string }>();
  const order = useApi<Order>(`/admin/orders/${id}`);
  const storeName = useStoreNames();

  if (order.error) return <ErrorState error={order.error} onRetry={() => order.refetch()} />;
  if (!order.data) {
    return (
      <div className="grid gap-6">
        <Skeleton className="h-16 w-80" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          <Skeleton className="h-96" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }
  const o = order.data;
  const money = (n: number) => formatMoney(n, o.currency);

  return (
    <>
      <PageHeader
        back={{ href: "/orders", label: "Orders" }}
        title={`Order #${o.number}`}
        meta={
          <>
            <StatusBadge status={o.status} />
            <StatusBadge status={o.paymentStatus} />
          </>
        }
        description={`Placed ${formatDateTime(o.createdAt)} by ${fullName(o.billing) || o.email}${o.customerId ? "" : " (guest checkout)"}.`}
      />

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="grid gap-6">
          <Section title="Items" bodyClassName="p-0">
            <ul>
              {o.lines.map((l) => (
                <li key={`${l.productId}-${l.vendor}`} className="flex items-center gap-4 border-b border-line/70 px-5 py-3.5 last:border-b-0">
                  <Thumb src={l.image} className="size-12" />
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${l.productId}`} className="font-semibold text-ink hover:underline">
                      {l.name}
                    </Link>
                    <p className="text-[13px] text-slate-500">
                      Sold by {storeName(l.vendor)} · {money(l.price)} × {l.quantity}
                    </p>
                  </div>
                  <span className="font-semibold text-ink num">{money(l.total)}</span>
                </li>
              ))}
            </ul>
            <dl className="grid gap-2 border-t border-line bg-surface/60 px-5 py-4 text-sm num">
              <Row label="Subtotal" value={money(o.subtotal)} />
              {o.discount ? <Row label={`Discount${o.couponCode ? ` (${o.couponCode})` : ""}`} value={`−${money(o.discount)}`} /> : null}
              <Row label={`Shipping · ${o.shippingMethod}`} value={money(o.shippingTotal)} />
              <Row label="Total" value={money(o.total)} strong />
            </dl>
          </Section>

          <Section title="Stores" description="Each store's part of the order. Stores update their own parts from the Store Manager.">
            <ul className="grid gap-2">
              {o.vendorOrders.map((v) => (
                <li key={v.vendor ?? "aiir"} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-line px-4 py-3">
                  <div>
                    {v.vendor ? (
                      <Link href={`/stores/${v.vendor}`} className="font-semibold text-ink hover:underline">
                        {storeName(v.vendor)}
                      </Link>
                    ) : (
                      <span className="font-semibold text-ink">AIIR (own products)</span>
                    )}
                    <p className="text-[13px] text-slate-500">
                      {money(v.subtotal)} · updated {formatDateTime(v.updatedAt)}
                    </p>
                  </div>
                  <StatusBadge status={v.status} />
                </li>
              ))}
            </ul>
          </Section>

          <Section title="History">
            {o.history.length ? (
              <ol className="relative grid gap-4 before:absolute before:top-2 before:bottom-2 before:left-[5px] before:w-px before:bg-line">
                {[...o.history].reverse().map((h, i) => (
                  <li key={i} className="relative grid gap-0.5 pl-6">
                    <span className={cn("absolute top-1.5 left-0 size-[11px] rounded-full ring-3 ring-card", TONE_DOT[statusInfo(h.status).tone])} aria-hidden />
                    <p className="text-sm text-ink">
                      <span className="font-semibold">{statusInfo(h.status).label}</span>
                      {h.vendor !== undefined ? <span className="text-slate-600"> · {storeName(h.vendor)}</span> : null}
                    </p>
                    {h.note ? <p className="text-[13px] text-slate-600">{h.note}</p> : null}
                    <time className="text-xs text-slate-500">{formatDateTime(h.at)}</time>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-slate-600">No status changes since the order was placed.</p>
            )}
          </Section>
        </div>

        <div className="grid gap-6">
          <StatusPanel order={o} />
          <Section title="Customer">
            <div className="grid gap-3 text-sm">
              <p className="font-semibold text-ink">{fullName(o.billing)}</p>
              <a href={`mailto:${o.email}`} className="flex items-center gap-2 text-link hover:underline">
                <Mail className="size-4" aria-hidden />
                {o.email}
              </a>
              <a href={`tel:${o.phone}`} className="flex items-center gap-2 text-link hover:underline">
                <Phone className="size-4" aria-hidden />
                {o.phone}
              </a>
              {o.customerId ? (
                <Link href={`/users?search=${encodeURIComponent(o.email)}`} className="text-[13px] font-semibold text-link hover:underline">
                  View account
                </Link>
              ) : null}
            </div>
          </Section>
          <Section title="Addresses">
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-1">
              <AddressBlock title="Billing" a={o.billing} />
              <AddressBlock title="Shipping" a={o.shipping} />
            </div>
            {o.notes ? (
              <div className="mt-5 rounded-lg bg-surface p-3 text-sm">
                <p className="text-xs font-semibold text-slate-500">Order note</p>
                <p className="mt-1 whitespace-pre-line text-slate-800">{o.notes}</p>
              </div>
            ) : null}
          </Section>
        </div>
      </div>
    </>
  );
}

function StatusPanel({ order: o }: { order: Order }) {
  const [status, setStatus] = useState<OrderStatus>(o.status);
  const [note, setNote] = useState("");
  const [payment, setPayment] = useState<PaymentStatus>(o.paymentStatus);
  const cancelled = o.status === "cancelled";

  const setOrder = useAction((v: { status: OrderStatus; note?: string }) => patch<Order>(`/admin/orders/${o.id}/status`, v), {
    invalidate: ["/admin/orders"],
    success: (r) => `Order #${o.number} is now ${statusInfo((r as Order).status).label.toLowerCase()}.`,
    onSuccess: () => setNote(""),
  });
  const setPay = useAction((paymentStatus: PaymentStatus) => patch<Order>(`/admin/orders/${o.id}/payment`, { paymentStatus }), {
    invalidate: ["/admin/orders"],
    success: (_r, v) => `Payment marked ${v}.`,
  });

  const save = async () => {
    if (status === "cancelled") {
      const ok = await confirmAction({
        title: `Cancel order #${o.number}?`,
        body: "Every store's part is cancelled, the items go back in stock and the customer is emailed. A cancelled order cannot be reopened.",
        confirmLabel: "Cancel order",
        tone: "danger",
      });
      if (!ok) return;
    }
    setOrder.mutate({ status, note: note.trim() || undefined });
  };

  return (
    <Section title="Status" description={cancelled ? "This order is cancelled and can no longer change." : "Applies to every store's part of the order."}>
      <div className="grid gap-4">
        <Field label="Order status" htmlFor="order-status">
          <Select id="order-status" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)} disabled={cancelled}>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>
                {statusInfo(s).label}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Note" optional hint={status === "cancelled" ? "Included in the cancellation email." : "Kept in the order history."} htmlFor="order-note">
          <Textarea id="order-note" rows={2} value={note} onChange={(e) => setNote(e.target.value)} disabled={cancelled} />
        </Field>
        <Button
          variant={status === "cancelled" ? "danger" : "primary"}
          onClick={save}
          loading={setOrder.isPending}
          disabled={cancelled || (status === o.status && !note.trim())}
        >
          {status === "cancelled" ? "Cancel order" : "Update status"}
        </Button>
        <div className="mt-1 border-t border-line pt-4">
          <Field label="Payment" hint={`${o.paymentMethod}. Card payments are not taken online yet.`} htmlFor="order-payment">
            <div className="flex gap-2">
              <Select id="order-payment" className="flex-1" value={payment} onChange={(e) => setPayment(e.target.value as PaymentStatus)}>
                {PAYMENT_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {statusInfo(s).label}
                  </option>
                ))}
              </Select>
              <Button onClick={() => setPay.mutate(payment)} loading={setPay.isPending} disabled={payment === o.paymentStatus}>
                Save
              </Button>
            </div>
          </Field>
        </div>
      </div>
    </Section>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={cn("flex justify-between gap-4", strong ? "border-t border-line pt-2 text-base font-bold text-ink" : "text-slate-600")}>
      <dt>{label}</dt>
      <dd className={strong ? "" : "text-ink"}>{value}</dd>
    </div>
  );
}

function AddressBlock({ title, a }: { title: string; a: Address }) {
  return (
    <div className="text-sm leading-6">
      <p className="mb-1 text-xs font-semibold text-slate-500">{title}</p>
      <p className="text-ink">{fullName(a)}</p>
      {a.company ? <p className="text-slate-700">{a.company}</p> : null}
      <p className="text-slate-700">{a.address1}</p>
      {a.address2 ? <p className="text-slate-700">{a.address2}</p> : null}
      <p className="text-slate-700">
        {a.city}
        {a.county ? `, ${a.county}` : ""} {a.postcode}
      </p>
      <p className="text-slate-700">{COUNTRIES[a.country] ?? a.country}</p>
    </div>
  );
}
