"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ExternalLink } from "lucide-react";
import { ApiError, patch, storefrontUrl } from "@/lib/api";
import { useAction, useApi } from "@/lib/query";
import { useStoreDecision } from "@/lib/decisions";
import { COUNTRIES, formatDate, formatNumber, plural } from "@/lib/format";
import type { Paged, Product, Store } from "@/lib/types";
import { Stars, StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Select, Switch, Textarea } from "@/components/ui/field";
import { SingleImage } from "@/components/ui/image-upload";
import { Detail, ErrorState, PageHeader, Section, Skeleton } from "@/components/ui/page";

export default function StorePage() {
  const { slug } = useParams<{ slug: string }>();
  const store = useApi<Store>(`/admin/vendors/${slug}`);
  if (store.error) return <ErrorState error={store.error} onRetry={() => store.refetch()} />;
  if (!store.data) {
    return (
      <div className="grid gap-6">
        <Skeleton className="h-16 w-80" />
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <Skeleton className="h-[520px]" />
          <Skeleton className="h-72" />
        </div>
      </div>
    );
  }
  return <StoreEditor key={store.data.updatedAt} store={store.data} />;
}

type Form = {
  storeName: string;
  storeEmail: string;
  storePhone: string;
  storeAbout: string;
  address1: string;
  address2: string;
  city: string;
  county: string;
  postcode: string;
  country: string;
  shipping: string;
  refund: string;
  cancellation: string;
  showEmail: boolean;
  showPhone: boolean;
  showAddress: boolean;
  logo: string | null;
  banner: string | null;
};

