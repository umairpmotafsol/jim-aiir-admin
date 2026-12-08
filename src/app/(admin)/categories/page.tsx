"use client";

import { useState } from "react";
import { FolderTree, Pencil, Plus, Trash2 } from "lucide-react";
import { ApiError, del, patch, post } from "@/lib/api";
import { useAction, useApi } from "@/lib/query";
import { slugify } from "@/lib/format";
import type { Category } from "@/lib/types";
import { Button, IconButton } from "@/components/ui/button";
import { confirmAction, Dialog } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { SingleImage, Thumb } from "@/components/ui/image-upload";
import { EmptyState, ErrorState, PageHeader } from "@/components/ui/page";
import { EmptyRow, Panel, SkeletonRows, Table, Td, Th, THead, Tr } from "@/components/ui/table";
import { flattenCategories } from "@/components/catalogue/category-picker";

type Editing = { mode: "new" } | { mode: "edit"; category: Category };

export default function CategoriesPage() {
  const tree = useApi<Category[]>("/admin/categories");
  const [editing, setEditing] = useState<Editing | null>(null);
  const flat = tree.data ? flattenCategories(tree.data) : [];

  const remove = useAction((slug: string) => del(`/admin/categories/${slug}`), {
    invalidate: ["/admin/categories", "/admin/products"],
    success: "Category deleted.",
  });
  const confirmDelete = async (c: Category) => {
    const ok = await confirmAction({
      title: `Delete ${c.name}?`,
      body: `${c.children.length ? "Its subcategories move up one level. " : ""}Products lose this category; any left with none go to Uncategorized.`,
      confirmLabel: "Delete category",
      tone: "danger",
    });
    if (ok) remove.mutate(c.slug);
  };

  return (
    <>
      <PageHeader
        title="Categories"
        description="The shop's category tree. Counts are live products, including those in subcategories."
        actions={
          <Button variant="primary" icon={<Plus />} onClick={() => setEditing({ mode: "new" })}>
            Add category
          </Button>
        }
      />
      <Panel>
        {tree.error ? (
          <ErrorState error={tree.error} onRetry={() => tree.refetch()} />
        ) : (
          <Table>
            <THead>
              <Th>Category</Th>
              <Th>Slug</Th>
              <Th className="text-right">Live products</Th>
              <Th>
                <span className="sr-only">Actions</span>
              </Th>
            </THead>
            <tbody>
              {tree.isPending ? (
                <SkeletonRows cols={4} rows={8} />
              ) : flat.length ? (
                flat.map((c) => (
                  <Tr key={c.slug}>
                    <Td>
                      <div className="flex items-center gap-3" style={{ paddingLeft: `${c.depth * 1.75}rem` }}>
                        {c.depth ? <span className="h-px w-3 bg-slate-300" aria-hidden /> : null}
                        <Thumb src={c.image} className="size-9" />
                        <div className="min-w-0">
                          <p className="font-semibold text-ink">{c.name}</p>
                          {c.description ? <p className="max-w-md truncate text-xs text-slate-500">{c.description}</p> : null}
                        </div>
                      </div>
                    </Td>
                    <Td className="text-slate-600">{c.slug}</Td>
                    <Td className="text-right font-semibold text-ink">{c.count}</Td>
                    <Td>
                      <div className="flex justify-end gap-1">
                        <IconButton label={`Edit ${c.name}`} onClick={() => setEditing({ mode: "edit", category: c })}>
                          <Pencil />
                        </IconButton>
                        {c.slug !== "uncategorized" ? (
                          <IconButton label={`Delete ${c.name}`} variant="danger-ghost" onClick={() => confirmDelete(c)}>
                            <Trash2 />
                          </IconButton>
                        ) : null}
                      </div>
                    </Td>
                  </Tr>
                ))
              ) : (
                <EmptyRow cols={4}>
                  <EmptyState icon={<FolderTree className="size-5" aria-hidden />} title="No categories yet" />
                </EmptyRow>
              )}
            </tbody>
          </Table>
        )}
      </Panel>
      {editing ? <CategoryDialog editing={editing} all={flat} onClose={() => setEditing(null)} /> : null}
    </>
  );
}

function CategoryDialog({ editing, all, onClose }: { editing: Editing; all: (Category & { depth: number })[]; onClose: () => void }) {
  const c = editing.mode === "edit" ? editing.category : null;
  const [name, setName] = useState(c?.name ?? "");
  const [slug, setSlug] = useState(c?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(false);
  const [parent, setParent] = useState(c?.parent ?? "");
  const [description, setDescription] = useState(c?.description ?? "");
  const [image, setImage] = useState<string | null>(c?.image ?? null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // A category cannot move under itself or one of its own subcategories.
  const blocked = new Set<string>();
  if (c) {
    const walk = (n: Category) => {
      blocked.add(n.slug);
      n.children.forEach(walk);
    };
    walk(c);
  }

  const save = useAction(
    () =>
      c
        ? patch(`/admin/categories/${c.slug}`, { name: name.trim(), parent: parent || null, description, image: image ?? "" })
        : post("/admin/categories", { name: name.trim(), slug: slug || undefined, parent: parent || undefined, description, image: image ?? undefined }),
    {
      invalidate: ["/admin/categories"],
      success: c ? "Category saved." : "Category added.",
      silentError: true,
      onSuccess: onClose,
    },
  );

  return (
    <Dialog
      open
      onClose={onClose}
      title={c ? `Edit ${c.name}` : "Add category"}
      onSubmit={() => {
        if (!name.trim()) return setErrors({ name: "Name is required." });
        save.mutate(undefined, { onError: (e) => setErrors(e instanceof ApiError ? { ...e.fields, _form: e.message } : { _form: "Could not save." }) });
      }}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" loading={save.isPending}>
            {c ? "Save" : "Add category"}
          </Button>
        </>
      }
    >
      {errors._form && !Object.keys(errors).some((k) => k !== "_form") ? <p className="text-sm text-red-700">{errors._form}</p> : null}
      <Field label="Name" error={errors.name} htmlFor="cat-name">
        <Input
          id="cat-name"
          autoFocus
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!c && !slugTouched) setSlug(slugify(e.target.value));
          }}
          aria-invalid={!!errors.name}
        />
      </Field>
      <Field
        label="Slug"
        error={errors.slug}
        hint={c ? "Slugs are permanent: they are in links and on products." : "Used in the category's web address."}
        htmlFor="cat-slug"
      >
        <Input
          id="cat-slug"
          value={slug}
          disabled={!!c}
          onChange={(e) => {
            setSlugTouched(true);
            setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
          }}
          aria-invalid={!!errors.slug}
        />
      </Field>
      <Field label="Parent" error={errors.parent} htmlFor="cat-parent">
        <Select id="cat-parent" value={parent} onChange={(e) => setParent(e.target.value)}>
          <option value="">None (top level)</option>
          {all
            .filter((x) => !blocked.has(x.slug))
            .map((x) => (
              <option key={x.slug} value={x.slug}>
                {"  ".repeat(x.depth)}
                {x.name}
              </option>
            ))}
        </Select>
      </Field>
      <Field label="Description" optional htmlFor="cat-desc">
        <Textarea id="cat-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </Field>
      <Field label="Image" optional>
        <SingleImage value={image} onChange={setImage} label="category image" />
      </Field>
    </Dialog>
  );
}
