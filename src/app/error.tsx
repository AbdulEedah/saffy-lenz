"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--bg-obsidian)] px-6 text-center text-[var(--ink-light)]">
      <p className="text-xs uppercase tracking-[0.24em] text-[var(--ink-light-muted)]">
        Darkroom Recovery
      </p>
      <h1 className="mt-3 font-display text-4xl">Unable to render this frame.</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--ink-light-muted)]">
        {error.message || "An unexpected error occurred while loading the exhibition."}
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-6 bg-[var(--ink-light)] px-6 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg-obsidian)]"
      >
        Reload Frame
      </button>
    </div>
  );
}
