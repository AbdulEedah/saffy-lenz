"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Lock } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function AdminLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("studio@saffy.photo");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json?.error?.message ?? "Invalid studio credentials.");
        return;
      }
      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[var(--bg-obsidian)] px-4 py-8 text-[var(--ink-light)] sm:px-8">
      <div className="mx-auto flex w-full max-w-md items-center justify-between border-b border-[var(--line-dark)] pb-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Portfolio
        </Link>
        <span className="font-display text-lg tracking-[0.22em]">{SITE_CONFIG.brandName}</span>
      </div>

      <div className="mx-auto w-full max-w-md border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-6 sm:p-8">
        <div className="flex h-10 w-10 items-center justify-center border border-[var(--line-dark)]">
          <Lock className="h-4 w-4" />
        </div>
        <p className="mt-5 text-[11px] uppercase tracking-[0.24em] text-[var(--ink-light-muted)]">
          Protected Access
        </p>
        <h1 className="mt-2 font-display text-3xl tracking-tight">Studio Darkroom</h1>
        <p className="mt-2 text-sm text-[var(--ink-light-muted)]">
          Sign in to upload monochrome plates, manage series order, review client inquiries, and publish testimonials.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-[11px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]"
            >
              Studio Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3.5 py-3 text-sm text-[var(--ink-light)] focus:border-[var(--ink-light)] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[11px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter studio password"
              className="mt-2 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3.5 py-3 text-sm text-[var(--ink-light)] focus:border-[var(--ink-light)] focus:outline-none"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="border border-[var(--ink-light)] bg-[var(--bg-obsidian)] px-3.5 py-2.5 text-xs text-[var(--ink-light)]"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 bg-[var(--ink-light)] px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg-obsidian)] transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Verifying...
              </>
            ) : (
              "Enter Studio"
            )}
          </button>
        </form>
      </div>

      <p className="mx-auto w-full max-w-md text-center text-[11px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]">
        HTTP-Only Session Auth · Zero Public Accounts
      </p>
    </div>
  );
}