function StoreEditor({ store: s }: { store: Store }) {
  const decide = useStoreDecision();
  const products = useApi<Paged<Product>>("/admin/products", { vendor: s.slug, perPage: 1 });
  const pending = useApi<Paged<Product>>("/admin/products", { vendor: s.slug, status: "pending", perPage: 1 });
  const orders = useApi<Paged<unknown>>("/admin/orders", { vendor: s.slug, perPage: 1 });
  const [f, setF] = useState<Form>({
    storeName: s.name,
    storeEmail: s.email,
    storePhone: s.phone,
    storeAbout: s.about,
    address1: s.address?.address1 ?? "",
    address2: s.address?.address2 ?? "",
    city: s.address?.city ?? "",
    county: s.address?.county ?? "",
    postcode: s.address?.postcode ?? "",
    country: s.address?.country || "IE",
    shipping: s.policies?.shipping ?? "",
    refund: s.policies?.refund ?? "",
    cancellation: s.policies?.cancellation ?? "",
    showEmail: !!s.privacy?.showEmail,
    showPhone: !!s.privacy?.showPhone,
    showAddress: !!s.privacy?.showAddress,
    logo: s.logo,
    banner: s.banner,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const up = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));

  const save = useAction(
    () =>
      patch(`/admin/vendors/${s.slug}`, {
        storeName: f.storeName.trim(),
        storeEmail: f.storeEmail.trim(),
        storePhone: f.storePhone.trim() || undefined,
        storeAbout: f.storeAbout,
        address: f.address1.trim()
          ? { address1: f.address1, address2: f.address2, city: f.city, county: f.county, postcode: f.postcode, country: f.country }
          : undefined,
        policies: { shipping: f.shipping, refund: f.refund, cancellation: f.cancellation },
        privacy: { showEmail: f.showEmail, showPhone: f.showPhone, showAddress: f.showAddress },
        logo: f.logo ?? undefined,
        banner: f.banner ?? undefined,
      }),
    { invalidate: ["/admin/vendors"], success: "Store saved.", silentError: true },
  );

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});
    save.mutate(undefined, { onError: (err) => setErrors(err instanceof ApiError ? { ...err.fields, _form: err.message } : {}) });
  };

  const err = (k: string) => errors[k] ?? errors[`address.${k}`];

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader
        back={{ href: "/stores", label: "Stores" }}
        title={s.name}
        meta={<StatusBadge status={s.status} />}
        description={`Applied ${formatDate(s.createdAt)}${s.approvedAt ? ` · approved ${formatDate(s.approvedAt)}` : ""}`}
        actions={
          <>
            {s.status === "active" ? (
              <ButtonLink href={storefrontUrl(`/store/${s.slug}`)} target="_blank" rel="noreferrer" icon={<ExternalLink />}>
                View store
              </ButtonLink>
            ) : null}
            <Button type="submit" variant="primary" loading={save.isPending}>
              Save changes
            </Button>
          </>
        }
      />

      {errors._form ? <p className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{errors._form}</p> : null}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-6">
          <Section title="Store details">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Store name" error={err("storeName")} htmlFor="storeName" className="sm:col-span-2">
                <Input id="storeName" value={f.storeName} onChange={(e) => up("storeName", e.target.value)} />
              </Field>
              <Field label="Store email" error={err("storeEmail")} htmlFor="storeEmail">
                <Input id="storeEmail" type="email" value={f.storeEmail} onChange={(e) => up("storeEmail", e.target.value)} />
              </Field>
              <Field label="Phone" optional error={err("storePhone")} htmlFor="storePhone">
                <Input id="storePhone" type="tel" value={f.storePhone} onChange={(e) => up("storePhone", e.target.value)} />
              </Field>
              <Field label="About the store" optional htmlFor="storeAbout" className="sm:col-span-2">
                <Textarea id="storeAbout" rows={5} value={f.storeAbout} onChange={(e) => up("storeAbout", e.target.value)} />
              </Field>
              <Field label="Logo" optional>
                <SingleImage value={f.logo} onChange={(v) => up("logo", v)} label="logo" />
              </Field>
              <Field label="Banner" optional>
                <SingleImage value={f.banner} onChange={(v) => up("banner", v)} aspect="wide" label="banner" />
              </Field>
            </div>
          </Section>

          <Section title="Address">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Street address" error={err("address1")} htmlFor="address1" className="sm:col-span-2">
                <Input id="address1" value={f.address1} onChange={(e) => up("address1", e.target.value)} />
              </Field>
              <Field label="Apartment, suite, etc." optional htmlFor="address2" className="sm:col-span-2">
                <Input id="address2" value={f.address2} onChange={(e) => up("address2", e.target.value)} />
              </Field>
              <Field label="Town / city" optional error={err("city")} htmlFor="city">
                <Input id="city" value={f.city} onChange={(e) => up("city", e.target.value)} />
              </Field>
              <Field label="County" optional htmlFor="county">
                <Input id="county" value={f.county} onChange={(e) => up("county", e.target.value)} />
              </Field>
              <Field label="Postcode" error={err("postcode")} htmlFor="postcode">
                <Input id="postcode" value={f.postcode} onChange={(e) => up("postcode", e.target.value)} />
              </Field>
              <Field label="Country" error={err("country")} htmlFor="country">
                <Select id="country" value={f.country} onChange={(e) => up("country", e.target.value)}>
                  {Object.entries(COUNTRIES).map(([code, name]) => (
                    <option key={code} value={code}>
                      {name}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
          </Section>

          <Section title="Policies" description="Shown on the store's page on the storefront.">
            <div className="grid gap-5">
              <Field label="Shipping policy" optional htmlFor="p-ship">
                <Textarea id="p-ship" rows={3} value={f.shipping} onChange={(e) => up("shipping", e.target.value)} />
              </Field>
              <Field label="Refund policy" optional htmlFor="p-refund">
                <Textarea id="p-refund" rows={3} value={f.refund} onChange={(e) => up("refund", e.target.value)} />
              </Field>
              <Field label="Cancellation policy" optional htmlFor="p-cancel">
                <Textarea id="p-cancel" rows={3} value={f.cancellation} onChange={(e) => up("cancellation", e.target.value)} />
              </Field>
            </div>
          </Section>
        </div>

        <div className="grid gap-6">
          <Section title="Status">
            {s.statusReason && s.status !== "active" ? (
              <p className="mb-4 rounded-lg bg-surface p-3 text-sm text-slate-700">
                <span className="block text-xs font-semibold text-slate-500">Reason given</span>
                {s.statusReason}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {s.status === "pending" ? (
                <>
                  <Button variant="primary" onClick={() => decide.approve(s)} loading={decide.busy(s.slug)}>
                    Approve store
                  </Button>
                  <Button variant="danger-ghost" onClick={() => decide.reject(s)} disabled={decide.busy(s.slug)}>
                    Reject
                  </Button>
                </>
              ) : s.status === "active" ? (
                <Button variant="danger-ghost" className="border border-red-200" onClick={() => decide.suspend(s)} loading={decide.busy(s.slug)}>
                  Suspend store
                </Button>
              ) : (
                <Button variant="primary" onClick={() => decide.reactivate(s)} loading={decide.busy(s.slug)}>
                  {s.status === "rejected" ? "Approve store" : "Reactivate store"}
                </Button>
              )}
            </div>
            <p className="mt-3 text-[13px] leading-5 text-slate-500">
              {s.status === "active" ? "Suspending hides the store and its products and emails the owner." : "The owner is emailed when the status changes."}
            </p>
          </Section>

          <Section title="On AIIR">
            <dl className="grid gap-4">
              <Detail label="Products">
                <Link href={`/products?vendor=${s.slug}`} className="font-semibold text-link hover:underline">
                  {products.data ? formatNumber(products.data.total) : "…"} listed
                </Link>
                {pending.data?.total ? (
                  <Link href={`/products?vendor=${s.slug}&status=pending`} className="ml-2 text-accent-700 hover:underline">
                    {pending.data.total} awaiting approval
                  </Link>
                ) : null}
              </Detail>
              <Detail label="Orders">
                <Link href={`/orders?vendor=${s.slug}`} className="font-semibold text-link hover:underline">
                  {orders.data ? plural(orders.data.total, "order") : "…"}
                </Link>
              </Detail>
              <Detail label="Rating">
                {s.reviewCount ? (
                  <span className="flex items-center gap-2">
                    <Stars rating={s.rating} /> {s.rating.toFixed(1)} from {s.reviewCount} reviews
                  </span>
                ) : (
                  "No reviews yet"
                )}
              </Detail>
              <Detail label="Owner account">
                {s.owner ? (
                  <Link href={`/users?search=${encodeURIComponent(s.email)}`} className="text-link hover:underline">
                    Find account
                  </Link>
                ) : (
                  "No linked account"
                )}
              </Detail>
              {s.aiir ? <Detail label="AIIR field (from registration)">{s.aiir}</Detail> : null}
            </dl>
          </Section>

          <Section title="Public contact details" description="What shoppers see on the store page. All hidden by default.">
            <div className="grid gap-4">
              <Switch checked={f.showEmail} onChange={(v) => up("showEmail", v)} label="Show email" />
              <Switch checked={f.showPhone} onChange={(v) => up("showPhone", v)} label="Show phone" />
              <Switch checked={f.showAddress} onChange={(v) => up("showAddress", v)} label="Show address" />
            </div>
          </Section>
        </div>
      </div>
    </form>
  );
}
