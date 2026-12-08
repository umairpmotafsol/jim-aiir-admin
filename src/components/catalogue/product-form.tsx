"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { CircleAlert, ExternalLink, Trash2 } from "lucide-react";
import { ApiError, del, patch, post, storefrontUrl } from "@/lib/api";
import { useAction, useApi } from "@/lib/query";
import { useProductDecision } from "@/lib/decisions";
import { useStoreNames } from "@/lib/stores";
import { formatDateTime, paragraphsToText } from "@/lib/format";
import { statusInfo } from "@/lib/status";
import { PRODUCT_STATUSES, type Category, type Paged, type Product, type ProductImage, type ProductStatus, type Store } from "@/lib/types";
import { StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { confirmAction } from "@/components/ui/dialog";
import { AffixInput, Field, Input, Select, Switch, Textarea } from "@/components/ui/field";
import { Gallery } from "@/components/ui/image-upload";
import { PageHeader, Section } from "@/components/ui/page";
import { CategoryPicker } from "./category-picker";

type Form = {
  name: string;
  regularPrice: string;
  salePrice: string;
  stock: string;
  categories: string[];
  description: string;
  shortDescription: string;
  images: ProductImage[];
  tags: string;
  soldIndividually: boolean;
  vendor: string;
  type: string;
  purchasable: boolean;
  inStock: boolean;
  status: ProductStatus;
};

function toForm(p?: Product): Form {
  return {
    name: p?.name ?? "",
    regularPrice: p ? String(p.regularPrice) : "",
    salePrice: p?.salePrice != null ? String(p.salePrice) : "",
    stock: p?.stock != null ? String(p.stock) : "",
    categories: p?.categories ?? [],
    description: paragraphsToText(p?.description),
    shortDescription: paragraphsToText(p?.shortDescription),
    images: p?.images ?? [],
    tags: (p?.tags ?? []).join(", "),
    soldIndividually: p?.soldIndividually ?? false,
    vendor: p?.vendor ?? "",
    type: p?.type ?? "simple",
    purchasable: p?.purchasable ?? true,
    inStock: p?.inStock ?? true,
    status: p?.status ?? "draft",
  };
}

function toPayload(f: Form) {
  return {
    name: f.name.trim(),
    regularPrice: Number(f.regularPrice),
    salePrice: f.salePrice.trim() === "" ? null : Number(f.salePrice),
    stock: f.stock.trim() === "" ? null : Number(f.stock),
    categories: f.categories,
    description: f.description.trim(),
    shortDescription: f.shortDescription.trim(),
    images: f.images.map(({ src, thumb, alt }) => ({ src, thumb: thumb || src, alt: alt ?? "" })),
    tags: f.tags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean),
    soldIndividually: f.soldIndividually,
    vendor: f.vendor || null,
    type: f.type,
    purchasable: f.purchasable,
    inStock: f.inStock,
    status: f.status,
  };
}

