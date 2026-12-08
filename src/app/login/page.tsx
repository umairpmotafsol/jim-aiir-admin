import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-night p-12 text-night-ink lg:flex">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-brand-400 font-display text-sm font-extrabold text-brand-950">AI</span>
          <span className="font-display text-lg font-bold">AIIR Admin</span>
        </div>
        <div className="grid max-w-md gap-4">
          <h1 className="font-display text-4xl leading-tight font-bold text-white">The back office for Ireland&rsquo;s commission-free AI marketplace.</h1>
          <p className="text-[15px] leading-7 text-night-muted">
            Approve stores and products, keep orders moving, and answer the community, all from one daybook.
          </p>
        </div>
        <p className="text-xs text-night-muted">The Artificial Intelligence Institute of Ireland</p>
        {/* Ledger rules: the daybook's ruled page, drawn faintly behind the copy. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "repeating-linear-gradient(to bottom, transparent 0 39px, #d0dabb 39px 40px)",
            maskImage: "linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)",
          }}
        />
      </aside>
      <main className="grid place-items-center bg-surface px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid size-10 place-items-center rounded-xl bg-night font-display text-sm font-extrabold text-brand-300">AI</span>
            <span className="font-display text-lg font-bold">AIIR Admin</span>
          </div>
          <h2 className="text-2xl font-bold">Sign in</h2>
          <p className="mt-1.5 mb-7 text-sm text-slate-600">Use the AIIR administrator account.</p>
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
