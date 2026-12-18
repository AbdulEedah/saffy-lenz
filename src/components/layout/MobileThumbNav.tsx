"use client";

import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/MotionPrimitives";

const THUMB_ITEMS = [
  { label: "Stage", href: "#stage-3d" },
  { label: "Gallery", href: "#gallery" },
  { label: "Review", href: "#reviews" },
  { label: "Book", href: "#booking" },
];

export function MobileThumbNav() {
  return (
    <motion.nav
      aria-label="Quick thumb navigation"
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.9, duration: 0.8, ease: EASE_OUT_EXPO }}
      className="fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 items-center gap-1 border border-[var(--line-dark)] bg-[var(--bg-obsidian)]/92 px-2 py-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.45)] backdrop-blur-md md:hidden"
    >
      {THUMB_ITEMS.map((item) => (
        <a
          key={item.label}
          href={item.href}
          className="px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-light-muted)] transition-colors active:bg-[var(--ink-light)] active:text-[var(--bg-obsidian)] hover:text-[var(--ink-light)]"
        >
          {item.label}
        </a>
      ))}
    </motion.nav>
  );
}
