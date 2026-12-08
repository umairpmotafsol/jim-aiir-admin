"use client";

/*
 * The decisions the operator makes over and over, shared by the dashboard daybook and
 * the module pages so approving a store means the same thing everywhere.
 */
import { del, patch } from "./api";
import { useAction } from "./query";
import type { Moderation, ProductStatus, VendorStatus } from "./types";
import { confirmAction } from "@/components/ui/dialog";

const STORE_VERB: Record<VendorStatus, string> = {
  active: "approved",
  rejected: "rejected",
  suspended: "suspended",
  pending: "moved back to pending",
};

export function useStoreDecision() {
  const m = useAction(
    (v: { slug: string; name: string; status: VendorStatus; reason?: string }) =>
      patch(`/admin/vendors/${v.slug}/status`, { status: v.status, reason: v.reason || undefined }),
    {
      invalidate: ["/admin/vendors", "/admin/users", "/admin/products"],
      success: (_r, v) => `${v.name} ${STORE_VERB[v.status]}.`,
    },
  );
  const busy = (slug: string) => m.isPending && m.variables?.slug === slug;
  return {
    busy,
    approve: (s: { slug: string; name: string }) => m.mutate({ ...s, status: "active" }),
    reactivate: (s: { slug: string; name: string }) => m.mutate({ ...s, status: "active" }),
    reject: async (s: { slug: string; name: string }) => {
      const r = await confirmAction({
        title: `Reject ${s.name}?`,
        body: "The applicant is emailed that their store was not approved. You can approve it later.",
        confirmLabel: "Reject store",
        tone: "danger",
        reason: { label: "Reason", placeholder: "Included in the email to the applicant", hint: "Sent to the applicant." },
      });
      if (r) m.mutate({ ...s, status: "rejected", reason: r.reason });
    },
    suspend: async (s: { slug: string; name: string }) => {
      const r = await confirmAction({
        title: `Suspend ${s.name}?`,
        body: "The store and all its products disappear from the storefront until you reactivate it.",
        confirmLabel: "Suspend store",
        tone: "danger",
        reason: { label: "Reason", placeholder: "Included in the email to the store", hint: "Sent to the store owner." },
      });
      if (r) m.mutate({ ...s, status: "suspended", reason: r.reason });
    },
  };
}

export function useProductDecision() {
  const m = useAction(
    (v: { id: number; name: string; status: ProductStatus; reason?: string }) =>
      patch(`/admin/products/${v.id}/status`, { status: v.status, reason: v.reason || undefined }),
    {
      invalidate: ["/admin/products"],
      success: (_r, v) =>
        v.status === "published" ? `${v.name} is live.` : v.status === "rejected" ? `${v.name} rejected.` : `${v.name} moved to ${v.status}.`,
    },
  );
  const busy = (id: number) => m.isPending && m.variables?.id === id;
  return {
    busy,
    publish: (p: { id: number; name: string }) => m.mutate({ ...p, status: "published" }),
    unpublish: (p: { id: number; name: string }) => m.mutate({ ...p, status: "draft" }),
    reject: async (p: { id: number; name: string; vendor: string | null }) => {
      const r = await confirmAction({
        title: `Reject ${p.name}?`,
        body: p.vendor
          ? "The store is emailed with your reason and can edit and resubmit the product."
          : "The product stays hidden from the storefront.",
        confirmLabel: "Reject product",
        tone: "danger",
        reason: { label: "Reason", placeholder: "What needs to change?", hint: p.vendor ? "Sent to the store." : undefined },
      });
      if (r) m.mutate({ id: p.id, name: p.name, status: "rejected", reason: r.reason });
    },
  };
}

/** Reviews and blog comments share one moderation vocabulary. */
export function useModeration(kind: "reviews" | "comments") {
  const noun = kind === "reviews" ? "Review" : "Comment";
  const m = useAction((v: { id: string; status: Moderation }) => patch(`/admin/${kind}/${v.id}/status`, { status: v.status }), {
    invalidate: [`/admin/${kind}`],
    success: (_r, v) => `${noun} ${v.status === "approved" ? "approved and published" : v.status}.`,
  });
  const remove = useAction((id: string) => del(`/admin/${kind}/${id}`), {
    invalidate: [`/admin/${kind}`],
    success: `${noun} deleted.`,
  });
  const busy = (id: string) => (m.isPending && m.variables?.id === id) || (remove.isPending && remove.variables === id);
  return {
    busy,
    approve: (id: string) => m.mutate({ id, status: "approved" }),
    reject: (id: string) => m.mutate({ id, status: "rejected" }),
    pending: (id: string) => m.mutate({ id, status: "pending" }),
    remove: async (id: string) => {
      const ok = await confirmAction({
        title: `Delete this ${noun.toLowerCase()}?`,
        body: `It is removed for good. Rejecting hides it but keeps a record.`,
        confirmLabel: "Delete",
        tone: "danger",
      });
      if (ok) remove.mutate(id);
    },
  };
}
