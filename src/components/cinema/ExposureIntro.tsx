"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { EASE_OUT_EXPO } from "@/components/motion/MotionPrimitives";
import { useIntro } from "@/components/cinema/IntroContext";
import { haptic } from "@/lib/haptics";

const SESSION_KEY = "saffy:intro-seen";
const COUNT_SECONDS = 1.9;
const CLICK_AT_MS = 2500;
const OPEN_MS = 1150;
const WORDMARK = "SAFFY".split("");

type Phase = "loading" | "open" | "done";

/**
 * The opening sequence: a film-roll counter races to 100, the wordmark develops, the shutter
 * CLICKS (flash + haptic), and two blades part to reveal the site while the hero choreography starts.
 * Plays once per browser session. Tap anywhere to skip. Skipped entirely for reduced-motion users.
 */
export function ExposureIntro() {
  const { setReady } = useIntro();
  const [phase, setPhase] = useState<Phase>("loading");
  const timers = useRef<number[]>([]);

  const count = useMotionValue(0);
  const countLabel = useTransform(count, (v) => String(Math.round(v)).padStart(3, "0"));
  const barScale = useTransform(count, [0, 100], [0, 1]);

  const opened = useRef(false);

  const open = () => {
    if (opened.current) return;
    opened.current = true;
    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* private mode: it simply replays next visit */
    }
    haptic([14, 40, 22]);
    setReady(true);
    setPhase("open");
    timers.current.push(window.setTimeout(() => setPhase("done"), OPEN_MS));
  };

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let seen = false;
    try {
      seen = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      /* private mode: just play it */
    }

    if (reduced || seen) {
      // Deferred a tick so the overlay unmounts from a callback rather than synchronously in the effect.
      const skip = window.setTimeout(() => {
        setPhase("done");
        setReady(true);
      }, 0);
      return () => window.clearTimeout(skip);
    }

    const controls = animate(count, 100, { duration: COUNT_SECONDS, ease: [0.65, 0, 0.35, 1] });
    timers.current.push(window.setTimeout(open, CLICK_AT_MS));

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    const pending = timers.current;
    return () => {
      controls.stop();
      pending.forEach((t) => window.clearTimeout(t));
      root.style.overflow = previousOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (phase === "done") document.documentElement.style.overflow = "";
  }, [phase]);

  if (phase === "done") return null;

  const opening = phase === "open";

  return (
    <div
        role="presentation"
        onPointerDown={open}
        className="fixed inset-0 z-[100] select-none overflow-hidden"
        style={{ pointerEvents: opening ? "none" : "auto", touchAction: "none" }}
      >
        {/* Shutter blades: the two halves part along the centre seam */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-1/2 bg-[var(--bg-obsidian)]"
          animate={{ y: opening ? "-101%" : "0%" }}
          transition={{ duration: 1.05, ease: EASE_OUT_EXPO }}
        />
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1/2 bg-[var(--bg-obsidian)]"
          animate={{ y: opening ? "101%" : "0%" }}
          transition={{ duration: 1.05, ease: EASE_OUT_EXPO }}
        />

        {/* Seam light that tears open as the blades part */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 h-px origin-center -translate-y-1/2 bg-[var(--ink-light)]"
          initial={{ scaleX: 0, opacity: 0.9 }}
          animate={opening ? { scaleX: 1, opacity: 0 } : { scaleX: [0, 0.18, 0.18], opacity: 0.9 }}
          transition={opening ? { duration: 0.7, ease: EASE_OUT_EXPO } : { duration: 1.1, delay: 0.1, ease: EASE_OUT_EXPO }}
        />

        {/* Film perforations rolling past both edges */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-6 sm:w-8"
          animate={{ opacity: opening ? 0 : 0.55 }}
        >
          <div className="film-perf h-[200%] w-full" />
        </motion.div>
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-6 sm:w-8"
          animate={{ opacity: opening ? 0 : 0.55 }}
        >
          <div className="film-perf h-[200%] w-full" />
        </motion.div>

        {/* Centre stage */}
        <motion.div
          className="absolute inset-0 flex flex-col items-center justify-center px-8 text-center text-[var(--ink-light)]"
          animate={opening ? { scale: 1.35, opacity: 0 } : { scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
        >
          <motion.p
            className="font-display text-[clamp(5rem,30vw,15rem)] leading-none tracking-[-0.04em] text-[var(--ink-light)]/90 tabular-nums"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
          >
            <motion.span>{countLabel}</motion.span>
          </motion.p>

          <h1 className="sr-only">Saffy</h1>
          <div
            aria-hidden="true"
            className="mt-4 flex overflow-hidden font-display text-[clamp(1.6rem,8vw,3.2rem)] tracking-[0.5em] pl-[0.5em]"
          >
            {WORDMARK.map((letter, i) => (
              <motion.span
                key={`${letter}-${i}`}
                className="inline-block"
                initial={{ y: "115%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.9, delay: 1.0 + i * 0.09, ease: EASE_OUT_EXPO }}
              >
                {letter}
              </motion.span>
            ))}
          </div>

          <motion.p
            className="mt-5 text-[10px] uppercase tracking-[0.34em] text-[var(--ink-light-muted)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.7, duration: 0.8 }}
          >
            Monochrome Atelier
          </motion.p>

          <div className="mt-8 h-px w-40 origin-left bg-[var(--line-dark)]">
            <motion.div className="h-px origin-left bg-[var(--ink-light)]" style={{ scaleX: barScale }} />
          </div>
        </motion.div>

        {/* Camera-back details */}
        <motion.div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 flex items-end justify-between px-10 pb-6 text-[10px] uppercase tracking-[0.28em] text-[var(--ink-light-muted)] sm:px-14"
          animate={{ opacity: opening ? 0 : 1 }}
        >
          <span>Roll 01 · 35mm</span>
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.5, 1] }} transition={{ delay: 0.6, duration: 1.6 }}>
            Tap to enter
          </motion.span>
        </motion.div>

        {/* The exposure: one soft flash at the moment of the click */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[var(--ink-light)]"
          initial={{ opacity: 0 }}
          animate={opening ? { opacity: [0, 0.42, 0] } : { opacity: 0 }}
          transition={{ duration: 0.55, ease: "easeOut" }}
        />
    </div>
  );
}
