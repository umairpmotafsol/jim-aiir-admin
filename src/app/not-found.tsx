import Link from "next/link";

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center bg-surface px-4">
      <div className="grid max-w-sm justify-items-center gap-3 text-center">
        <span className="grid size-12 place-items-center rounded-xl bg-night font-display text-sm font-extrabold text-brand-300">AI</span>
        <h1 className="text-2xl font-bold">This page does not exist</h1>
        <p className="text-sm leading-6 text-slate-600">The link may be old, or the record may have been deleted.</p>
        <Link href="/" className="mt-2 inline-flex h-10 items-center rounded-lg bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">
          Back to Today
        </Link>
      </div>
    </div>
  );
}
