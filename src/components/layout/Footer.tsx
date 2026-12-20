import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { useContent } from "@/components/content/ContentProvider";

export function Footer() {
  const t = useContent();
  const instagram = t("contact.instagram");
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
              {t("brand.tagline")}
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
                <li>
                  <a href="#studio" className="hover:underline underline-offset-4">
                    Method & FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[var(--ink-light-muted)]">
                Studio
              </p>
              <ul className="mt-4 space-y-2.5 text-sm text-[var(--ink-light-muted)]">
                <li className="text-[var(--ink-light)]">{t("contact.location")}</li>
                <li>
                  <a href={`mailto:${t("contact.email")}`} className="hover:text-[var(--ink-light)] hover:underline underline-offset-4">
                    {t("contact.email")}
                  </a>
                </li>
                <li>
                  <a
                    href={`https://instagram.com/${instagram.replace("@", "")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[var(--ink-light)] hover:underline underline-offset-4"
                  >
                    {instagram}
                  </a>
                </li>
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
          <span>{t("footer.strapline")}</span>
        </div>
      </div>
    </footer>
  );
}
