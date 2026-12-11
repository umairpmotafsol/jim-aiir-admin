/*
 * Browser client for jim-aiir-backend. The session lives in the API's HttpOnly
 * cookies (aiir_access, aiir_refresh), so every request sends credentials. When
 * the 15-minute access token expires, the first 401 triggers one refresh and the
 * request is retried; parallel requests share that refresh.
 */

// Defaults to this app's own /api/v1, which next.config.ts proxies to the API (API_URL), so the
// session cookies are first-party. A full URL here makes the browser call the API directly,
// which only works when both are on the same site (e.g. localhost in development).
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "/api/v1").replace(/\/$/, "");
export const STOREFRONT_URL = (process.env.NEXT_PUBLIC_STOREFRONT_URL ?? "http://localhost:3000").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  /** Field errors keyed by dot path, e.g. { "billing.city": "Town / city is required." }. */
  fields: Record<string, string>;

  constructor(status: number, message: string, fields: Record<string, string> = {}) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

type Query = Record<string, string | number | boolean | null | undefined>;

export function withQuery(path: string, query?: Query) {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v === undefined || v === null || v === "") continue;
    params.set(k, String(v));
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

let refreshing: Promise<boolean> | null = null;

function refreshSession() {
  refreshing ??= fetch(`${API_URL}/auth/refresh`, { method: "POST", credentials: "include" })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => {
      setTimeout(() => (refreshing = null), 0);
    });
  return refreshing;
}

/** Called when the session cannot be refreshed; the auth gate sends the user to /login. */
let onUnauthorized: (() => void) | null = null;
export function setUnauthorizedHandler(fn: (() => void) | null) {
  onUnauthorized = fn;
}

async function toError(res: Response): Promise<ApiError> {
  let message = res.status === 429 ? "Too many requests. Please wait a moment and try again." : `Request failed (${res.status}).`;
  let fields: Record<string, string> = {};
  try {
    const body = await res.json();
    if (typeof body?.message === "string") message = body.message;
    else if (Array.isArray(body?.message)) message = body.message.join(" ");
    if (body?.errors && typeof body.errors === "object") fields = body.errors;
  } catch {
    // Not JSON: keep the generic message.
  }
  if (res.status >= 500) message = "The server had a problem. Please try again.";
  return new ApiError(res.status, message, fields);
}

type Options = Omit<RequestInit, "body"> & { body?: unknown; query?: Query; retry?: boolean };

export async function api<T = unknown>(path: string, { body, query, retry = true, headers, ...init }: Options = {}): Promise<T> {
  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`${API_URL}${withQuery(path, query)}`, {
      ...init,
      credentials: "include",
      headers: {
        Accept: "application/json",
        ...(body !== undefined && !isForm ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Cannot reach the AIIR API. Check that the backend is running.");
  }

  if (res.status === 401 && retry && !path.startsWith("/auth/login") && !path.startsWith("/auth/refresh")) {
    if (await refreshSession()) return api<T>(path, { body, query, retry: false, headers, ...init });
    onUnauthorized?.();
  }
  if (!res.ok) throw await toError(res);
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const get = <T>(path: string, query?: Query) => api<T>(path, { query });
export const post = <T>(path: string, body?: unknown) => api<T>(path, { method: "POST", body });
export const patch = <T>(path: string, body?: unknown) => api<T>(path, { method: "PATCH", body });
export const del = (path: string) => api<void>(path, { method: "DELETE" });

/** Absolute URL for an image stored as a storefront path (/images/...) or an API upload. */
export function imageUrl(src: string | null | undefined) {
  if (!src) return null;
  if (/^https?:\/\//.test(src)) return src;
  if (src.startsWith("/uploads/")) return `${API_URL.replace(/\/api\/v1$/, "")}${src}`;
  return `${STOREFRONT_URL}${src.startsWith("/") ? "" : "/"}${src}`;
}

export function storefrontUrl(path: string) {
  return `${STOREFRONT_URL}${path}`;
}
