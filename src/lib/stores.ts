"use client";

import { useApi } from "./query";
import type { Category, Paged, Store } from "./types";

/** Store names by slug, for lists that only carry the vendor slug. null = AIIR's own. */
export function useStoreNames() {
  const stores = useApi<Paged<Store>>("/admin/vendors", { perPage: 100 });
  const bySlug = new Map((stores.data?.items ?? []).map((s) => [s.slug, s.name]));
  return (slug: string | null | undefined) => (slug ? (bySlug.get(slug) ?? slug) : "AIIR (own)");
}

/** Category names by slug, for lists that only carry category slugs. */
export function useCategoryNames() {
  const tree = useApi<Category[]>("/admin/categories");
  const bySlug = new Map<string, string>();
  const walk = (nodes: Category[]) => nodes.forEach((c) => (bySlug.set(c.slug, c.name), walk(c.children ?? [])));
  walk(tree.data ?? []);
  return (slugs: string[]) => slugs.map((s) => bySlug.get(s) ?? s).join(", ");
}
