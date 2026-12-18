"use client";

import Link from "next/link";

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-obsidian)] px-6 text-center text-[var(--ink-light)]">
      <p className="text-xs uppercase tracking-[0.24em] text-[var(--ink-light-muted)]">
        Admin Studio Error
      </p>
      <h1 className="mt-3 font-display text-4xl">Studio Session Interrupted</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--ink-light-muted)]">
        {error.message || "Unable to load studio controls."}
      </p>
      <div className="mt-6 flex gap-3">
        <button
          type="button"
          onClick={reset}
          className="bg-[var(--ink-light)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg-obsidian)]"
        >
          Retry
        </button>
        <Link
          href="/"
          className="border border-[var(--line-dark)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em]"
        >
          Portfolio
        </Link>
      </div>
    </div>
  );
}
