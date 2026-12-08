"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ApiError, patch } from "@/lib/api";
import { useAction, useApi } from "@/lib/query";
import type { PaymentMethod, Settings, ShippingMethod } from "@/lib/types";
import { Button, IconButton } from "@/components/ui/button";
import { AffixInput, Field, Input, Switch } from "@/components/ui/field";
import { ErrorState, PageHeader, Section, Skeleton } from "@/components/ui/page";

export default function SettingsPage() {
  const settings = useApi<Settings>("/admin/settings");
  if (settings.error) return <ErrorState error={settings.error} onRetry={() => settings.refetch()} />;
  if (!settings.data) {
    return (
      <div className="grid gap-6">
        <Skeleton className="h-16 w-72" />
        <Skeleton className="h-64" />
        <Skeleton className="h-64" />
      </div>
    );
  }
  return <SettingsForm key={JSON.stringify(settings.data)} initial={settings.data} />;
}

const idFrom = (label: string) =>
  label
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 30) || "method";

function SettingsForm({ initial }: { initial: Settings }) {
  const [s, setS] = useState<Settings>(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const up = <K extends keyof Settings>(k: K, v: Settings[K]) => setS((x) => ({ ...x, [k]: v }));
  const upShip = (i: number, patchRow: Partial<ShippingMethod>) => up("shippingMethods", s.shippingMethods.map((m, j) => (j === i ? { ...m, ...patchRow } : m)));
  const upPay = (i: number, patchRow: Partial<PaymentMethod>) => up("paymentMethods", s.paymentMethods.map((m, j) => (j === i ? { ...m, ...patchRow } : m)));

  const save = useAction(
    () =>
      patch<Settings>("/admin/settings", {
        ...s,
        currency: s.currency.trim().toUpperCase(),
        shippingMethods: s.shippingMethods.map((m) => ({ ...m, cost: Number(m.cost) || 0, minSubtotal: Number(m.minSubtotal) || 0 })),
      }),
    { invalidate: ["/admin/settings"], success: "Settings saved.", silentError: true },
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    save.mutate(undefined, { onError: (err) => setErrors(err instanceof ApiError ? { ...err.fields, _form: err.message } : {}) });
  };
  const dirty = JSON.stringify(s) !== JSON.stringify(initial);

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader
        title="Settings"
        description="Store-wide rules for checkout and moderation. Changes apply on the storefront straight away."
        actions={
          <>
            {dirty ? (
              <Button onClick={() => setS(initial)} variant="ghost">
                Discard changes
              </Button>
            ) : null}
            <Button type="submit" variant="primary" loading={save.isPending} disabled={!dirty}>
              Save settings
            </Button>
          </>
        }
      />
      {errors._form ? <p className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{errors._form}</p> : null}

      <div className="grid max-w-4xl gap-6">
        <Section title="Approvals & moderation" description="What needs your decision before it goes live.">
          <div className="grid gap-5">
            <Switch
              checked={s.requireVendorApproval}
              onChange={(v) => up("requireVendorApproval", v)}
              label="Approve new stores"
              description="New vendor registrations wait in Stores until you approve them."
            />
            <Switch
              checked={s.requireProductApproval}
              onChange={(v) => up("requireProductApproval", v)}
              label="Approve store products"
              description="Products a store publishes wait in Products until you approve them."
            />
            <Switch checked={s.moderateReviews} onChange={(v) => up("moderateReviews", v)} label="Moderate reviews" description="New product reviews wait until you approve them." />
            <Switch checked={s.moderateComments} onChange={(v) => up("moderateComments", v)} label="Moderate blog comments" description="New comments wait until you approve them." />
          </div>
        </Section>

        <Section title="Currency">
          <Field label="Store currency" hint="Three-letter ISO code, e.g. USD or EUR. Prices are not converted when you change it." error={errors.currency} htmlFor="currency" className="max-w-56">
            <Input id="currency" value={s.currency} maxLength={3} onChange={(e) => up("currency", e.target.value.toUpperCase())} className="font-semibold tracking-wider uppercase" />
          </Field>
        </Section>

        <Section
          title="Shipping methods"
          description="Shown at checkout. A minimum order makes a method appear only above that subtotal (e.g. free shipping)."
          actions={
            <Button
              size="sm"
              icon={<Plus />}
              onClick={() => up("shippingMethods", [...s.shippingMethods, { id: `method_${s.shippingMethods.length + 1}`, label: "", cost: 0, minSubtotal: 0, enabled: true }])}
            >
              Add method
            </Button>
          }
          bodyClassName="p-0"
        >
          <ul>
            {s.shippingMethods.map((m, i) => (
              <li key={i} className="grid gap-4 border-b border-line/70 p-5 last:border-b-0 sm:grid-cols-[minmax(0,1.4fr)_minmax(0,0.7fr)_minmax(0,0.8fr)_auto] sm:items-end">
                <Field label="Name" error={errors[`shippingMethods.${i}.label`] ?? errors[`shippingMethods.${i}.id`]} htmlFor={`ship-${i}`}>
                  <Input
                    id={`ship-${i}`}
                    value={m.label}
                    onChange={(e) => upShip(i, { label: e.target.value, ...(initial.shippingMethods.some((x) => x.id === m.id) ? {} : { id: idFrom(e.target.value) }) })}
                  />
                </Field>
                <Field label="Cost" htmlFor={`ship-cost-${i}`}>
                  <AffixInput id={`ship-cost-${i}`} prefix="$" inputMode="decimal" value={String(m.cost)} onChange={(e) => upShip(i, { cost: e.target.value as unknown as number })} />
                </Field>
                <Field label="Minimum order" htmlFor={`ship-min-${i}`}>
                  <AffixInput id={`ship-min-${i}`} prefix="$" inputMode="decimal" value={String(m.minSubtotal)} onChange={(e) => upShip(i, { minSubtotal: e.target.value as unknown as number })} />
                </Field>
                <div className="flex h-10 items-center gap-2">
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" className="size-4" checked={m.enabled} onChange={(e) => upShip(i, { enabled: e.target.checked })} />
                    On
                  </label>
                  <IconButton label={`Remove ${m.label || "method"}`} variant="danger-ghost" onClick={() => up("shippingMethods", s.shippingMethods.filter((_, j) => j !== i))}>
                    <Trash2 />
                  </IconButton>
                </div>
              </li>
            ))}
            {!s.shippingMethods.length ? <li className="p-5 text-sm text-slate-600">No shipping methods. Shoppers cannot check out until you add one.</li> : null}
          </ul>
        </Section>

        <Section
          title="Payment methods"
          description="Offered at checkout. Card payments are not processed online yet; these are offline methods."
          actions={
            <Button
              size="sm"
              icon={<Plus />}
              onClick={() => up("paymentMethods", [...s.paymentMethods, { id: `payment_${s.paymentMethods.length + 1}`, label: "", description: "", enabled: true }])}
            >
              Add method
            </Button>
          }
          bodyClassName="p-0"
        >
          <ul>
            {s.paymentMethods.map((m, i) => (
              <li key={i} className="grid gap-4 border-b border-line/70 p-5 last:border-b-0 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)_auto] sm:items-end">
                <Field label="Name" error={errors[`paymentMethods.${i}.label`] ?? errors[`paymentMethods.${i}.id`]} htmlFor={`pay-${i}`}>
                  <Input
                    id={`pay-${i}`}
                    value={m.label}
                    onChange={(e) => upPay(i, { label: e.target.value, ...(initial.paymentMethods.some((x) => x.id === m.id) ? {} : { id: idFrom(e.target.value) }) })}
                  />
                </Field>
                <Field label="Instructions shown at checkout" htmlFor={`pay-desc-${i}`}>
                  <Input id={`pay-desc-${i}`} value={m.description} onChange={(e) => upPay(i, { description: e.target.value })} />
                </Field>
                <div className="flex h-10 items-center gap-2">
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    <input type="checkbox" className="size-4" checked={m.enabled} onChange={(e) => upPay(i, { enabled: e.target.checked })} />
                    On
                  </label>
                  <IconButton label={`Remove ${m.label || "method"}`} variant="danger-ghost" onClick={() => up("paymentMethods", s.paymentMethods.filter((_, j) => j !== i))}>
                    <Trash2 />
                  </IconButton>
                </div>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </form>
  );
}
