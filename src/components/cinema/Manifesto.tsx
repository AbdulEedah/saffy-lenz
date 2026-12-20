"use client";

import { useRef } from "react";
import { useContent } from "@/components/content/ContentProvider";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

function Word({ word, index, total, progress }: { word: string; index: number; total: number; progress: MotionValue<number> }) {
  const start = index / total;
  const end = start + 1.6 / total;
  // Function form on purpose: exact JS mapping, no native scroll-timeline acceleration.
  const opacity = useTransform(progress, (p) => 0.14 + 0.86 * Math.min(1, Math.max(0, (p - start) / (end - start))));
  const y = useTransform(progress, (p) => 10 * (1 - Math.min(1, Math.max(0, (p - start) / (end - start)))));
  return (
    <span className="mr-[0.28em] inline-block whitespace-nowrap">
      <motion.span className="inline-block" style={{ opacity, y }}>
        {word}
      </motion.span>
    </span>
  );
}

/**
 * Pinned manifesto: the statement is dim at first and each word "develops" to full brightness as the
 * viewer scrolls, like a print coming up in the tray. Transform + opacity only.
 */
export function Manifesto() {
  const t = useContent();
  const STATEMENT = t("manifesto.text");
  const WORDS = STATEMENT.split(/\s+/).filter(Boolean);
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useTransform(scrollYProgress, (p) => Math.min(1, Math.max(0, p / 0.85)));
  const rule = useTransform(scrollYProgress, (p) => Math.min(1, Math.max(0, p)));

  if (reduced) {
    return (
      <section id="manifesto" className="border-t border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-4 py-24 text-[var(--ink-light)]">
        <p className="mx-auto max-w-4xl font-display text-[clamp(1.8rem,6.4vw,4rem)] leading-[1.08] tracking-tight">{STATEMENT}</p>
      </section>
    );
  }

  return (
    <section
      id="manifesto"
      ref={ref}
      className="relative h-[240svh] border-t border-[var(--line-dark)] bg-[var(--bg-obsidian)] text-[var(--ink-light)]"
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden px-5 pb-20 pt-20 sm:px-8 lg:px-10">
        <div className="mx-auto w-full max-w-5xl">
          <p className="text-[11px] uppercase tracking-[0.3em] text-[var(--ink-light-muted)]">{t("manifesto.label")}</p>
          <p className="mt-6 font-display text-[clamp(1.85rem,7.4vw,4.6rem)] leading-[1.06] tracking-tight" aria-label={STATEMENT}>
            <span aria-hidden="true">
              {WORDS.map((word, i) => (
                <Word key={`${word}-${i}`} word={word} index={i} total={WORDS.length} progress={progress} />
              ))}
            </span>
          </p>
          <div aria-hidden="true" className="mt-10 h-px w-full bg-[var(--line-dark)]">
            <motion.div className="h-px origin-left bg-[var(--ink-light)]" style={{ scaleX: rule }} />
          </div>
        </div>
      </div>
    </section>
  );
}
