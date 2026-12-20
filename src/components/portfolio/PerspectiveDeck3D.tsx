"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "motion/react";
import { ArrowLeft, ArrowRight, Expand } from "lucide-react";
import { KineticLine } from "@/components/motion/MotionPrimitives";
import { haptic } from "@/lib/haptics";
import { useContent } from "@/components/content/ContentProvider";
import type { Photo } from "@/types/portfolio";

/** How much page scroll (in viewport heights) it takes to glide from one plate to the next. */
const SCROLL_PER_PLATE_SVH = 60;

function DeckCard({
  photo,
  index,
  position,
  isCenter,
  onActivate,
}: {
  photo: Photo;
  index: number;
  /** Continuous deck position: 0 = first plate centred, 1 = second plate centred, and so on. */
  position: MotionValue<number>;
  isCenter: boolean;
  onActivate: () => void;
}) {
  const x = useTransform(position, (p) => `${(index - p) * 58}%`);
  const z = useTransform(position, (p) => -Math.min(Math.abs(index - p), 2.6) * 150);
  const rotateY = useTransform(position, (p) => Math.max(-2.6, Math.min(2.6, index - p)) * -20);
  const scale = useTransform(position, (p) => Math.max(0.76, 1 - Math.abs(index - p) * 0.13));
  const opacity = useTransform(position, (p) => {
    const a = Math.abs(index - p);
    return a <= 2 ? Math.max(0.28, 1 - a * 0.36) : Math.max(0, (0.28 * (2.6 - a)) / 0.6);
  });
  const zIndex = useTransform(position, (p) => Math.round(20 - Math.abs(index - p) * 2));
  const pointerEvents = useTransform(position, (p) => (Math.abs(index - p) > 2.4 ? "none" : "auto"));

  return (
    <motion.div
      onClick={onActivate}
      style={{
        x,
        z,
        rotateY,
        scale,
        opacity,
        zIndex,
        pointerEvents,
        transformStyle: "preserve-3d",
        width: "min(72vw, 390px, calc(var(--stage-h) * 0.78 - 50px))",
      }}
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
    >
      <div
        className={`group relative overflow-hidden border bg-[var(--bg-obsidian-2)] transition-colors ${
          isCenter ? "border-[var(--ink-light)]/75" : "border-[var(--line-dark)]"
        }`}
      >
        <div className="relative aspect-[4/5] w-full overflow-hidden">
          <Image
            src={photo.imageUrl}
            alt={photo.altText}
            fill
            sizes="(max-width: 768px) 72vw, 400px"
            className="mono-plate pointer-events-none object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[oklch(0.11_0.005_75/0.85)] via-transparent to-transparent" />

          {isCenter && (
            <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center border border-[var(--ink-light)]/40 bg-[var(--bg-obsidian)]/70 text-[var(--ink-light)] backdrop-blur-sm">
              <Expand className="h-3.5 w-3.5" />
            </div>
          )}
        </div>

        <div className="flex items-end justify-between gap-3 border-t border-[var(--line-dark)] px-3.5 py-3">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[var(--ink-light-muted)]">
              {photo.categoryName} · {photo.year}
            </p>
            <p className="mt-1 truncate font-display text-base text-[var(--ink-light)]">{photo.title}</p>
          </div>
          <span className="shrink-0 text-[10px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]">
            {photo.location}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Pinned horizontal gallery. The section is several screens tall and its stage sticks to the
 * viewport: scrolling glides the plates sideways through the 3D deck, and once the last plate is
 * centred the stage releases and the page carries on scrolling vertically. Scroll position is the
 * single source of truth, so the arrows, swipes and taps just scroll the page to the right spot.
 */
export function PerspectiveDeck3D({
  photos,
  onInspectPhoto,
}: {
  photos: Photo[];
  onInspectPhoto: (photo: Photo) => void;
}) {
  const t = useContent();
  const count = photos.length;
  const lastIndex = Math.max(count - 1, 1);
  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  // Function-form transforms keep this on the exact JS path (see useScrollMap for why).
  const rawPosition = useTransform(scrollYProgress, (p) => Math.min(Math.max(p, 0), 1) * lastIndex);
  const smoothPosition = useSpring(rawPosition, { stiffness: 130, damping: 26, mass: 0.5, restDelta: 0.001 });
  const position = reduced ? rawPosition : smoothPosition;
  const progressBar = useTransform(scrollYProgress, (p) => Math.min(Math.max(p, 0), 1));

  useMotionValueEvent(position, "change", (value) => {
    const next = Math.round(Math.min(Math.max(value, 0), count - 1));
    setActiveIndex((prev) => {
      if (prev === next) return prev;
      haptic(8);
      return next;
    });
  });

  if (count === 0) return null;

  const activePhoto = photos[Math.min(activeIndex, count - 1)];

  /** Scrolls the page so plate `index` sits centred in the pinned stage. */
  const goTo = (index: number) => {
    const el = stageRef.current;
    if (!el) return;
    const clamped = Math.min(Math.max(index, 0), count - 1);
    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: sectionTop + (clamped / lastIndex) * travel, behavior: "smooth" });
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.x < -45 || info.velocity.x < -300) goTo(activeIndex + 1);
    else if (info.offset.x > 45 || info.velocity.x > 300) goTo(activeIndex - 1);
  };

  return (
    <section
      id="stage-3d"
      ref={stageRef}
      aria-label="Interactive 3D folio"
      className="relative bg-[var(--bg-obsidian)] text-[var(--ink-light)]"
      style={{ height: `${100 + (count - 1) * SCROLL_PER_PLATE_SVH}svh` }}
    >
      <div className="sticky top-0 flex h-svh flex-col justify-center overflow-hidden pb-[5.25rem] pt-[4.5rem] md:pb-8">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col justify-between gap-3 border-b border-[var(--line-dark)] pb-4 md:flex-row md:items-end">
            <div>
              <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--ink-light-muted)]">
                {t("deck.eyebrow")}
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.7rem,6.4vw,3.6rem)] leading-[0.95] tracking-tight">
                <KineticLine>{t("deck.title")}</KineticLine>
              </h2>
            </div>

            <div className="flex items-center justify-between gap-4 md:justify-end">
              <span className="text-xs uppercase tracking-[0.22em] text-[var(--ink-light-muted)] tabular-nums">
                {String(activeIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => goTo(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  aria-label="Previous 3D plate"
                  className="flex h-11 w-11 items-center justify-center border border-[var(--line-dark)] transition-colors hover:border-[var(--ink-light)] hover:bg-[var(--ink-light)] hover:text-[var(--bg-obsidian)] disabled:opacity-30 disabled:hover:border-[var(--line-dark)] disabled:hover:bg-transparent disabled:hover:text-inherit"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => goTo(activeIndex + 1)}
                  disabled={activeIndex === count - 1}
                  aria-label="Next 3D plate"
                  className="flex h-11 w-11 items-center justify-center border border-[var(--line-dark)] transition-colors hover:border-[var(--ink-light)] hover:bg-[var(--ink-light)] hover:text-[var(--bg-obsidian)] disabled:opacity-30 disabled:hover:border-[var(--line-dark)] disabled:hover:bg-transparent disabled:hover:text-inherit"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* 3D perspective stage: the plates slide sideways as the page scrolls */}
          <div
            className="relative mt-5 w-full select-none"
            style={
              {
                "--stage-h": "min(50svh, 580px)",
                height: "var(--stage-h)",
                perspective: 1200,
              } as React.CSSProperties
            }
          >
            <motion.div
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={handleDragEnd}
              className="relative h-full w-full cursor-grab active:cursor-grabbing"
              style={{ transformStyle: "preserve-3d" }}
            >
              {photos.map((photo, idx) => (
                <DeckCard
                  key={photo.id}
                  photo={photo}
                  index={idx}
                  position={position}
                  isCenter={idx === activeIndex}
                  onActivate={() => (idx === activeIndex ? onInspectPhoto(photo) : goTo(idx))}
                />
              ))}
            </motion.div>
          </div>

          {/* Scroll progress through the plates */}
          <div aria-hidden="true" className="mt-4 h-px w-full bg-[var(--line-dark)]">
            <motion.div className="h-px origin-left bg-[var(--ink-light)]" style={{ scaleX: progressBar }} />
          </div>

          {/* Active plate editorial strip */}
          <div className="mt-3 flex items-center justify-between gap-4">
            <p className="line-clamp-2 max-w-xl text-sm text-[var(--ink-light-muted)]">{activePhoto.caption}</p>
            <button
              type="button"
              onClick={() => onInspectPhoto(activePhoto)}
              className="shrink-0 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-light)] underline underline-offset-4"
            >
              Open Full Plate
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
