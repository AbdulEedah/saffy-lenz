"use client";

import { useState, type FormEvent } from "react";
import { motion } from "motion/react";
import { Check, Loader2, Send } from "lucide-react";
import { EASE_OUT_EXPO, KineticLine } from "@/components/motion/MotionPrimitives";
import { BUDGET_TIERS, CATEGORY_META, SITE_CONFIG } from "@/config/site";
import type { CategorySlug } from "@/types/portfolio";

interface FormErrors {
  clientName?: string[];
  clientEmail?: string[];
  categorySlug?: string[];
  message?: string[];
}

export function BookingSection({
  categorySlug,
  onCategoryChange,
}: {
  categorySlug: CategorySlug;
  onCategoryChange: (next: CategorySlug) => void;
}) {
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [location, setLocation] = useState("");
  const [budgetTier, setBudgetTier] = useState<string>(BUDGET_TIERS[0]);
  const [message, setMessage] = useState("");
  // Honeypot: real visitors never see or fill this; bots usually do.
  const [website, setWebsite] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});
  const [submittedRef, setSubmittedRef] = useState<{
    id: number;
    clientName: string;
    categorySlug: CategorySlug;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});
    setSubmitting(true);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName,
          clientEmail,
          clientPhone,
          categorySlug,
          preferredDate,
          location,
          budgetTier,
          message,
          website,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.ok) {
        setFormError(json?.error?.message ?? "Please review your inquiry fields.");
        if (json?.error?.details) {
          setFieldErrors(json.error.details);
        }
        return;
      }

      setSubmittedRef(json.data.booking);
      setClientName("");
      setClientEmail("");
      setClientPhone("");
      setPreferredDate("");
      setLocation("");
      setMessage("");
    } catch {
      setFormError("Network error while sending inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="booking"
      className="border-t border-[var(--line-dark)] bg-[var(--bg-obsidian)] py-20 text-[var(--ink-light)] md:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Left Narrative */}
          <div className="lg:col-span-5">
            <p className="text-[11px] uppercase tracking-[0.26em] text-[var(--ink-light-muted)]">
              Archive 05 · Commissions
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,8vw,4.5rem)] leading-[0.94] tracking-tight">
              <KineticLine>BOOK THE</KineticLine>
              <KineticLine delay={0.08} className="italic font-normal text-[var(--ink-light-muted)]">
                ATELIER.
              </KineticLine>
            </h2>

            <p className="mt-6 max-w-md text-sm leading-relaxed text-[var(--ink-light-muted)]">
              Accepting select Portrait sittings, Wedding monographs, and Editorial commissions for 2026 and 2027. Direct response within 24 hours.
            </p>

            <div className="mt-10 space-y-4 border-t border-[var(--line-dark)] pt-6 text-xs">
              <div>
                <p className="uppercase tracking-[0.2em] text-[var(--ink-light-muted)]">
                  Studio Bases
                </p>
                <p className="mt-1 text-sm text-[var(--ink-light)]">{SITE_CONFIG.location}</p>
              </div>
              <div>
                <p className="uppercase tracking-[0.2em] text-[var(--ink-light-muted)]">
                  Direct Desk
                </p>
                <p className="mt-1 text-sm text-[var(--ink-light)]">{SITE_CONFIG.email}</p>
              </div>
            </div>
          </div>

          {/* Right Form */}
          <div className="lg:col-span-7">
            {submittedRef ? (
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: EASE_OUT_EXPO }}
                className="border border-[var(--ink-light)]/60 bg-[var(--bg-obsidian-2)] p-8 sm:p-10"
              >
                <div className="flex h-11 w-11 items-center justify-center bg-[var(--ink-light)] text-[var(--bg-obsidian)]">
                  <Check className="h-5 w-5" />
                </div>
                <p className="mt-6 text-[11px] uppercase tracking-[0.24em] text-[var(--ink-light-muted)] tabular-nums">
                  Inquiry Dossier #{String(submittedRef.id).padStart(4, "0")}
                </p>
                <h3 className="mt-2 font-display text-3xl text-[var(--ink-light)]">
                  Thank you, {submittedRef.clientName}.
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--ink-light-muted)]">
                  Your {CATEGORY_META[submittedRef.categorySlug].label} booking request has been logged in Saffy&apos;s studio ledger. We will reply with availability and a bespoke treatment shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmittedRef(null)}
                  className="mt-8 border border-[var(--line-dark)] px-5 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--ink-light)] hover:border-[var(--ink-light)]"
                >
                  Submit Another Inquiry
                </button>
              </motion.div>
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6 border border-[var(--line-dark)] bg-[var(--bg-obsidian-2)] p-5 sm:p-8"
              >
                <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                  <label>
                    Website
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </label>
                </div>

                {/* Commission Category Chips */}
                <div>
                  <span className="block text-[11px] uppercase tracking-[0.22em] text-[var(--ink-light-muted)]">
                    Commission Type
                  </span>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {(["portrait", "wedding", "editorials"] as const).map((slug) => {
                      const active = categorySlug === slug;
                      return (
                        <button
                          key={slug}
                          type="button"
                          onClick={() => onCategoryChange(slug)}
                          className={`border px-3 py-3 text-xs font-semibold uppercase tracking-[0.16em] transition-colors ${
                            active
                              ? "border-[var(--ink-light)] bg-[var(--ink-light)] text-[var(--bg-obsidian)]"
                              : "border-[var(--line-dark)] text-[var(--ink-light-muted)] hover:border-[var(--ink-light)] hover:text-[var(--ink-light)]"
                          }`}
                        >
                          {CATEGORY_META[slug].label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="booking-name"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]"
                    >
                      Full Name *
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Adaeze Okafor"
                      className="mt-2 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3.5 py-3 text-sm text-[var(--ink-light)] placeholder:text-[var(--ink-light-muted)]/50 focus:border-[var(--ink-light)] focus:outline-none"
                    />
                    {fieldErrors.clientName?.[0] && (
                      <p className="mt-1.5 text-xs text-[var(--ink-light)] underline">
                        {fieldErrors.clientName[0]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="booking-email"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]"
                    >
                      Email Address *
                    </label>
                    <input
                      id="booking-email"
                      type="email"
                      required
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className="mt-2 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3.5 py-3 text-sm text-[var(--ink-light)] placeholder:text-[var(--ink-light-muted)]/50 focus:border-[var(--ink-light)] focus:outline-none"
                    />
                    {fieldErrors.clientEmail?.[0] && (
                      <p className="mt-1.5 text-xs text-[var(--ink-light)] underline">
                        {fieldErrors.clientEmail[0]}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]"
                    >
                      Phone / WhatsApp
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+234 ..."
                      className="mt-2 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3.5 py-3 text-sm text-[var(--ink-light)] placeholder:text-[var(--ink-light-muted)]/50 focus:border-[var(--ink-light)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-date"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="mt-2 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3.5 py-3 text-sm text-[var(--ink-light)] focus:border-[var(--ink-light)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="booking-location"
                      className="block text-[11px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]"
                    >
                      City / Venue
                    </label>
                    <input
                      id="booking-location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Lagos, London, Paris..."
                      className="mt-2 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3.5 py-3 text-sm text-[var(--ink-light)] placeholder:text-[var(--ink-light-muted)]/50 focus:border-[var(--ink-light)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-tier"
                    className="block text-[11px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]"
                  >
                    Commission Scope
                  </label>
                  <select
                    id="booking-tier"
                    value={budgetTier}
                    onChange={(e) => setBudgetTier(e.target.value)}
                    className="mt-2 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3.5 py-3 text-sm text-[var(--ink-light)] focus:border-[var(--ink-light)] focus:outline-none"
                  >
                    {BUDGET_TIERS.map((tier) => (
                      <option key={tier} value={tier}>
                        {tier}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-message"
                    className="block text-[11px] uppercase tracking-[0.2em] text-[var(--ink-light-muted)]"
                  >
                    Vision & Notes *
                  </label>
                  <textarea
                    id="booking-message"
                    required
                    rows={4}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share your mood, wardrobe or ceremony timeline, and visual references..."
                    className="mt-2 w-full border border-[var(--line-dark)] bg-[var(--bg-obsidian)] px-3.5 py-3 text-sm text-[var(--ink-light)] placeholder:text-[var(--ink-light-muted)]/50 focus:border-[var(--ink-light)] focus:outline-none"
                  />
                  {fieldErrors.message?.[0] && (
                    <p className="mt-1.5 text-xs text-[var(--ink-light)] underline">
                      {fieldErrors.message[0]}
                    </p>
                  )}
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="border border-[var(--ink-light)] bg-[var(--bg-obsidian)] px-4 py-3 text-xs text-[var(--ink-light)]"
                  >
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 bg-[var(--ink-light)] px-6 py-4 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--bg-obsidian)] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Archiving Request...
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" />
                      Send Commission Inquiry
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
