"use client";

import { Suspense } from "react";
import { AuthGate } from "@/components/shell/auth";
import { Shell } from "@/components/shell/shell";

export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthGate>
      <Shell>
        {/* List pages read filters from the URL (useSearchParams). */}
        <Suspense>{children}</Suspense>
      </Shell>
    </AuthGate>
  );
}
