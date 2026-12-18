import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

export function Footer() {
  return (
    <footer className="border-t border-[var(--line-dark)] bg-[var(--bg-obsidian)] pb-24 pt-16 text-[var(--ink-light)] md:pb-14 md:pt-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid gap-10 border-b border-[var(--line-dark)] pb-14 md:grid-cols-12">
          <div className="md:col-span-6">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--ink-light-muted)]">
              Monochrome Photography House
            </p>
            <h2 className="mt-4 font-display text-4xl leading-none tracking-tight sm:text-6xl">
              {SITE_CONFIG.brandName}
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[var(--ink-light-muted)]">
              {SITE_CONFIG.tagline}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 md:col-span-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--ink-light-muted)]">
                Chapters
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a href="#gallery" className="hover:underline underline-offset-4">
                    Portrait
                  </a>
                </li>
                <li>
                  <a href="#gallery" className="hover:underline underline-offset-4">
                    Wedding
                  </a>
                </li>
                <li>
                  <a href="#gallery" className="hover:underline underline-offset-4">
                    Editorials
                  </a>
                </li>
                <li>
                  <a href="#reviews" className="hover:underline underline-offset-4">
                    Client Review
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--ink-light-muted)]">
                Studio
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--ink-light-muted)]">
                <li className="text-[var(--ink-light)]">{SITE_CONFIG.location}</li>
                <li>{SITE_CONFIG.email}</li>
                <li>{SITE_CONFIG.instagramHandle}</li>
                <li className="pt-1">
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1 text-[var(--ink-light)] underline underline-offset-4"
                  >
                    Admin Studio
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 pt-8 text-xs uppercase tracking-[0.18em] text-[var(--ink-light-muted)] sm:flex-row sm:items-center">
          <span>
            {SITE_CONFIG.copyrightYear} {SITE_CONFIG.brandName} Atelier. All plates archived.
          </span>
          <span>Silver Gelatin & Digital Monochrome</span>
        </div>
      </div>
    </footer>
  );
}
