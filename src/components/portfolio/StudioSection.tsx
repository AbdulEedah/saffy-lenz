"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";
import { KineticLine } from "@/components/motion/MotionPrimitives";
import { useContent } from "@/components/content/ContentProvider";
import { haptic } from "@/lib/haptics";

function FaqRow({ q, a, open, onToggle, id }: { q: string; a: string; open: boolean; onToggle: () => void; id: string }) {
  return (
    <div className="border-b border-[var(--line-light)]">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={`${id}-panel`}
          id={`${id}-button`}
          className="flex min-h-14 w-full items-center justify-between gap-4 py-4 text-left font-display text-lg leading-snug sm:text-xl"
        >
          {q}
          <motion.span animate={{ rotate: open ? 45 : 0 }} transition={{ duration: 0.3 }} className="shrink-0">
            <Plus className="h-5 w-5" />
          </motion.span>
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={`${id}-panel`}
            role="region"
            aria-labelledby={`${id}-button`}
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden"
          >
            <p className="max-w-2xl pb-5 text-sm leading-relaxed text-[var(--ink-dark-muted)]">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Studio credentials, the four-step process and the FAQ: the trust layer a premium commission site needs. */
export function StudioSection() {
  const t = useContent();
  const [open, setOpen] = useState<number | null>(0);
  const STATS = [1, 2, 3, 4].map((n) => ({ value: t(`method.stat${n}.value`), label: t(`method.stat${n}.label`) }));
  const STEPS = [1, 2, 3, 4].map((n) => ({ n: String(n).padStart(2, "0"), title: t(`method.step${n}.title`), body: t(`method.step${n}.body`) }));
  // A blank question hides that FAQ row.
  const FAQ_ITEMS = [1, 2, 3, 4, 5]
    .map((n) => ({ q: t(`faq.${n}.q`), a: t(`faq.${n}.a`) }))
    .filter((item) => item.q.trim() !== "");

  return (
    <section
      id="studio"
      className="border-t border-[var(--line-light)] bg-[var(--bg-paper)] py-20 text-[var(--ink-dark)] md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="border-b border-[var(--line-light)] pb-6">
          <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--ink-dark-muted)]">Archive 05 · The Method</p>
          <h2 className="mt-3 font-display text-[clamp(2rem,7vw,4.25rem)] leading-[0.95] tracking-tight">
            <KineticLine>{t("method.title")}</KineticLine>
          </h2>
        </div>

        <dl className="grid grid-cols-2 gap-px border-b border-[var(--line-light)] bg-[var(--line-light)] md:grid-cols-4">
          {STATS.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-10%" }}
              transition={{ duration: 0.7, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="bg-[var(--bg-paper)] px-3 py-8 sm:px-6"
            >
              <dd className="font-display text-[clamp(2.2rem,9vw,4rem)] leading-none tracking-tight">{s.value}</dd>
              <dt className="mt-3 text-[10px] uppercase tracking-[0.22em] text-[var(--ink-dark-muted)] sm:text-[11px]">{s.label}</dt>
            </motion.div>
          ))}
        </dl>

        <ol className="grid gap-px bg-[var(--line-light)] md:grid-cols-4">
          {STEPS.map((step, i) => (
            <motion.li
              key={step.n}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-8%" }}
              transition={{ duration: 0.75, delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="bg-[var(--bg-paper)] px-1 py-8 md:px-6"
            >
              <span className="font-display text-sm tracking-[0.2em] text-[var(--ink-dark-muted)]">{step.n}</span>
              <h3 className="mt-3 font-display text-3xl tracking-tight">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--ink-dark-muted)]">{step.body}</p>
            </motion.li>
          ))}
        </ol>

        <div className="mt-16 grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--ink-dark-muted)]">Before you enquire</p>
            <h3 className="mt-3 font-display text-4xl leading-none tracking-tight">{t("method.faqTitle")}</h3>
          </div>
          <div className="border-t border-[var(--line-light)] md:col-span-8">
            {FAQ_ITEMS.map((item, i) => (
              <FaqRow
                key={item.q}
                id={`faq-${i}`}
                q={item.q}
                a={item.a}
                open={open === i}
                onToggle={() => {
                  haptic(6);
                  setOpen(open === i ? null : i);
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
