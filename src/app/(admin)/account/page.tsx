"use client";

import { useState, type FormEvent } from "react";
import { LogOut } from "lucide-react";
import { ApiError, post } from "@/lib/api";
import { toast } from "@/lib/toast";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Detail, PageHeader, Section } from "@/components/ui/page";
import { useLogout, useMe } from "@/components/shell/auth";

/** Same rule as the API's PASSWORD_RULE. */
const STRONG = /^(?=.*[A-Za-z])(?=.*[0-9]).{8,}$/;

export default function AccountPage() {
  const me = useMe();
  const logout = useLogout();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found: Record<string, string> = {};
    if (!current) found.currentPassword = "Enter your current password.";
    if (!STRONG.test(next)) found.newPassword = "Use at least 8 characters, including a letter and a number.";
    else if (next !== confirm) found.confirm = "The two new passwords do not match.";
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await post("/auth/password/change", { currentPassword: current, newPassword: next });
      toast.success("Password changed. Other devices have been signed out.");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      setErrors(err instanceof ApiError ? { ...err.fields, _form: Object.keys(err.fields).length ? "" : err.message } : { _form: "Could not change the password." });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Account" description="Your admin sign-in." />
      <div className="grid max-w-3xl gap-6">
        <Section
          title="Profile"
          actions={
            <Button size="sm" variant="danger-ghost" icon={<LogOut />} onClick={logout}>
              Sign out
            </Button>
          }
        >
          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Name">{[me.firstName, me.lastName].filter(Boolean).join(" ") || me.displayName}</Detail>
            <Detail label="Email">{me.email}</Detail>
            <Detail label="Username">{me.username ?? ""}</Detail>
            <Detail label="Role">Administrator</Detail>
          </dl>
        </Section>
        <Section title="Change password">
          <form onSubmit={submit} noValidate className="grid max-w-md gap-5">
            {errors._form ? <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-800">{errors._form}</p> : null}
            <Field label="Current password" error={errors.currentPassword} htmlFor="pw-current">
              <Input id="pw-current" type="password" autoComplete="current-password" value={current} onChange={(e) => setCurrent(e.target.value)} aria-invalid={!!errors.currentPassword} />
            </Field>
            <Field label="New password" hint="At least 8 characters, including a letter and a number." error={errors.newPassword} htmlFor="pw-new">
              <Input id="pw-new" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} aria-invalid={!!errors.newPassword} />
            </Field>
            <Field label="Repeat new password" error={errors.confirm} htmlFor="pw-confirm">
              <Input id="pw-confirm" type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-invalid={!!errors.confirm} />
            </Field>
            <div>
              <Button type="submit" variant="primary" loading={busy}>
                Change password
              </Button>
            </div>
          </form>
        </Section>
      </div>
    </>
  );
}
