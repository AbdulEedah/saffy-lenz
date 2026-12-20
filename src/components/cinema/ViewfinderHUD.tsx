"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/MotionPrimitives";
import { CHAPTERS, useActiveChapter } from "@/components/cinema/sections";
import { useIntro } from "@/components/cinema/IntroContext";
import { haptic } from "@/lib/haptics";

const BRACKET = "absolute h-3.5 w-3.5 border-[var(--ink-light)]";

/**
 * The whole site seen through a camera viewfinder: corner brackets, a live exposure readout
 * driven by scroll, and an autofocus "lock" with a soft exposure blink every time a new chapter
 * passes the centre line.
 */
export function ViewfinderHUD() {
  const { ready } = useIntro();
  const reduced = useReducedMotion();
  const chapter = useActiveChapter();
  const lastChapter = useRef(chapter);

  const { scrollYProgress } = useScroll();
  const aperture = useTransform(scrollYProgress, (p) => `f/${(1.4 + p * 8.2).toFixed(1)}`);
  const iso = useTransform(scrollYProgress, (p) => `ISO ${Math.round((100 + p * 3100) / 100) * 100}`);
  const frame = useTransform(scrollYProgress, (p) => String(Math.round(p * 35) + 1).padStart(2, "0"));

  // Haptic tick when a new chapter locks in (the visual blink is keyed on `chapter` below).
  useEffect(() => {
    if (!ready || lastChapter.current === chapter) return;
    lastChapter.current = chapter;
    haptic(10);
  }, [chapter, ready]);

  if (!ready) return null;

  const index = CHAPTERS.findIndex((c) => c.id === chapter);
  const label = CHAPTERS[index]?.label ?? "";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[45] text-[var(--ink-light)] mix-blend-difference">
      {/* Corner brackets */}
      <div className="absolute inset-x-3 top-[4.5rem] bottom-[4.75rem] md:bottom-5">
        <span className={`${BRACKET} left-0 top-0 border-l border-t`} />
        <span className={`${BRACKET} right-0 top-0 border-r border-t`} />
        <span className={`${BRACKET} bottom-0 left-0 border-b border-l`} />
        <span className={`${BRACKET} bottom-0 right-0 border-b border-r`} />

      </div>

      {/* Exposure readout lives in the header's bottom margin so it never covers page content */}
      <div className="absolute inset-x-4 top-[3.3rem] flex items-center justify-between text-[8.5px] font-medium uppercase tracking-[0.2em] tabular-nums opacity-75 md:top-[3.45rem]">
        <div className="flex items-center gap-2">
          <motion.span
            className="inline-block h-1.5 w-1.5 rounded-full bg-current"
            animate={reduced ? undefined : { opacity: [1, 0.2, 1] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
          <span>
            Fr <motion.span>{frame}</motion.span>
          </span>
        </div>
        <div className="flex gap-3">
          <motion.span>{aperture}</motion.span>
          <motion.span>{iso}</motion.span>
        </div>
      </div>

      {/* Autofocus crosshair: pulses and re-locks on every chapter change */}
      <motion.div
        key={chapter}
        className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2"
        initial={reduced ? false : { scale: 1.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 0.28 }}
        transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
      >
        <span className="absolute left-1/2 top-0 h-2 w-px -translate-x-1/2 bg-current" />
        <span className="absolute bottom-0 left-1/2 h-2 w-px -translate-x-1/2 bg-current" />
        <span className="absolute left-0 top-1/2 h-px w-2 -translate-y-1/2 bg-current" />
        <span className="absolute right-0 top-1/2 h-px w-2 -translate-y-1/2 bg-current" />
      </motion.div>

      {/* Chapter title card that blinks in on lock, then fades */}
      {!reduced && (
        <AnimatePresence>
          <motion.div
            key={chapter}
            className="absolute inset-x-0 bottom-[8.25rem] flex flex-col items-center md:bottom-16"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: [0, 1, 1, 0], y: [10, 0, 0, -6] }}
            transition={{ duration: 1.7, times: [0, 0.18, 0.7, 1], ease: "easeOut" }}
          >
            <span className="text-[9px] uppercase tracking-[0.4em] opacity-70">
              {String(index + 1).padStart(2, "0")} / {String(CHAPTERS.length).padStart(2, "0")}
            </span>
            <span className="mt-1 font-display text-lg uppercase tracking-[0.3em]">{label}</span>
          </motion.div>
        </AnimatePresence>
      )}

      {/* Soft exposure blink; kept very low-amplitude so it is never harsh */}
      {!reduced && (
        <motion.div
          key={`blink-${chapter}`}
          className="absolute inset-0 bg-[var(--ink-light)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.07, 0] }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      )}
    </div>
  );
}
