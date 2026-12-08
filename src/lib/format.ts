const LOCALE = "en-IE";

const moneyCache = new Map<string, Intl.NumberFormat>();

/** "narrowSymbol" prints $70 rather than US$70, as the storefront does. */
export function formatMoney(value: number, currency = "USD") {
  let f = moneyCache.get(currency);
  if (!f) {
    f = new Intl.NumberFormat(LOCALE, {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    moneyCache.set(currency, f);
  }
  return f.format(value);
}

/** Whole-unit money for headline figures: $4,860. */
export function formatMoneyShort(value: number, currency = "USD") {
  return new Intl.NumberFormat(LOCALE, {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    maximumFractionDigits: value >= 1000 ? 0 : 2,
  }).format(value);
}

const num = new Intl.NumberFormat(LOCALE);
export const formatNumber = (n: number) => num.format(n);

const day = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", year: "numeric" });
const dayTime = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const time = new Intl.DateTimeFormat(LOCALE, { hour: "2-digit", minute: "2-digit" });
const longDay = new Intl.DateTimeFormat(LOCALE, { weekday: "long", day: "numeric", month: "long" });

export const formatDate = (iso: string | Date) => day.format(new Date(iso));
export const formatDateTime = (iso: string | Date) => dayTime.format(new Date(iso));
export const formatTime = (iso: string | Date) => time.format(new Date(iso));
export const formatLongDay = (iso: string | Date) => longDay.format(new Date(iso));

/** "3 min ago", "yesterday", "12 Mar 2026". */
export function formatRelative(iso: string | Date) {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const min = Math.round(diff / 60_000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.round(h / 24);
  if (days === 1) return "yesterday";
  if (days < 7) return `${days} days ago`;
  return formatDate(d);
}

/** Calendar-day key in local time, for grouping. */
export function dayKey(iso: string | Date) {
  const d = new Date(iso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** "Today", "Yesterday", or "Mon 30 Nov". */
export function dayLabel(iso: string | Date) {
  const key = dayKey(iso);
  const now = new Date();
  const short = new Intl.DateTimeFormat(LOCALE, { day: "numeric", month: "short" }).format(new Date(iso));
  if (key === dayKey(now)) return `Today · ${short}`;
  const y = new Date(now);
  y.setDate(now.getDate() - 1);
  if (key === dayKey(y)) return `Yesterday · ${short}`;
  return new Intl.DateTimeFormat(LOCALE, { weekday: "short", day: "numeric", month: "short" }).format(new Date(iso));
}

export function cn(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(" ");
}

export function plural(n: number, one: string, many = `${one}s`) {
  return `${formatNumber(n)} ${n === 1 ? one : many}`;
}

export function initials(name: string) {
  return (
    name
      .split(/[\s@._-]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0]?.toUpperCase())
      .join("") || "?"
  );
}

/** Paragraph array ⇄ plain text with blank lines between paragraphs (how the API stores copy). */
export const paragraphsToText = (p: string[] | undefined) => (p ?? []).join("\n\n");

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function fullName(a: { firstName?: string; lastName?: string } | null | undefined) {
  return `${a?.firstName ?? ""} ${a?.lastName ?? ""}`.trim();
}

export const COUNTRIES: Record<string, string> = {
  IE: "Ireland",
  GB: "United Kingdom",
  US: "United States",
  DE: "Germany",
  FR: "France",
  ES: "Spain",
  IT: "Italy",
  NL: "Netherlands",
  PK: "Pakistan",
  IN: "India",
  CA: "Canada",
  AU: "Australia",
};
