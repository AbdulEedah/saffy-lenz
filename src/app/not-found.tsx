import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-obsidian)] px-6 text-center text-[var(--ink-light)]">
      <p className="text-xs uppercase tracking-[0.24em] text-[var(--ink-light-muted)]">
        Plate 404
      </p>
      <h1 className="mt-3 font-display text-5xl">Frame Not Found</h1>
      <p className="mt-3 max-w-md text-sm text-[var(--ink-light-muted)]">
        The requested archive plate or studio route does not exist.
      </p>
      <Link
        href="/"
        className="mt-8 bg-[var(--ink-light)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg-obsidian)]"
      >
        Return to Portfolio
      </Link>
    </div>
  );
}
