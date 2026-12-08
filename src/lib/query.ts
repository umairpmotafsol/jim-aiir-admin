"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { QueryClient, useMutation, useQuery, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { ApiError, get } from "./api";
import { errorMessage, toast } from "./toast";

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 20_000,
        refetchOnWindowFocus: true,
        retry: (count, e) => !(e instanceof ApiError && e.status >= 400 && e.status < 500) && count < 2,
      },
      mutations: { retry: false },
    },
  });
}

type Query = Record<string, string | number | boolean | null | undefined>;

/**
 * Cache keys are the API path split into segments plus the query, so invalidating
 * ["admin", "products"] refreshes every product list and every product.
 */
export function keyFor(path: string, query?: Query): QueryKey {
  const parts = path.split("/").filter(Boolean);
  return query ? [...parts, query] : parts;
}

export function useApi<T>(path: string | null, query?: Query, opts: { refetchInterval?: number } = {}) {
  return useQuery({
    queryKey: path ? keyFor(path, query ?? {}) : ["disabled"],
    queryFn: () => get<T>(path!, query),
    enabled: !!path,
    placeholderData: (prev) => prev,
    ...opts,
  });
}

/**
 * A write that refreshes what it touched and reports the outcome. `invalidate` lists
 * path prefixes such as "/admin/products"; the dashboard stats are always refreshed.
 */
export function useAction<TVars = void, TResult = unknown>(
  fn: (vars: TVars) => Promise<TResult>,
  {
    invalidate = [],
    success,
    onSuccess,
    silentError,
  }: {
    invalidate?: string[];
    success?: string | ((r: TResult, vars: TVars) => string);
    onSuccess?: (r: TResult, vars: TVars) => void;
    silentError?: boolean;
  } = {},
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onSuccess: async (r, vars) => {
      await Promise.all(
        [...invalidate, "/admin/stats"].map((p) => qc.invalidateQueries({ queryKey: keyFor(p) })),
      );
      if (success) toast.success(typeof success === "function" ? success(r, vars) : success);
      onSuccess?.(r, vars);
    },
    onError: (e) => {
      if (!silentError) toast.error(errorMessage(e));
    },
  });
}

/** Filters and paging kept in the URL, so lists survive reloads and the back button. */
export function useUrlState<K extends string>(keys: readonly K[]) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const values = Object.fromEntries(keys.map((k) => [k, params.get(k) ?? ""])) as Record<K, string>;
  const set = useCallback(
    (patch: Partial<Record<K | "page", string | number | null>>) => {
      const next = new URLSearchParams(params.toString());
      for (const [k, v] of Object.entries(patch)) {
        if (v === null || v === undefined || v === "") next.delete(k);
        else next.set(k, String(v));
      }
      // Any filter change goes back to the first page.
      if (!("page" in patch)) next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router],
  );
  const page = Math.max(1, Number(params.get("page")) || 1);
  return { values, set, page };
}
