"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { ExternalLink, Trash2 } from "lucide-react";
import { ApiError, del, patch, post, storefrontUrl } from "@/lib/api";
import { useAction, useApi } from "@/lib/query";
import { formatDateTime, paragraphsToText, slugify } from "@/lib/format";
import type { Post } from "@/lib/types";
import { StatusBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { confirmAction } from "@/components/ui/dialog";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { SingleImage } from "@/components/ui/image-upload";
import { PageHeader, Section } from "@/components/ui/page";

export function PostForm({ post: p }: { post?: Post }) {
  const router = useRouter();
  const categories = useApi<{ name: string; count: number }[]>("/posts/categories");
  const [title, setTitle] = useState(p?.title ?? "");
  const [slug, setSlug] = useState(p?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!p);
  const [excerpt, setExcerpt] = useState(p?.excerpt ?? "");
  const [content, setContent] = useState(paragraphsToText(p?.content));
  const [image, setImage] = useState<string | null>(p?.image ?? null);
  const [category, setCategory] = useState(p?.category ?? "");
  const [author, setAuthor] = useState(p?.author ?? "admin");
  const [status, setStatus] = useState<Post["status"]>(p?.status ?? "draft");
  const [publishedAt, setPublishedAt] = useState(p?.publishedAt ? p.publishedAt.slice(0, 10) : "");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const categoryNames = (categories.data ?? []).map((c) => c.name);

  const body = () => ({
    title: title.trim(),
    ...(slug && slug !== p?.slug ? { slug } : {}),
    excerpt: excerpt.trim(),
    content: content.trim(),
    image,
    category: category.trim() || undefined,
    author: author.trim() || undefined,
    status,
    ...(publishedAt ? { publishedAt: new Date(`${publishedAt}T09:00:00`).toISOString() } : {}),
  });

  const save = useAction(() => (p ? patch<Post>(`/admin/posts/${p.slug}`, body()) : post<Post>("/admin/posts", body())), {
    invalidate: ["/admin/posts"],
    success: status === "published" ? "Post saved and live." : "Draft saved.",
    silentError: true,
    onSuccess: (r) => {
      const saved = r as Post;
      if (!p || saved.slug !== p.slug) router.replace(`/posts/${saved.slug}`);
    },
  });
  const remove = useAction(() => del(`/admin/posts/${p!.slug}`), {
    invalidate: ["/admin/posts"],
    success: "Post deleted.",
    onSuccess: () => router.replace("/posts"),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (title.trim().length < 2) found.title = "Add a title.";
    if (!content.trim()) found.content = "Write the post before saving.";
    setErrors(found);
    if (Object.keys(found).length) return;
    save.mutate(undefined, { onError: (err) => setErrors(err instanceof ApiError ? { ...err.fields, _form: err.message } : {}) });
  };

  return (
    <form onSubmit={submit} noValidate>
      <PageHeader
        back={{ href: "/posts", label: "Blog posts" }}
        title={p ? p.title : "New post"}
        meta={p ? <StatusBadge status={p.status} /> : null}
        description={p ? `Last saved ${formatDateTime(p.updatedAt)}` : undefined}
        actions={
          <>
            {p?.status === "published" ? (
              <ButtonLink href={storefrontUrl(`/blog/${p.slug}`)} target="_blank" rel="noreferrer" icon={<ExternalLink />}>
                View post
              </ButtonLink>
            ) : null}
            <Button type="submit" variant="primary" loading={save.isPending}>
              {status === "published" ? (p?.status === "published" ? "Save changes" : "Publish") : "Save draft"}
            </Button>
          </>
        }
      />
      {errors._form ? <p className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{errors._form}</p> : null}

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Section title="Article">
          <div className="grid gap-5">
            <Field label="Title" error={errors.title} htmlFor="title">
              <Input
                id="title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
                className="font-display text-base font-semibold"
                aria-invalid={!!errors.title}
              />
            </Field>
            <Field label="Excerpt" optional hint="One or two sentences for the blog list and link previews." error={errors.excerpt} htmlFor="excerpt">
              <Textarea id="excerpt" rows={2} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
            </Field>
            <Field label="Content" hint="Plain text. Leave a blank line between paragraphs." error={errors.content} htmlFor="content">
              <Textarea id="content" rows={20} value={content} onChange={(e) => setContent(e.target.value)} className="leading-7" aria-invalid={!!errors.content} />
            </Field>
          </div>
        </Section>

        <div className="grid gap-6">
          <Section title="Publishing">
            <div className="grid gap-4">
              <Field label="Status" htmlFor="status">
                <Select id="status" value={status} onChange={(e) => setStatus(e.target.value as Post["status"])}>
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </Select>
              </Field>
              <Field label="Publish date" optional hint="Leave empty to use the moment it is first published." htmlFor="publishedAt">
                <Input id="publishedAt" type="date" value={publishedAt} onChange={(e) => setPublishedAt(e.target.value)} />
              </Field>
              <Field label="Slug" error={errors.slug} hint={`/blog/${slug || "…"}`} htmlFor="slug">
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                  }}
                />
              </Field>
            </div>
          </Section>
          <Section title="Details">
            <div className="grid gap-4">
              <Field label="Category" optional htmlFor="category" hint="Pick one or type a new one.">
                <Input id="category" list="post-categories" value={category} onChange={(e) => setCategory(e.target.value)} />
                <datalist id="post-categories">
                  {categoryNames.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </Field>
              <Field label="Author" optional htmlFor="author">
                <Input id="author" value={author} onChange={(e) => setAuthor(e.target.value)} />
              </Field>
              <Field label="Cover image" optional>
                <SingleImage value={image} onChange={setImage} aspect="wide" label="cover image" />
              </Field>
            </div>
          </Section>
          {p ? (
            <Section title="Delete post">
              <p className="mb-3 text-sm text-slate-600">Removes the post and its comments from the blog.</p>
              <Button
                variant="danger-ghost"
                icon={<Trash2 />}
                loading={remove.isPending}
                onClick={async () => {
                  const ok = await confirmAction({ title: `Delete “${p.title}”?`, body: "The post and its comments are removed for good.", confirmLabel: "Delete post", tone: "danger" });
                  if (ok) remove.mutate();
                }}
              >
                Delete post
              </Button>
            </Section>
          ) : null}
        </div>
      </div>
    </form>
  );
}


