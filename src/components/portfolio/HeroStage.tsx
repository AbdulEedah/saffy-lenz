"use client";

import { useRef, type PointerEvent } from "react";
import Image from "next/image";
import { motion, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowDownRight, Sparkles } from "lucide-react";
import { EASE_OUT_EXPO, KineticLine, MagneticWrap } from "@/components/motion/MotionPrimitives";
import { useIntro } from "@/components/cinema/IntroContext";
import { useScrollMap } from "@/components/cinema/useScrollMap";
import { useContent } from "@/components/content/ContentProvider";
import { haptic } from "@/lib/haptics";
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

  // Giant ghost wordmark that swells and dissolves as you leave the hero
  const ghostScale = useScrollMap(scrollYProgress, [0, 1], [1, 1.5]);
  const ghostOpacity = useScrollMap(scrollYProgress, [0, 0.8], [1, 0]);
  const ghostY = useScrollMap(scrollYProgress, [0, 1], ["0%", "-12%"]);

  const { ready } = useIntro();
  const t = useContent();
  const reduced = useReducedMotion();
  const show = (delay: number, y = 18) => ({
    initial: { opacity: 0, y },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y },
    transition: { delay, duration: 0.85, ease: EASE_OUT_EXPO },
  });

  // "Safelight": a soft light that follows a finger or cursor across the lead plate
  const lightX = useMotionValue(0);
  const lightY = useMotionValue(0);
  const smoothLightX = useSpring(lightX, { stiffness: 220, damping: 26 });
  const smoothLightY = useSpring(lightY, { stiffness: 220, damping: 26 });
  const lightOpacity = useMotionValue(0);
  const smoothLightOpacity = useSpring(lightOpacity, { stiffness: 160, damping: 22 });
  const tiltX = useMotionValue(0);
  const tiltY = useMotionValue(0);
  const smoothTiltX = useSpring(tiltX, { stiffness: 160, damping: 20 });
  const smoothTiltY = useSpring(tiltY, { stiffness: 160, damping: 20 });

  const moveLight = (e: PointerEvent<HTMLElement>) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;
    lightX.set(px);
    lightY.set(py);
    lightOpacity.set(1);
    tiltY.set((px / rect.width - 0.5) * 9);
    tiltX.set((0.5 - py / rect.height) * 9);
  };
  const dimLight = () => {
    lightOpacity.set(0);
    tiltX.set(0);
    tiltY.set(0);
  };

  return (
    <section
      id="top"
      ref={containerRef}
      className="relative min-h-[94svh] overflow-hidden bg-[var(--bg-obsidian)] pt-24 pb-14 text-[var(--ink-light)] md:pt-32 md:pb-24"
    >
      <motion.div
        aria-hidden="true"
        style={{ scale: ghostScale, opacity: ghostOpacity, y: ghostY }}
        className="pointer-events-none absolute inset-x-0 top-[34%] z-0 select-none text-center font-display text-[30vw] leading-none tracking-[-0.05em] text-transparent [-webkit-text-stroke:1.5px_oklch(0.36_0.004_75)] md:bottom-[-6%] md:top-auto md:text-[clamp(9rem,46vw,34rem)] md:[-webkit-text-stroke:1px_var(--line-dark)]"
      >
        SAFFY
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        {/* Eyebrow */}
        <motion.div
          {...show(0, 12)}
          className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line-dark)] pb-4 text-[11px] uppercase tracking-[0.24em] text-[var(--ink-light-muted)]"
        >
          <span>{t("hero.eyebrow")}</span>
          <span>{t("contact.location")}</span>
        </motion.div>

        {/* Main Asymmetric Stage */}
        <div className="mt-8 grid items-end gap-10 lg:mt-12 lg:grid-cols-12 lg:gap-8">
          <motion.div style={{ y: textY }} className="lg:col-span-7">
            <h1 className="font-display text-[clamp(3rem,12.5vw,7.75rem)] leading-[0.9] tracking-[-0.03em]">
              <KineticLine play={ready} delay={0.05}>{t("hero.line1")}</KineticLine>
              <KineticLine play={ready} delay={0.14} className="italic font-normal text-[var(--ink-light-muted)]">
                {t("hero.line2")}
              </KineticLine>
              <KineticLine play={ready} delay={0.22}>{t("hero.line3")}</KineticLine>
            </h1>

            <motion.p
              {...show(0.42)}
              className="mt-6 max-w-lg text-sm leading-relaxed text-[var(--ink-light-muted)] sm:text-base"
            >
              {t("hero.intro")}
            </motion.p>

            <motion.div
              {...show(0.54)}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <MagneticWrap>
                <a
                  href="#stage-3d"
                  className="inline-flex items-center gap-2 bg-[var(--ink-light)] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--bg-obsidian)] transition-transform active:scale-[0.98] hover:opacity-90"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {t("hero.cta1")}
                </a>
              </MagneticWrap>
              <MagneticWrap>
                <a
                  href="#booking"
                  className="inline-flex items-center gap-2 border border-[var(--line-dark)] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-light)] transition-colors hover:border-[var(--ink-light)]"
                >
                  {t("hero.cta2")}
                  <ArrowDownRight className="h-3.5 w-3.5" />
                </a>
              </MagneticWrap>
            </motion.div>

            {/* Secondary floating plate on desktop, compact strip on mobile */}
            {secondaryPhoto && (
              <motion.button
                type="button"
                onClick={() => onInspectPhoto(secondaryPhoto)}
                style={{ y: secondaryImageY }}
                initial={{ opacity: 0, clipPath: "inset(18% 0% 0% 0%)" }}
                animate={ready ? { opacity: 1, clipPath: "inset(0% 0% 0% 0%)" } : { opacity: 0, clipPath: "inset(18% 0% 0% 0%)" }}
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
                onClick={() => {
                  haptic(12);
                  onInspectPhoto(leadPhoto);
                }}
                onPointerDown={moveLight}
                onPointerMove={moveLight}
                onPointerUp={dimLight}
                onPointerLeave={dimLight}
                onPointerCancel={dimLight}
                initial={{ clipPath: "inset(100% 0% 0% 0%)", opacity: 0.5 }}
                animate={ready ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 } : { clipPath: "inset(100% 0% 0% 0%)", opacity: 0.5 }}
                transition={{ delay: 0.18, duration: 1.15, ease: EASE_OUT_EXPO }}
                style={{ rotateX: smoothTiltX, rotateY: smoothTiltY, transformPerspective: 900 }}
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

                  {/* Safelight follows the finger */}
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 aspect-square w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-overlay"
                    style={{
                      x: smoothLightX,
                      y: smoothLightY,
                      opacity: smoothLightOpacity,
                      background: "radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.35) 38%, transparent 68%)",
                    }}
                  />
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
