"use client";

import { useRef } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDownRight, Sparkles } from "lucide-react";
import { EASE_OUT_EXPO, KineticLine } from "@/components/motion/MotionPrimitives";
import { SITE_CONFIG } from "@/config/site";
import type { Photo } from "@/types/portfolio";

export function HeroStage({
  leadPhoto,
  secondaryPhoto,
  onInspectPhoto,
}: {
  leadPhoto: Photo | undefined;
  secondaryPhoto: Photo | undefined;
  onInspectPhoto: (photo: Photo) => void;
}) {
  const containerRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const heroImageY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const secondaryImageY = useTransform(scrollYProgress, [0, 1], ["0%", "-10%"]);
  const textY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative min-h-[94svh] overflow-hidden bg-[var(--bg-obsidian)] pt-24 pb-14 text-[var(--ink-light)] md:pt-32 md:pb-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Eyebrow */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-dark)] pb-4 text-[11px] uppercase tracking-[0.24em] text-[var(--ink-light-muted)]"
        >
          <span>Monochrome Monograph · Est. Atelier</span>
          <span>{SITE_CONFIG.location}</span>
        </motion.div>

        {/* Main Asymmetric Stage */}
        <div className="mt-8 grid items-end gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-8">
          <motion.div style={{ y: textY }} className="lg:col-span-7">
            <h1 className="font-display text-[clamp(3rem,12.5vw,7.75rem)] leading-[0.9] tracking-[-0.03em]">
              <KineticLine delay={0.05}>SILENCE</KineticLine>
              <KineticLine delay={0.14} className="italic font-normal text-[var(--ink-light-muted)]">
                SCULPTED IN
              </KineticLine>
              <KineticLine delay={0.22}>SILVER.</KineticLine>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.42, duration: 0.85, ease: EASE_OUT_EXPO }}
              className="mt-6 max-w-lg text-sm leading-relaxed text-[var(--ink-light-muted)] sm:text-base"
            >
              High-contrast Portrait, Wedding, and Editorial commissions crafted like physical darkroom prints. Built for slow observation on every screen.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.54, duration: 0.85, ease: EASE_OUT_EXPO }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <a
                href="#stage-3d"
                className="inline-flex items-center gap-2 bg-[var(--ink-light)] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg-obsidian)] transition-transform active:scale-[0.98] hover:opacity-90"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Enter 3D Stage
              </a>
              <a
                href="#booking"
                className="inline-flex items-center gap-2 border border-[var(--line-dark)] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-light)] transition-colors hover:border-[var(--ink-light)]"
              >
                Book Session
                <ArrowDownRight className="h-3.5 w-3.5" />
              </a>
            </motion.div>

            {/* Secondary floating plate on desktop, compact strip on mobile */}
            {secondaryPhoto && (
              <motion.button
                type="button"
                onClick={() => onInspectPhoto(secondaryPhoto)}
                style={{ y: secondaryImageY }}
                initial={{ opacity: 0, clipPath: "inset(18% 0% 0% 0%)" }}
                animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
                transition={{ delay: 0.62, duration: 1.0, ease: EASE_OUT_EXPO }}
                className="group mt-10 flex w-full max-w-md items-center gap-4 border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-3 text-left transition-colors hover:border-[var(--ink-light)]"
              >
                <div className="relative h-20 w-16 shrink-0 overflow-hidden bg-[var(--bg-obsidian)]">
                  <Image
                    src={secondaryPhoto.imageUrl}
                    alt={secondaryPhoto.altText}
                    fill
                    sizes="96px"
                    className="mono-plate object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--ink-light-muted)]">
                    Featured · {secondaryPhoto.categoryName}
                  </p>
                  <p className="mt-1 truncate font-display text-lg text-[var(--ink-light)]">
                    {secondaryPhoto.title}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[var(--ink-light-muted)]">
                    {secondaryPhoto.location} · {secondaryPhoto.year}
                  </p>
                </div>
              </motion.button>
            )}
          </motion.div>

          {/* Lead Portrait Frame with Shutter Reveal */}
          <div className="lg:col-span-5">
            {leadPhoto && (
              <motion.button
                type="button"
                onClick={() => onInspectPhoto(leadPhoto)}
                initial={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0.5 }}
                animate={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }}
                transition={{ delay: 0.18, duration: 1.15, ease: EASE_OUT_EXPO }}
                className="group relative block w-full overflow-hidden border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] text-left"
              >
                <motion.div style={{ y: heroImageY }} className="relative aspect-[4/5] w-full overflow-hidden">
                  <Image
                    src={leadPhoto.imageUrl}
                    alt={leadPhoto.altText}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="mono-plate object-cover transition-transform duration-1000 group-hover:scale-[1.03]"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[oklch(0.11_0.005_75/0.8)] via-transparent to-transparent" />
                </motion.div>

                <div className="flex items-center justify-between border-t border-[var(--line-dark)] px-4 py-3.5">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--ink-light-muted)]">
                      Plate 01 · {leadPhoto.categoryName}
                    </p>
                    <p className="mt-0.5 font-display text-lg text-[var(--ink-light)]">
                      {leadPhoto.title}
                    </p>
                  </div>
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[var(--ink-light-muted)] group-hover:text-[var(--ink-light)]">
                    Inspect
                  </span>
                </div>
              </motion.button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
