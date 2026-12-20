"use client";

import { motion } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/MotionPrimitives";
import { useActiveChapter, type ChapterId } from "@/components/cinema/sections";
import { useIntro } from "@/components/cinema/IntroContext";
import { haptic } from "@/lib/haptics";

const THUMB_ITEMS: Array<{ label: string; href: string; chapters: ChapterId[] }> = [
  { label: "Stage", href: "#stage-3d", chapters: ["descent", "stage-3d", "manifesto"] },
  { label: "Gallery", href: "#gallery", chapters: ["gallery"] },
  { label: "Review", href: "#reviews", chapters: ["reviews", "studio"] },
  { label: "Book", href: "#booking", chapters: ["booking"] },
];

export function MobileThumbNav() {
  const { ready } = useIntro();
  const active = useActiveChapter();

  return (
    <motion.nav
      aria-label="Quick thumb navigation"
      initial={{ y: 90, opacity: 0 }}
      animate={ready ? { y: 0, opacity: 1 } : { y: 90, opacity: 0 }}
      transition={{ delay: 0.9, duration: 0.8, ease: EASE_OUT_EXPO }}
      className="fixed bottom-4 left-1/2 z-[35] flex -translate-x-1/2 items-center gap-1 border border-[var(--line-dark)] bg-[var(--bg-obsidian)]/92 px-2 py-1.5 shadow-[0_14px_34px_rgba(0,0,0,0.45)] backdrop-blur-md md:hidden"
    >
      {THUMB_ITEMS.map((item) => {
        const isActive = item.chapters.includes(active);
        return (
          <a
            key={item.label}
            href={item.href}
            onClick={() => haptic(10)}
            aria-current={isActive ? "true" : undefined}
            className={`relative px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] transition-colors ${
              isActive ? "text-[var(--bg-obsidian)]" : "text-[var(--ink-light-muted)] hover:text-[var(--ink-light)]"
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="thumb-active"
                aria-hidden="true"
                className="absolute inset-0 bg-[var(--ink-light)]"
                transition={{ type: "spring", stiffness: 420, damping: 36 }}
              />
            )}
            <span className="relative">{item.label}</span>
          </a>
        );
      })}
    </motion.nav>
  );
}
