"use client";

import { useRef, useState } from "react";
import { Image as ImageIcon, ImagePlus, LoaderCircle, Trash2 } from "lucide-react";
import { api, imageUrl } from "@/lib/api";
import { cn } from "@/lib/format";
import type { ProductImage } from "@/lib/types";
import { errorMessage, toast } from "@/lib/toast";
import { Button } from "./button";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";

export async function uploadImage(file: File): Promise<ProductImage> {
  const form = new FormData();
  form.append("file", file);
  return api<ProductImage>("/media/images", { method: "POST", body: form });
}

/** Thumbnail with a fallback when a storefront image path does not resolve. */
export function Thumb({ src, alt = "", className }: { src: string | null | undefined; alt?: string; className?: string }) {
  const url = imageUrl(src);
  const [failed, setFailed] = useState<string | null>(null);
  const show = url && failed !== url;
  return (
    <span className={cn("grid shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-slate-100 text-slate-400", className)}>
      {show ? (
        // eslint-disable-next-line @next/next/no-img-element -- images come from the API and storefront hosts
        <img src={url} alt={alt} loading="lazy" onError={() => setFailed(url)} className="size-full object-cover" />
      ) : (
        <ImageIcon className="size-[40%] max-h-5 max-w-5" aria-hidden />
      )}
    </span>
  );
}

/** One image field (store logo, banner, post cover, category image). */
export function SingleImage({
  value,
  onChange,
  aspect = "square",
  label,
}: {
  value: string | null;
  onChange: (src: string | null) => void;
  aspect?: "square" | "wide";
  label: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const img = await uploadImage(file);
      onChange(img.src);
    } catch (e) {
      toast.error(errorMessage(e));
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  };
  return (
    <div className="flex items-center gap-4">
      <button
        type="button"
        onClick={() => input.current?.click()}
        aria-label={value ? `Replace ${label}` : `Upload ${label}`}
        className={cn(
          "group relative grid shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-500 transition-colors hover:border-brand-500 hover:text-brand-700",
          aspect === "square" ? "size-24" : "h-24 w-44",
        )}
      >
        {value ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={imageUrl(value) ?? ""} alt="" className="size-full object-cover" />
        ) : (
          <ImagePlus className="size-6" aria-hidden />
        )}
        {busy ? (
          <span className="absolute inset-0 grid place-items-center bg-card/70">
            <LoaderCircle className="size-5 animate-spin text-brand-700" />
          </span>
        ) : null}
      </button>
      <div className="grid gap-2">
        <div className="flex gap-2">
          <Button size="sm" onClick={() => input.current?.click()} loading={busy}>
            {value ? "Replace" : "Upload"}
          </Button>
          {value ? (
            <Button size="sm" variant="danger-ghost" onClick={() => onChange(null)} icon={<Trash2 />}>
              Remove
            </Button>
          ) : null}
        </div>
        <p className="text-xs text-slate-500">JPG, PNG, WebP, GIF or AVIF, up to 5 MB.</p>
      </div>
      <input ref={input} type="file" accept={ACCEPT} hidden onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}

/** Product gallery: upload several, set alt text, reorder (first is the main image), remove. */
export function Gallery({ value, onChange }: { value: ProductImage[]; onChange: (v: ProductImage[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(0);
  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    const list = Array.from(files).slice(0, 10 - value.length);
    setBusy(list.length);
    const added: ProductImage[] = [];
    for (const f of list) {
      try {
        added.push(await uploadImage(f));
      } catch (e) {
        toast.error(`${f.name}: ${errorMessage(e)}`);
      }
      setBusy((n) => n - 1);
    }
    onChange([...value, ...added]);
    if (input.current) input.current.value = "";
  };
  const move = (i: number, to: number) => {
    const next = [...value];
    const [x] = next.splice(i, 1);
    next.splice(to, 0, x);
    onChange(next);
  };
  return (
    <div className="grid gap-3">
      {value.length ? (
        <ul className="grid gap-2">
          {value.map((img, i) => (
            <li key={`${img.src}-${i}`} className="flex items-center gap-3 rounded-xl border border-line bg-card p-2">
              <Thumb src={img.thumb || img.src} className="size-14" />
              <div className="grid min-w-0 flex-1 gap-1">
                <input
                  value={img.alt}
                  onChange={(e) => onChange(value.map((x, j) => (j === i ? { ...x, alt: e.target.value } : x)))}
                  placeholder="Describe the image (alt text)"
                  aria-label={`Alt text for image ${i + 1}`}
                  className="h-8 w-full rounded-md border border-transparent bg-transparent px-2 text-sm hover:border-line focus:border-brand-500 focus:outline-none"
                />
                <span className="px-2 text-xs text-slate-500">{i === 0 ? "Main image" : `Image ${i + 1}`}</span>
              </div>
              <div className="flex shrink-0 items-center gap-1">
                {i > 0 ? (
                  <Button size="sm" variant="ghost" onClick={() => move(i, 0)}>
                    Make main
                  </Button>
                ) : null}
                <Button size="sm" variant="danger-ghost" aria-label={`Remove image ${i + 1}`} onClick={() => onChange(value.filter((_, j) => j !== i))}>
                  <Trash2 />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}
      {value.length < 10 ? (
        <button
          type="button"
          onClick={() => input.current?.click()}
          className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-sm font-semibold text-slate-600 transition-colors hover:border-brand-500 hover:text-brand-700"
        >
          {busy ? <LoaderCircle className="size-4 animate-spin" /> : <ImagePlus className="size-4" aria-hidden />}
          {busy ? `Uploading ${busy}…` : value.length ? "Add more images" : "Upload images"}
        </button>
      ) : null}
      <input ref={input} type="file" accept={ACCEPT} multiple hidden onChange={(e) => add(e.target.files)} />
    </div>
  );
}
