"use client";

import { useRef, type PointerEvent, type ReactNode } from "react";
import {
  MotionConfig,
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.85, ease: EASE_OUT_EXPO }}>
      {children}
    </MotionConfig>
  );
}

/**
 * Hairline scroll-progress indicator pinned to the top viewport edge.
 */
export function ScrollProgressRule() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-50 h-[2px] origin-left bg-[var(--ink-light)] mix-blend-difference pointer-events-none"
      style={{ scaleX }}
    />
  );
}

/**
 * Split-mask line reveal for dramatic editorial headlines.
 */
export function KineticLine({
  children,
  delay = 0,
  className = "",
  play,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  /** When provided, the line is driven by this flag instead of by scrolling into view. */
  play?: boolean;
}) {
  const trigger =
    play === undefined
      ? { whileInView: { y: "0%", opacity: 1 }, viewport: { once: true, amount: 0.25 } }
      : { animate: play ? { y: "0%", opacity: 1 } : { y: "108%", opacity: 0.2 } };

  return (
    <span className={`block overflow-hidden ${className}`}>
      <motion.span
        className="block"
        initial={{ y: "108%", opacity: 0.2 }}
        {...trigger}
        transition={{ duration: 0.95, delay, ease: EASE_OUT_EXPO }}
      >
        {children}
      </motion.span>
    </span>
  );
}

/**
 * Darkroom aperture clip-path reveal for photography frames and panels.
 */
export function ShutterReveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ clipPath: "inset(14% 0% 0% 0%)", opacity: 0, y: 24 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 1.0, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-velocity reactive monochrome ticker: glides smoothly and accelerates
 * or reverses direction dynamically as the user scrolls.
 */
export function KineticMarquee({ items }: { items: string[] }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 350 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 3.5], { clamp: false });
  const directionFactor = useRef(1);

  useAnimationFrame((_time, delta) => {
    const v = velocityFactor.get();
    if (v < -0.05) directionFactor.current = -1;
    else if (v > 0.05) directionFactor.current = 1;

    let moveBy = directionFactor.current * -3.2 * (delta / 1000);
    moveBy += directionFactor.current * -Math.abs(v) * (delta / 1000) * 1.6;

    let next = baseX.get() + moveBy;
    if (next <= -33.3333) next += 33.3333;
    if (next > 0) next -= 33.3333;
    baseX.set(next);
  });

  const x = useTransform(baseX, (val) => `${val}%`);
  const track = [...items, ...items, ...items];

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-[var(--line-dark)] bg-[var(--bg-obsidian)] py-4 select-none"
    >
      <motion.div
        style={{ x }}
        className="flex w-max items-center gap-8 whitespace-nowrap text-[11px] uppercase tracking-[0.28em] text-[var(--ink-light-muted)] will-change-transform"
      >
        {track.map((item, idx) => (
          <span key={`${item}-${idx}`} className="flex items-center gap-8">
            <span>{item}</span>
            <span className="inline-block h-1 w-1 rounded-full bg-[var(--ink-light-muted)] opacity-60" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/**
 * Interactive magnetic CTA wrapper that responds live to pointer proximity.
 */
export function MagneticWrap({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20 });
  const springY = useSpring(y, { stiffness: 260, damping: 20 });

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
    const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
    x.set(dx);
    y.set(dy);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      onPointerMove={handleMove}
      onPointerLeave={reset}
      style={{ x: springX, y: springY }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}

/**
 * Subtle GPU-composited darkroom film texture layer.
 */
export function FilmGrainOverlay() {
  return <div aria-hidden="true" className="film-grain pointer-events-none fixed inset-0 z-40" />;
}
