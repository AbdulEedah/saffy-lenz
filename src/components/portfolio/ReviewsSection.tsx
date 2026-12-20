"use client";

import { useState } from "react";
import { useContent } from "@/components/content/ContentProvider";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Star } from "lucide-react";
import { EASE_OUT_EXPO, KineticLine } from "@/components/motion/MotionPrimitives";
import type { Review } from "@/types/portfolio";

export function ReviewsSection({ reviews }: { reviews: Review[] }) {
  const t = useContent();
  const [activeIndex, setActiveIndex] = useState(0);

  if (reviews.length === 0) return null;

  const safeIndex = ((activeIndex % reviews.length) + reviews.length) % reviews.length;
  const active = reviews[safeIndex];

  const handleNext = () => setActiveIndex((prev) => (prev + 1) % reviews.length);
  const handlePrev = () => setActiveIndex((prev) => (prev - 1 + reviews.length) % reviews.length);

  return (
    <section
      id="reviews"
      className="border-t border-[var(--line-light)] bg-[var(--bg-paper-2)] py-20 text-[var(--ink-dark)] md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col justify-between gap-6 border-b border-[var(--line-light)] pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--ink-dark-muted)]">
              Archive 04 · Client Words
            </p>
            <h2 className="mt-3 font-display text-[clamp(2rem,7vw,4.25rem)] leading-[0.95] tracking-tight">
              <KineticLine>{t("reviews.title")}</KineticLine>
            </h2>
          </div>

          <div className="flex items-center justify-between gap-4 md:justify-end">
            <span className="text-xs uppercase tracking-[0.2em] text-[var(--ink-dark-muted)] tabular-nums">
              {String(safeIndex + 1).padStart(2, "0")} / {String(reviews.length).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous client review"
                className="flex h-11 w-11 items-center justify-center border border-[var(--line-light)] bg-[var(--bg-paper)] transition-colors hover:border-[var(--ink-dark)]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next client review"
                className="flex h-11 w-11 items-center justify-center border border-[var(--line-light)] bg-[var(--bg-paper)] transition-colors hover:border-[var(--ink-dark)]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* Primary Pull-Quote Stage */}
          <div className="lg:col-span-8">
            <AnimatePresence mode="wait">
              <motion.blockquote
                key={active.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
                className="border border-[var(--line-light)] bg-[var(--bg-paper)] p-6 sm:p-10"
              >
                <div className="flex items-center justify-between gap-4 border-b border-[var(--line-light)] pb-4">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-[var(--ink-dark-muted)]">
                    {active.categorySlug} Commission
                  </span>
                  <div className="flex items-center gap-1" aria-label={`${active.rating} out of 5 stars`}>
                    {Array.from({ length: active.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-3.5 w-3.5 fill-[var(--ink-dark)] text-[var(--ink-dark)]"
                      />
                    ))}
                  </div>
                </div>

                <p className="mt-6 font-display text-2xl italic leading-snug tracking-tight text-[var(--ink-dark)] sm:text-3xl md:text-4xl">
                  &ldquo;{active.quote}&rdquo;
                </p>

                <footer className="mt-8 flex flex-col justify-between gap-2 border-t border-[var(--line-light)] pt-5 sm:flex-row sm:items-end">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--ink-dark)]">
                      {active.clientName}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--ink-dark-muted)]">{active.clientRole}</p>
                  </div>
                  {active.projectTitle && (
                    <p className="text-xs uppercase tracking-[0.16em] text-[var(--ink-dark-muted)]">
                      {active.projectTitle}
                    </p>
                  )}
                </footer>
              </motion.blockquote>
            </AnimatePresence>
          </div>

          {/* Client Index Selector */}
          <div className="flex flex-col justify-between gap-3 lg:col-span-4">
            {reviews.map((rev, idx) => {
              const selected = idx === safeIndex;
              return (
                <button
                  key={rev.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`flex w-full items-center justify-between gap-3 border px-4 py-4 text-left transition-colors ${
                    selected
                      ? "border-[var(--ink-dark)] bg-[var(--bg-obsidian)] text-[var(--ink-light)]"
                      : "border-[var(--line-light)] bg-[var(--bg-paper)] text-[var(--ink-dark)] hover:border-[var(--ink-dark)]"
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold uppercase tracking-[0.16em]">
                      {rev.clientName}
                    </p>
                    <p
                      className={`mt-1 truncate text-xs ${
                        selected ? "text-[var(--ink-light-muted)]" : "text-[var(--ink-dark-muted)]"
                      }`}
                    >
                      {rev.projectTitle || rev.clientRole}
                    </p>
                  </div>
                  <span className="shrink-0 text-[10px] uppercase tracking-[0.2em] tabular-nums opacity-75">
                    0{idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
