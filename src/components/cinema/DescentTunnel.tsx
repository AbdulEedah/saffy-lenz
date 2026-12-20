"use client";

import { useRef, type PointerEvent } from "react";
import Image from "next/image";
import { useContent } from "@/components/content/ContentProvider";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useScrollMap } from "@/components/cinema/useScrollMap";
import type { Photo } from "@/types/portfolio";

const FRAME_COUNT = 6;
const WINDOW = 0.36; // how much of the scroll each frame spends flying at the camera

// Where each frame sits off the optical axis, so they spiral past the viewer instead of stacking.
const LAYOUT: Array<{ x: string; y: string; rotate: number }> = [
  { x: "-20vw", y: "-14svh", rotate: -5 },
  { x: "22vw", y: "9svh", rotate: 4 },
  { x: "-6vw", y: "17svh", rotate: -2 },
  { x: "17vw", y: "-19svh", rotate: 6 },
  { x: "-24vw", y: "4svh", rotate: -7 },
  { x: "4vw", y: "-5svh", rotate: 1 },
];

function TunnelFrame({
  photo,
  index,
  total,
  progress,
}: {
  photo: Photo;
  index: number;
  total: number;
  progress: MotionValue<number>;
}) {
  const spec = LAYOUT[index % LAYOUT.length];
  const start = 0.05 + (index * 0.66) / total;
  const end = start + WINDOW;

  const z = useScrollMap(progress, [start, end], [-2300, 650]);
  const opacity = useScrollMap(progress, [start, start + 0.07, end - 0.1, end], [0, 1, 1, 0]);
  const rotateZ = useScrollMap(progress, [start, end], [spec.rotate, spec.rotate * 0.15]);

  return (
    <motion.div
      className="col-start-1 row-start-1 w-[56vw] max-w-[330px] will-change-transform"
      style={{ x: spec.x, y: spec.y, z, opacity, rotateZ }}
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden border border-[var(--ink-light)]/40 bg-[var(--bg-obsidian-2)] shadow-[0_30px_80px_rgba(0,0,0,0.6)]">
        <Image
          src={photo.imageUrl}
          alt=""
          fill
          sizes="(max-width: 768px) 60vw, 330px"
          className="mono-plate object-cover"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[oklch(0.11_0.005_75/0.55)] via-transparent to-transparent" />
        <span className="absolute left-2.5 top-2.5 text-[9px] font-medium uppercase tracking-[0.24em] text-[var(--ink-light)] tabular-nums">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
    </motion.div>
  );
}

/**
 * A pinned, scroll-driven dive through the portfolio: frames rush out of the dark toward the
 * viewer in 3D while the headline swells past the camera. On a phone, dragging a finger across
 * the stage steers the vanishing point. Every property animated is transform or opacity.
 */
export function DescentTunnel({ photos }: { photos: Photo[] }) {
  const t = useContent();
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const frames = photos.slice(0, FRAME_COUNT);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  // Finger / cursor steers the vanishing point.
  const aimX = useMotionValue(50);
  const aimY = useMotionValue(50);
  const smoothX = useSpring(aimX, { stiffness: 90, damping: 18 });
  const smoothY = useSpring(aimY, { stiffness: 90, damping: 18 });
  const perspectiveOrigin = useMotionTemplate`${smoothX}% ${smoothY}%`;

  const aim = (e: PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    aimX.set(((e.clientX - rect.left) / rect.width) * 100);
    aimY.set(((e.clientY - rect.top) / rect.height) * 100);
  };
  const recentre = () => {
    aimX.set(50);
    aimY.set(50);
  };

  const titleScale = useScrollMap(scrollYProgress, [0, 0.3], [1, 3.2]);
  const titleOpacity = useScrollMap(scrollYProgress, [0, 0.08, 0.22, 0.3], [1, 1, 0.6, 0]);
  const endOpacity = useScrollMap(scrollYProgress, [0.84, 0.95], [0, 1]);
  const endY = useScrollMap(scrollYProgress, [0.84, 0.95], ["30%", "0%"]);
  const hintOpacity = useScrollMap(scrollYProgress, [0, 0.06], [1, 0]);
  const depth = useScrollMap(scrollYProgress, [0, 1], [0, 1]);
  const depthLabel = useTransform(scrollYProgress, (p) => `${String(Math.round(p * 100)).padStart(3, "0")}`);

  if (reduced || frames.length === 0) return null;

  return (
    <section
      id="descent"
      ref={sectionRef}
      aria-label="Descent through the portfolio"
      className="relative h-[340svh] bg-[var(--bg-obsidian)] text-[var(--ink-light)]"
    >
      <div
        className="sticky top-0 h-svh w-full overflow-hidden"
        style={{ touchAction: "pan-y" }}
        onPointerMove={aim}
        onPointerLeave={recentre}
        onPointerUp={recentre}
        onPointerCancel={recentre}
      >
        {/* Frames fly out of the dark toward the lens */}
        <motion.div
          className="absolute inset-0 grid place-items-center"
          style={{ perspective: 900, perspectiveOrigin, transformStyle: "preserve-3d" }}
        >
          {frames.map((photo, i) => (
            <TunnelFrame key={photo.id} photo={photo} index={i} total={frames.length} progress={scrollYProgress} />
          ))}
        </motion.div>

        {/* Headline swells past the camera and is gone */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center mix-blend-difference"
          style={{ scale: titleScale, opacity: titleOpacity }}
        >
          <p className="text-[10px] uppercase tracking-[0.4em]">{t("descent.chapter")}</p>
          <p className="mt-3 font-display text-[clamp(2.6rem,13vw,8rem)] leading-[0.9] tracking-[-0.03em]">
            {t("descent.title1")}
            <br />
            <span className="italic font-normal">{t("descent.title2")}</span>
          </p>
        </motion.div>

        {/* Landing line once the last frame has passed */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center mix-blend-difference"
          style={{ opacity: endOpacity, y: endY }}
        >
          <p className="font-display text-[clamp(2.2rem,10vw,6rem)] italic leading-none tracking-tight">{t("descent.endTitle")}</p>
          <p className="mt-4 text-[10px] uppercase tracking-[0.34em]">{t("descent.endHint")}</p>
        </motion.div>

        {/* Scroll hint, then a live depth gauge */}
        <motion.p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-24 text-center text-[10px] uppercase tracking-[0.34em] text-[var(--ink-light-muted)] md:bottom-10"
          style={{ opacity: hintOpacity }}
        >
          {t("descent.scrollHint")}
        </motion.p>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-24 right-5 flex items-end gap-2 text-[9px] uppercase tracking-[0.24em] text-[var(--ink-light-muted)] tabular-nums md:bottom-10"
        >
          <span>
            Depth <motion.span>{depthLabel}</motion.span>
          </span>
          <div className="h-16 w-px origin-bottom bg-[var(--line-dark)]">
            <motion.div className="h-16 w-px origin-bottom bg-[var(--ink-light)]" style={{ scaleY: depth }} />
          </div>
        </div>
      </div>
    </section>
  );
}
