"use client";

import Link from "next/link";
import { useState } from "react";
import { Users } from "lucide-react";
import { ApiError, patch } from "@/lib/api";
import { useAction, useApi, useUrlState } from "@/lib/query";
import { formatDate, formatRelative, initials } from "@/lib/format";
import type { AdminUser, Paged, Role } from "@/lib/types";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { confirmAction, Dialog } from "@/components/ui/dialog";
import { Field, Input, Select } from "@/components/ui/field";
import { EmptyState, ErrorState, FilterTabs, PageHeader, Pagination, SearchInput, Toolbar } from "@/components/ui/page";
import { EmptyRow, Panel, SkeletonRows, Table, Td, Th, THead, Tr } from "@/components/ui/table";
import { useMe } from "@/components/shell/auth";

type RoleFilter = "" | Role;

export default function UsersPage() {
  const me = useMe();
  const { values, set, page } = useUrlState(["role", "status", "search"] as const);
  const list = useApi<Paged<AdminUser>>("/admin/users", { role: values.role, status: values.status, search: values.search, page, perPage: 20 });
  const [editing, setEditing] = useState<AdminUser | null>(null);

  const setStatus = useAction((v: { user: AdminUser; status: "active" | "suspended" }) => patch(`/admin/users/${v.user.id}`, { status: v.status }), {
    invalidate: ["/admin/users"],
    success: (_r, v) => (v.status === "suspended" ? `${v.user.email} suspended and signed out.` : `${v.user.email} reactivated.`),
  });
  const suspend = async (u: AdminUser) => {
    const ok = await confirmAction({
      title: `Suspend ${u.displayName}?`,
      body: `${u.email} is signed out everywhere and cannot sign in until you reactivate the account.${u.role === "vendor" ? " Their store stays as it is; suspend the store separately to hide it." : ""}`,
      confirmLabel: "Suspend account",
      tone: "danger",
    });
    if (ok) setStatus.mutate({ user: u, status: "suspended" });
  };

  return (
    <>
      <PageHeader title="Customers & accounts" description="Everyone with an AIIR login: customers, store owners and admins." />
      <Panel>
        <Toolbar>
          <FilterTabs<RoleFilter>
            label="Role"
            value={values.role as RoleFilter}
            onChange={(v) => set({ role: v })}
            options={[
              { value: "", label: "All" },
              { value: "customer", label: "Customers" },
              { value: "vendor", label: "Store owners" },
              { value: "admin", label: "Admins" },
            ]}
          />
          <Select value={values.status} onChange={(e) => set({ status: e.target.value })} aria-label="Account status" className="w-full sm:ml-auto sm:w-40">
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </Select>
          <SearchInput value={values.search} onChange={(v) => set({ search: v })} placeholder="Name, username or email" className="sm:ml-0" />
        </Toolbar>
        {list.error ? (
          <ErrorState error={list.error} onRetry={() => list.refetch()} />
        ) : (
          <Table>
            <THead>
              <Th>Account</Th>
              <Th>Role</Th>
              <Th>Store</Th>
              <Th>Joined</Th>
              <Th>Last sign-in</Th>
              <Th>Status</Th>
              <Th>
                <span className="sr-only">Actions</span>
              </Th>
            </THead>
            <tbody className={list.isPlaceholderData ? "opacity-60" : undefined}>
              {list.isPending ? (
                <SkeletonRows cols={7} />
              ) : list.data?.items.length ? (
                list.data.items.map((u) => (
                  <Tr key={u.id}>
                    <Td>
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-bold text-brand-800 dark:text-brand-300">
                          {initials(u.displayName || u.email)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{[u.firstName, u.lastName].filter(Boolean).join(" ") || u.displayName}</p>
                          <p className="truncate text-xs text-slate-500">
                            {u.email}
                            {u.username ? ` · @${u.username}` : ""}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <StatusBadge status={u.role} />
                    </Td>
                    <Td>
                      {u.vendorSlug ? (
                        <Link href={`/stores/${u.vendorSlug}`} className="text-link hover:underline">
                          {u.storeName ?? u.vendorSlug}
                        </Link>
                      ) : (
                        <span className="text-slate-400">–</span>
                      )}
                    </Td>
                    <Td className="whitespace-nowrap text-slate-600">{formatDate(u.createdAt)}</Td>
                    <Td className="whitespace-nowrap text-slate-600">{u.lastLoginAt ? formatRelative(u.lastLoginAt) : "Never"}</Td>
                    <Td>
                      <StatusBadge status={u.accountStatus} />
                    </Td>
                    <Td>
                      <div className="flex justify-end gap-1.5">
                        <Button size="sm" variant="ghost" onClick={() => setEditing(u)}>
                          Edit
                        </Button>
                        {u.id === me.id ? null : u.accountStatus === "active" ? (
                          <Button size="sm" variant="danger-ghost" onClick={() => suspend(u)} disabled={setStatus.isPending && setStatus.variables?.user.id === u.id}>
                            Suspend
                          </Button>
                        ) : (
                          <Button size="sm" onClick={() => setStatus.mutate({ user: u, status: "active" })} loading={setStatus.isPending && setStatus.variables?.user.id === u.id}>
                            Reactivate
                          </Button>
                        )}
                      </div>
                    </Td>
                  </Tr>
                ))
              ) : (
                <EmptyRow cols={7}>
                  <EmptyState icon={<Users className="size-5" aria-hidden />} title="No accounts match" body="Try another role, status or search." />
                </EmptyRow>
              )}
            </tbody>
          </Table>
        )}
        {list.data ? <Pagination page={list.data.page} totalPages={list.data.totalPages} total={list.data.total} onPage={(p) => set({ page: p })} noun="account" /> : null}
      </Panel>
      {editing ? <EditUser user={editing} onClose={() => setEditing(null)} /> : null}
    </>
  );
}

function EditUser({ user, onClose }: { user: AdminUser; onClose: () => void }) {
  const [firstName, setFirst] = useState(user.firstName);
  const [lastName, setLast] = useState(user.lastName);
  const [displayName, setDisplay] = useState(user.displayName);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const save = useAction(() => patch(`/admin/users/${user.id}`, { firstName, lastName, displayName }), {
    invalidate: ["/admin/users"],
    success: "Account saved.",
    silentError: true,
    onSuccess: onClose,
  });
  return (
    <Dialog
      open
      onClose={onClose}
      title="Edit account"
      description={user.email}
      onSubmit={() => save.mutate(undefined, { onError: (e) => setErrors(e instanceof ApiError ? { ...e.fields, _form: e.message } : {}) })}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="primary" loading={save.isPending}>
            Save
          </Button>
        </>
      }
    >
      {errors._form ? <p className="text-sm text-red-700">{errors._form}</p> : null}
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="First name" error={errors.firstName} htmlFor="u-first">
          <Input id="u-first" value={firstName} onChange={(e) => setFirst(e.target.value)} />
        </Field>
        <Field label="Last name" error={errors.lastName} htmlFor="u-last">
          <Input id="u-last" value={lastName} onChange={(e) => setLast(e.target.value)} />
        </Field>
      </div>
      <Field label="Display name" hint="Shown on reviews and comments." error={errors.displayName} htmlFor="u-display">
        <Input id="u-display" value={displayName} onChange={(e) => setDisplay(e.target.value)} />
      </Field>
    </Dialog>
  );
}
