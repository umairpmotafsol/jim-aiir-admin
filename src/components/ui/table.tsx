import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/format";

/** Card that holds a list: toolbar on top, table, then pagination. */
export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return <section className={cn("card overflow-hidden", className)}>{children}</section>;
}

export function Table({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full min-w-[720px] border-collapse text-left text-sm", className)}>{children}</table>
    </div>
  );
}

export function THead({ children }: { children: ReactNode }) {
  return (
    <thead className="border-b border-line bg-slate-50/70 text-xs font-semibold text-slate-600 dark:bg-slate-50">
      <tr>{children}</tr>
    </thead>
  );
}

export function Th({ children, className, ...rest }: ComponentProps<"th">) {
  return (
    <th scope="col" className={cn("px-4 py-2.5 font-semibold whitespace-nowrap first:pl-5 last:pr-5", className)} {...rest}>
      {children}
    </th>
  );
}

export function Tr({ children, className, ...rest }: ComponentProps<"tr">) {
  return (
    <tr className={cn("border-b border-line/70 transition-colors last:border-b-0 hover:bg-slate-50/60", className)} {...rest}>
      {children}
    </tr>
  );
}

export function Td({ children, className, ...rest }: ComponentProps<"td">) {
  return (
    <td className={cn("px-4 py-3 align-middle first:pl-5 last:pr-5", className)} {...rest}>
      {children}
    </td>
  );
}

export function SkeletonRows({ cols, rows = 6 }: { cols: number; rows?: number }) {
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <tr key={r} className="border-b border-line/70 last:border-b-0">
          {Array.from({ length: cols }, (_, c) => (
            <td key={c} className="px-4 py-3.5 first:pl-5 last:pr-5">
              <div className="h-3.5 animate-pulse rounded bg-slate-100" style={{ width: `${45 + ((r * 7 + c * 13) % 45)}%` }} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}

export function EmptyRow({ cols, children }: { cols: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={cols} className="px-5 py-14 text-center">
        {children}
      </td>
    </tr>
  );
}
