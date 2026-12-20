"use client";

import { useEffect, useState } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";

/**
 * Desktop-only lens cursor: a thin ring trails the mouse and swells over anything clickable.
 * Rendered only for fine pointers (never on phones) and never for reduced motion. The native
 * cursor stays visible, so this is decoration and never hides a control.
 */
export function CursorLens() {
  const reduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [hot, setHot] = useState(false);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const sx = useSpring(x, { stiffness: 380, damping: 32, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 380, damping: 32, mass: 0.4 });

  useEffect(() => {
    const mq = window.matchMedia("(pointer: fine) and (hover: hover)");
    const sync = () => setEnabled(mq.matches);
    const t = window.setTimeout(sync, 0);
    mq.addEventListener("change", sync);
    return () => {
      window.clearTimeout(t);
      mq.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled || reduced) return;
    const move = (e: PointerEvent) => {
      x.set(e.clientX);
      y.set(e.clientY);
      const target = e.target as Element | null;
      setHot(Boolean(target?.closest("a, button, [role='button'], input, textarea, select, label")));
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, [enabled, reduced, x, y]);

  if (!enabled || reduced) return null;

  return (
    <motion.div
      aria-hidden="true"
      style={{ x: sx, y: sy }}
      className="pointer-events-none fixed left-0 top-0 z-[60] mix-blend-difference"
    >
      <motion.div
        animate={{ scale: hot ? 2.1 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 22 }}
        className="-ml-4 -mt-4 flex h-8 w-8 items-center justify-center rounded-full border border-white/80"
      >
        <span className="h-1 w-1 rounded-full bg-white" />
      </motion.div>
    </motion.div>
  );
}
