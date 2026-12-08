"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { LoaderCircle, ShieldAlert } from "lucide-react";
import { ApiError, get, post, setUnauthorizedHandler } from "@/lib/api";
import type { Account } from "@/lib/types";
import { Button } from "@/components/ui/button";

const AuthContext = createContext<Account | null>(null);

export function useMe() {
  const me = useContext(AuthContext);
  if (!me) throw new Error("useMe must be used inside <AuthGate>.");
  return me;
}

export function useLogout() {
  const qc = useQueryClient();
  const router = useRouter();
  return async () => {
    try {
      await post("/auth/logout");
    } catch {
      // Cookies are cleared server-side when reachable; go to login either way.
    }
    qc.clear();
    router.replace("/login");
  };
}

/** Loads the session; sends anyone without an admin session to /login. */
export function AuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const logout = useLogout();
  const me = useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => get<Account>("/auth/me"),
    retry: false,
    staleTime: 5 * 60_000,
  });

  const unauthenticated = me.error instanceof ApiError && me.error.status === 401;

  useEffect(() => {
    const toLogin = () => router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    setUnauthorizedHandler(toLogin);
    return () => setUnauthorizedHandler(null);
  }, [router, pathname]);

  useEffect(() => {
    if (unauthenticated) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [unauthenticated, router, pathname]);

  if (me.isPending || unauthenticated) {
    return (
      <div className="grid min-h-dvh place-items-center bg-surface" aria-busy>
        <LoaderCircle className="size-6 animate-spin text-brand-600" aria-label="Loading" />
      </div>
    );
  }

  if (me.error) {
    return (
      <Centered
        title="Cannot reach the AIIR API"
        body={me.error.message}
        action={<Button onClick={() => me.refetch()}>Try again</Button>}
      />
    );
  }

  if (me.data.role !== "admin") {
    return (
      <Centered
        title="This account is not an admin"
        body={`You are signed in as ${me.data.email}, a ${me.data.role} account. Sign in with the AIIR admin account to use this panel.`}
        action={<Button onClick={logout}>Sign out</Button>}
      />
    );
  }

  return <AuthContext.Provider value={me.data}>{children}</AuthContext.Provider>;
}

function Centered({ title, body, action }: { title: string; body: string; action: ReactNode }) {
  return (
    <div className="grid min-h-dvh place-items-center bg-surface px-4">
      <div className="card grid max-w-md justify-items-center gap-3 p-8 text-center">
        <span className="grid size-12 place-items-center rounded-xl bg-accent-100 text-accent-700">
          <ShieldAlert className="size-6" aria-hidden />
        </span>
        <h1 className="text-xl font-bold">{title}</h1>
        <p className="text-sm leading-6 text-slate-600">{body}</p>
        <div className="mt-2">{action}</div>
      </div>
    </div>
  );
}
