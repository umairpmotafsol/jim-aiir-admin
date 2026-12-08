/*
 * One status vocabulary for the whole panel: every status word maps to a label and a
 * tone, so "pending" looks the same on a store, a product and a review.
 */
export type StatusTone = "neutral" | "brand" | "success" | "warning" | "danger" | "info";

const MAP: Record<string, { label: string; tone: StatusTone }> = {
  // products / posts
  published: { label: "Published", tone: "success" },
  draft: { label: "Draft", tone: "neutral" },
  pending: { label: "Pending", tone: "warning" },
  rejected: { label: "Rejected", tone: "danger" },
  // stores / accounts
  active: { label: "Active", tone: "success" },
  suspended: { label: "Suspended", tone: "danger" },
  // orders
  processing: { label: "Processing", tone: "info" },
  completed: { label: "Completed", tone: "success" },
  cancelled: { label: "Cancelled", tone: "danger" },
  // payments
  unpaid: { label: "Unpaid", tone: "warning" },
  paid: { label: "Paid", tone: "success" },
  refunded: { label: "Refunded", tone: "neutral" },
  // moderation
  approved: { label: "Approved", tone: "success" },
  // inquiries
  open: { label: "Open", tone: "warning" },
  answered: { label: "Answered", tone: "success" },
  closed: { label: "Closed", tone: "neutral" },
  // messages
  unread: { label: "Unread", tone: "warning" },
  read: { label: "Read", tone: "neutral" },
  // coupons
  inactive: { label: "Inactive", tone: "neutral" },
  expired: { label: "Expired", tone: "danger" },
  // roles
  admin: { label: "Admin", tone: "brand" },
  vendor: { label: "Vendor", tone: "info" },
  customer: { label: "Customer", tone: "neutral" },
};

export function statusInfo(status: string) {
  return MAP[status] ?? { label: status.charAt(0).toUpperCase() + status.slice(1), tone: "neutral" as const };
}

export const TONE_CLASS: Record<StatusTone, string> = {
  neutral: "bg-slate-100 text-slate-700 ring-slate-200",
  brand: "bg-brand-100 text-brand-800 ring-brand-200 dark:text-brand-300",
  success: "bg-emerald-50 text-emerald-800 ring-emerald-200",
  warning: "bg-amber-50 text-amber-800 ring-amber-200 dark:text-amber-700",
  danger: "bg-red-50 text-red-700 ring-red-200",
  info: "bg-sky-50 text-sky-800 ring-sky-100",
};

export const TONE_DOT: Record<StatusTone, string> = {
  neutral: "bg-slate-400",
  brand: "bg-brand-500",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  info: "bg-sky-500",
};
