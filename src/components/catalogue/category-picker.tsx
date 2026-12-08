"use client";

import { cn } from "@/lib/format";
import type { Category } from "@/lib/types";

/** Flatten the category tree with depth, for pickers and parent selects. */
export function flattenCategories(nodes: Category[], depth = 0): (Category & { depth: number })[] {
  return nodes.flatMap((c) => [{ ...c, depth }, ...flattenCategories(c.children ?? [], depth + 1)]);
}

export function CategoryPicker({
  tree,
  value,
  onChange,
  invalid,
}: {
  tree: Category[];
  value: string[];
  onChange: (v: string[]) => void;
  invalid?: boolean;
}) {
  const flat = flattenCategories(tree);
  const toggle = (slug: string) => onChange(value.includes(slug) ? value.filter((s) => s !== slug) : [...value, slug]);
  return (
    <div
      role="group"
      aria-label="Categories"
      className={cn("max-h-64 overflow-y-auto rounded-lg border bg-card p-1.5", invalid ? "border-red-500" : "border-line")}
    >
      {flat.map((c) => (
        <label
          key={c.slug}
          className="flex cursor-pointer items-center gap-2.5 rounded-md py-1.5 pr-2 text-sm text-slate-800 hover:bg-slate-50"
          style={{ paddingLeft: `${0.5 + c.depth * 1.25}rem` }}
        >
          <input type="checkbox" className="size-4" checked={value.includes(c.slug)} onChange={() => toggle(c.slug)} />
          <span className="flex-1">{c.name}</span>
          <span className="text-xs text-slate-400 num">{c.count}</span>
        </label>
      ))}
    </div>
  );
}
