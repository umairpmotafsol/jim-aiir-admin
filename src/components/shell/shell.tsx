"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { ExternalLink, LogOut, Menu, Moon, Search, Sun, UserRound, X } from "lucide-react";
import { storefrontUrl } from "@/lib/api";
import { cn, initials } from "@/lib/format";
import { useApi } from "@/lib/query";
import { currentTheme, setTheme, type Theme } from "@/lib/theme";
import type { Stats } from "@/lib/types";
import { CountBadge } from "@/components/ui/badge";
import { useLogout, useMe } from "./auth";
import { isActive, NAV } from "./nav";

export function useStats() {
  // Queue counts drive the sidebar badges; refresh them every minute.
  return useApi<Stats>("/admin/stats", undefined, { refetchInterval: 60_000 });
}

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-lg px-2 py-1">
      <span className="grid size-8 place-items-center rounded-lg bg-brand-400 font-display text-[13px] font-extrabold text-brand-950">
        AI
      </span>
      <span className="grid leading-tight">
        <span className="font-display text-[15px] font-bold text-night-ink">AIIR</span>
        <span className="text-[11px] font-medium text-night-muted">Admin</span>
      </span>
    </Link>
  );
}

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const stats = useStats();
  const queues = stats.data?.queues;
  return (
    <nav aria-label="Admin" className="night-scroll flex-1 overflow-y-auto px-3 pb-6">
      {NAV.map((section, i) => (
        <div key={section.group ?? i} className={cn(i > 0 && "mt-5")}>
          {section.group ? (
            <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-[0.08em] text-night-label uppercase">{section.group}</p>
          ) : null}
          <ul className="grid gap-0.5">
            {section.items.map((item) => {
              const active = isActive(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-colors duration-150",
                      active
                        ? "bg-night-active font-semibold text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]"
                        : "text-night-muted hover:bg-night-hover hover:text-night-ink",
                    )}
                  >
                    <Icon className={cn("size-[17px] shrink-0", active ? "text-brand-300" : "opacity-80")} aria-hidden />
                    <span className="flex-1 truncate">{item.label}</span>
                    {item.queue ? <CountBadge count={queues?.[item.queue]} /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function SidebarFoot() {
  return (
    <div className="border-t border-night-line px-3 py-3">
      <a
        href={storefrontUrl("/")}
        target="_blank"
        rel="noreferrer"
        className="flex h-9 items-center gap-3 rounded-lg px-3 text-sm text-night-muted transition-colors hover:bg-night-hover hover:text-night-ink"
      >
        <ExternalLink className="size-[17px]" aria-hidden />
        View the storefront
      </a>
    </div>
  );
}

const SCOPES = [
  { value: "orders", label: "Orders" },
  { value: "products", label: "Products" },
  { value: "stores", label: "Stores" },
  { value: "users", label: "Accounts" },
] as const;

/** Jump to a list with a search applied. Order numbers go to orders automatically. */
function QuickSearch() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [scope, setScope] = useState<(typeof SCOPES)[number]["value"]>("products");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = text.trim().replace(/^#/, "");
    if (!q) return;
    const target = /^\d+$/.test(q) ? "orders" : scope;
    router.push(`/${target}?search=${encodeURIComponent(q)}`);
    setText("");
  };
  return (
    <form onSubmit={submit} role="search" className="flex h-10 min-w-0 flex-1 items-center rounded-lg sm:max-w-lg border border-line bg-surface focus-within:border-brand-500 focus-within:ring-3 focus-within:ring-brand-500/20">
      <Search className="ml-3 size-4 shrink-0 text-slate-400" aria-hidden />
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Search or order #"
        aria-label="Search"
        className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-sm text-ink placeholder:text-slate-400 focus:outline-none"
      />
      <select
        value={scope}
        onChange={(e) => setScope(e.target.value as typeof scope)}
        aria-label="Search in"
        className="mr-1 hidden h-8 max-w-28 shrink-0 rounded-md sm:block border-0 bg-transparent pr-1 pl-2 text-[13px] font-semibold text-slate-600 hover:bg-slate-100 focus:outline-none"
      >
        {SCOPES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
    </form>
  );
}

function ThemeToggle() {
  // Only rendered after the session loads (client side), so reading the DOM here is safe.
  const [theme, setLocal] = useState<Theme>(currentTheme);
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => {
        setTheme(next);
        setLocal(next);
      }}
      aria-label={`Switch to ${next} theme`}
      title={`Switch to ${next} theme`}
      className="grid size-9 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-ink"
    >
      {theme === "dark" ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
    </button>
  );
}

function AccountMenu() {
  const me = useMe();
  const logout = useLogout();
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);
  const name = me.displayName || me.email;
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center gap-2.5 rounded-lg py-1 pr-2 pl-1 transition-colors hover:bg-slate-100"
      >
        <span className="grid size-8 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">{initials(name)}</span>
        <span className="hidden text-left leading-tight md:grid">
          <span className="text-[13px] font-semibold text-ink">{name}</span>
          <span className="text-[11px] text-slate-500">{me.email}</span>
        </span>
      </button>
      {open ? (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} aria-hidden />
          <div role="menu" className="absolute right-0 z-50 mt-2 w-56 animate-dialog rounded-xl border border-line bg-card p-1.5 shadow-lift">
            <Link
              role="menuitem"
              href="/account"
              onClick={() => setOpen(false)}
              className="flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm text-slate-800 hover:bg-slate-100"
            >
              <UserRound className="size-4 text-slate-500" aria-hidden />
              Account & password
            </Link>
            <button
              role="menuitem"
              type="button"
              onClick={logout}
              className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-sm text-red-700 hover:bg-red-50"
            >
              <LogOut className="size-4" aria-hidden />
              Sign out
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  const pathname = usePathname();
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setDrawer(false);
  }
  return (
    <div className="min-h-dvh bg-surface">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[90] focus:rounded-lg focus:bg-card focus:px-4 focus:py-2 focus:shadow-lift">
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col bg-night lg:flex">
        <div className="px-3 pt-4 pb-5">
          <Logo />
        </div>
        <SidebarNav />
        <SidebarFoot />
      </aside>

      {drawer ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} aria-hidden />
          <aside className="relative flex h-full w-[280px] animate-drawer flex-col bg-night shadow-lift" aria-label="Menu">
            <div className="flex items-center justify-between px-3 pt-4 pb-5">
              <Logo />
              <button
                type="button"
                onClick={() => setDrawer(false)}
                aria-label="Close menu"
                className="grid size-9 place-items-center rounded-lg text-night-muted hover:bg-night-hover hover:text-white"
              >
                <X className="size-5" />
              </button>
            </div>
            <SidebarNav onNavigate={() => setDrawer(false)} />
            <SidebarFoot />
          </aside>
        </div>
      ) : null}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-card/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setDrawer(true)}
            aria-label="Open menu"
            className="grid size-9 place-items-center rounded-lg text-slate-700 hover:bg-slate-100 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <QuickSearch />
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <ThemeToggle />
            <AccountMenu />
          </div>
        </header>
        <main id="main" className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
