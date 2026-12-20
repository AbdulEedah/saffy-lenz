"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { EASE_OUT_EXPO } from "@/components/motion/MotionPrimitives";
import { SITE_CONFIG } from "@/config/site";
import { useContent } from "@/components/content/ContentProvider";

const NAV_LINKS = [
  { label: "Portrait", href: "#gallery", category: "portrait" as const },
  { label: "Wedding", href: "#gallery", category: "wedding" as const },
  { label: "Editorials", href: "#gallery", category: "editorials" as const },
  { label: "Review", href: "#reviews", category: null },
  { label: "Book", href: "#booking", category: null },
];

export function Header({
  onSelectCategory,
}: {
  onSelectCategory?: (category: "portrait" | "wedding" | "editorials") => void;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const t = useContent();

  const handleLinkClick = (category: "portrait" | "wedding" | "editorials" | null) => {
    if (category && onSelectCategory) {
      onSelectCategory(category);
    }
    setDrawerOpen(false);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-40 border-b border-[var(--line-dark)]/70 bg-[var(--bg-obsidian)]/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
          <a
            href="#top"
            className="font-display text-xl tracking-[0.22em] text-[var(--ink-light)] uppercase transition-opacity hover:opacity-80"
          >
            {SITE_CONFIG.brandName}
          </a>

          <nav aria-label="Primary navigation" className="hidden items-center gap-8 md:flex">
            {NAV_LINKS.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={() => handleLinkClick(item.category)}
                className="text-xs font-medium uppercase tracking-[0.2em] text-[var(--ink-light-muted)] transition-colors hover:text-[var(--ink-light)]"
              >
                {item.label}
              </a>
            ))}
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 border border-[var(--line-dark)] px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--ink-light)] transition-colors hover:border-[var(--ink-light)] hover:bg-[var(--ink-light)] hover:text-[var(--bg-obsidian)]"
            >
              Studio
              <ArrowUpRight className="h-3 w-3" />
            </Link>
          </nav>

          <div className="flex items-center gap-3 md:hidden">
            <a
              href="#booking"
              className="border border-[var(--line-dark)] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--ink-light)]"
            >
              Book
            </a>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation index"
              className="flex h-10 w-10 items-center justify-center border border-[var(--line-dark)] text-[var(--ink-light)]"
            >
              <Menu className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-[var(--bg-obsidian)] px-6 py-8 text-[var(--ink-light)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--line-dark)] pb-5">
              <span className="font-display text-lg tracking-[0.24em] uppercase">
                {SITE_CONFIG.brandName} INDEX
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close navigation index"
                className="flex h-10 w-10 items-center justify-center border border-[var(--line-dark)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav aria-label="Mobile index" className="flex flex-col gap-5 py-8">
              {NAV_LINKS.map((item, idx) => (
                <motion.a
                  key={item.label}
                  href={item.href}
                  onClick={() => handleLinkClick(item.category)}
                  initial={{ x: -24, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.06 * idx, duration: 0.6, ease: EASE_OUT_EXPO }}
                  className="flex items-baseline justify-between border-b border-[var(--line-dark)]/60 pb-4 font-display text-4xl tracking-tight"
                >
                  <span>{item.label}</span>
                  <span className="font-sans text-xs tracking-[0.22em] text-[var(--ink-light-muted)] tabular-nums">
                    0{idx + 1}
                  </span>
                </motion.a>
              ))}
            </nav>

            <div className="flex items-center justify-between border-t border-[var(--line-dark)] pt-5 text-xs uppercase tracking-[0.18em] text-[var(--ink-light-muted)]">
              <span>{t("contact.location")}</span>
              <Link
                href="/admin"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center gap-1.5 text-[var(--ink-light)] underline underline-offset-4"
              >
                Studio Admin
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