/** Client-side checks that mirror the API's, so mistakes show before the round trip. */
function validate(f: Form) {
  const e: Record<string, string> = {};
  if (f.name.trim().length < 2) e.name = "Product name is required.";
  const price = Number(f.regularPrice);
  if (!f.regularPrice || !(price > 0)) e.regularPrice = "Price must be greater than 0.";
  if (f.salePrice.trim() && !(Number(f.salePrice) > 0)) e.salePrice = "Sale price must be greater than 0.";
  else if (f.salePrice.trim() && Number(f.salePrice) >= price) e.salePrice = "Sale price must be lower than the regular price.";
  if (f.stock.trim() && !(Number.isInteger(Number(f.stock)) && Number(f.stock) >= 0)) e.stock = "Stock must be a whole number, 0 or more.";
  if (!f.categories.length) e.categories = "Pick at least one category.";
  if (f.description.trim().length < 10) e.description = "Add a description of at least 10 characters.";
  return e;
}

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const [form, setForm] = useState<Form>(() => toForm(product));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const categories = useApi<Category[]>("/admin/categories");
  const stores = useApi<Paged<Store>>("/admin/vendors", { perPage: 100 });
  const decide = useProductDecision();
  const storeName = useStoreNames();
  const up = <K extends keyof Form>(k: K, v: Form[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    if (errors[k])
      setErrors((e) => {
        const next = { ...e };
        delete next[k];
        return next;
      });
  };

  const save = useAction(
    (f: Form) => (product ? patch<Product>(`/admin/products/${product.id}`, toPayload(f)) : post<Product>("/admin/products", toPayload(f))),
    {
      invalidate: ["/admin/products", "/admin/categories"],
      success: product ? "Product saved." : "Product created.",
      silentError: true,
      onSuccess: (p) => {
        if (!product) router.replace(`/products/${(p as Product).id}`);
      },
    },
  );
  const remove = useAction(() => del(`/admin/products/${product!.id}`), {
    invalidate: ["/admin/products"],
    success: "Product deleted.",
    onSuccess: () => router.replace("/products"),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) {
      document.querySelector<HTMLElement>(`[name="${Object.keys(found)[0]}"]`)?.focus();
      return;
    }
    save.mutate(form, {
      onError: (err) => {
        if (err instanceof ApiError) setErrors({ ...err.fields, _form: err.message });
      },
    });
  };

  const confirmDelete = async () => {
    const ok = await confirmAction({
      title: `Delete ${product?.name}?`,
      body: "It disappears from the storefront and from these lists. Past orders keep their copy of the product.",
      confirmLabel: "Delete product",
      tone: "danger",
    });
    if (ok) remove.mutate();
  };

  const tracked = form.stock.trim() !== "";

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader
        back={{ href: "/products", label: "Products" }}
        title={product ? product.name : "New product"}
        meta={product ? <StatusBadge status={product.status} /> : null}
        description={product ? `#${product.id} · last saved ${formatDateTime(product.updatedAt)}` : "Add a product sold by AIIR or on behalf of a store."}
        actions={
          <>
            {product?.status === "published" ? (
              <ButtonLink href={storefrontUrl(`/product/${product.slug}`)} target="_blank" rel="noreferrer" icon={<ExternalLink />}>
                View on store
              </ButtonLink>
            ) : null}
            <Button type="submit" variant="primary" loading={save.isPending}>
              {product ? "Save changes" : "Create product"}
            </Button>
          </>
        }
      />

      {product?.status === "pending" ? (
        <div className="mb-6 flex flex-wrap items-center gap-4 rounded-xl border border-accent-300 bg-accent-50 px-5 py-4">
          <div className="flex-1 text-sm">
            <p className="font-semibold text-ink">Submitted by {storeName(product.vendor)} for approval</p>
            <p className="text-slate-700">Publishing puts it live and emails the store. Rejecting sends them your reason.</p>
          </div>
          <Button variant="ghost" onClick={() => decide.reject(product)} disabled={decide.busy(product.id)}>
            Reject
          </Button>
          <Button variant="primary" onClick={() => decide.publish(product)} loading={decide.busy(product.id)}>
            Publish
          </Button>
        </div>
      ) : product?.status === "rejected" && product.statusReason ? (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm">
          <p className="font-semibold text-red-800">Rejected</p>
          <p className="text-red-800">{product.statusReason}</p>
        </div>
      ) : null}

      {errors._form ? (
        <p role="alert" className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
          {errors._form}
        </p>
      ) : null}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-6">
          <Section title="Details">
            <div className="grid gap-5">
              <Field label="Name" error={errors.name} htmlFor="name">
                <Input id="name" name="name" value={form.name} onChange={(e) => up("name", e.target.value)} aria-invalid={!!errors.name} />
              </Field>
              <Field label="Short description" optional hint="Shown beside the price on the product page." error={errors.shortDescription} htmlFor="shortDescription">
                <Textarea id="shortDescription" name="shortDescription" rows={3} value={form.shortDescription} onChange={(e) => up("shortDescription", e.target.value)} />
              </Field>
              <Field label="Description" hint="Plain text. Leave a blank line between paragraphs." error={errors.description} htmlFor="description">
                <Textarea
                  id="description"
                  name="description"
                  rows={10}
                  value={form.description}
                  onChange={(e) => up("description", e.target.value)}
                  aria-invalid={!!errors.description}
                />
              </Field>
            </div>
          </Section>

          <Section title="Images" description="The first image is the main one on cards and the product page.">
            <Gallery value={form.images} onChange={(v) => up("images", v)} />
            {errors.images ? <p className="mt-2 text-[13px] text-red-700">{errors.images}</p> : null}
          </Section>

          <Section title="Pricing & stock">
            <div className="grid gap-5 sm:grid-cols-3">
              <Field label="Regular price" error={errors.regularPrice} htmlFor="regularPrice">
                <AffixInput id="regularPrice" name="regularPrice" prefix="$" inputMode="decimal" value={form.regularPrice} onChange={(e) => up("regularPrice", e.target.value)} aria-invalid={!!errors.regularPrice} />
              </Field>
              <Field label="Sale price" optional error={errors.salePrice} htmlFor="salePrice">
                <AffixInput id="salePrice" name="salePrice" prefix="$" inputMode="decimal" value={form.salePrice} onChange={(e) => up("salePrice", e.target.value)} aria-invalid={!!errors.salePrice} />
              </Field>
              <Field label="Stock" optional hint="Empty means not tracked." error={errors.stock} htmlFor="stock">
                <Input id="stock" name="stock" inputMode="numeric" className="num" value={form.stock} onChange={(e) => up("stock", e.target.value)} aria-invalid={!!errors.stock} />
              </Field>
            </div>
            <div className="mt-5 grid gap-4 border-t border-line pt-5">
              {!tracked ? (
                <Switch checked={form.inStock} onChange={(v) => up("inStock", v)} label="In stock" description="Stock is not tracked, so set availability by hand." />
              ) : null}
              <Switch checked={form.soldIndividually} onChange={(v) => up("soldIndividually", v)} label="Sold individually" description="Limit each order to one of this product." />
              <Switch checked={form.purchasable} onChange={(v) => up("purchasable", v)} label="Can be bought" description="Turn off to list the product without an Add to cart button." />
            </div>
          </Section>
        </div>

        <div className="grid gap-6">
          <Section title="Publishing">
            <div className="grid gap-4">
              <Field label="Status" htmlFor="status" hint="Published products are live on the storefront.">
                <Select id="status" value={form.status} onChange={(e) => up("status", e.target.value as ProductStatus)}>
                  {PRODUCT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {statusInfo(s).label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Sold by" htmlFor="vendor" error={errors.vendor}>
                <Select id="vendor" value={form.vendor} onChange={(e) => up("vendor", e.target.value)}>
                  <option value="">AIIR (own product)</option>
                  {stores.data?.items.map((s) => (
                    <option key={s.slug} value={s.slug}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Type" htmlFor="type">
                <Select id="type" value={form.type} onChange={(e) => up("type", e.target.value)}>
                  <option value="simple">Simple product</option>
                  <option value="grouped">Grouped product</option>
                </Select>
              </Field>
            </div>
          </Section>

          <Section title="Categories">
            {categories.data ? (
              <CategoryPicker tree={categories.data} value={form.categories} onChange={(v) => up("categories", v)} invalid={!!errors.categories} />
            ) : (
              <div className="h-40 animate-pulse rounded-lg bg-slate-100" />
            )}
            <input type="hidden" name="categories" />
            {errors.categories ? <p className="mt-2 text-[13px] text-red-700">{errors.categories}</p> : null}
          </Section>

          <Section title="Tags">
            <Field label="Tags" hint="Separate with commas." htmlFor="tags">
              <Input id="tags" name="tags" value={form.tags} onChange={(e) => up("tags", e.target.value)} placeholder="nlp, chatbot" />
            </Field>
          </Section>

          {product ? (
            <Section title="Delete product">
              <p className="mb-3 text-sm text-slate-600">Removes it from the storefront and the admin. Orders keep their copy.</p>
              <Button variant="danger-ghost" onClick={confirmDelete} loading={remove.isPending} icon={<Trash2 />}>
                Delete product
              </Button>
            </Section>
          ) : null}
        </div>
      </div>
    </form>
  );
}
