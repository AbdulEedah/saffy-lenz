/**
 * Every piece of editable live-site copy, with the plain-English name the admin sees.
 * Defaults live here; edits are stored in the `site_content` table and override them.
 * Keys are stable identifiers: never rename a released key (it would orphan the stored edit).
 */
export interface ContentField {
  key: string;
  /** What the admin sees: always "Section · what it is". */
  label: string;
  /** Section on the live site, used to group fields in the editor. */
  group: string;
  /** Where exactly it appears, in plain words. */
  hint: string;
  multiline?: boolean;
  max: number;
  fallback: string;
}

const fields: ContentField[] = [];
const add = (f: Omit<ContentField, "max"> & { max?: number }) =>
  fields.push({ max: f.multiline ? 600 : 120, ...f });

// ── Brand and contact (appear in several places) ────────────────────────────────────────────
add({ key: "brand.tagline", group: "Brand & contact", label: "Brand · Tagline", hint: "Footer, under the SAFFY name.", multiline: true, max: 200, fallback: "Sculpting silence, shadow, and human presence in silver and obsidian." });
add({ key: "contact.email", group: "Brand & contact", label: "Contact · Email address", hint: "Footer and the Booking section (\"Direct Desk\").", fallback: "bookings@saffy.photo" });
add({ key: "contact.instagram", group: "Brand & contact", label: "Contact · Instagram handle", hint: "Footer. Start with @.", fallback: "@saffy.atelier" });
add({ key: "contact.location", group: "Brand & contact", label: "Contact · Studio locations", hint: "Top bar of the hero, the menu, the Booking section and the footer.", fallback: "Lagos / London / Worldwide" });
add({ key: "footer.strapline", group: "Brand & contact", label: "Footer · Bottom-right line", hint: "Small line at the very bottom of the page.", fallback: "Silver Gelatin & Digital Monochrome" });

// ── Hero ────────────────────────────────────────────────────────────────────────────────────
add({ key: "hero.eyebrow", group: "Hero (top of page)", label: "Hero · Small line above the headline", hint: "Top-left of the first screen.", fallback: "Monochrome Monograph · Est. Atelier" });
add({ key: "hero.line1", group: "Hero (top of page)", label: "Hero · Headline, line 1", hint: "Big white headline, first line.", fallback: "SILENCE" });
add({ key: "hero.line2", group: "Hero (top of page)", label: "Hero · Headline, line 2 (italic grey)", hint: "Big headline, second line.", fallback: "SCULPTED IN" });
add({ key: "hero.line3", group: "Hero (top of page)", label: "Hero · Headline, line 3", hint: "Big headline, third line.", fallback: "SILVER." });
add({ key: "hero.intro", group: "Hero (top of page)", label: "Hero · Intro paragraph", hint: "Paragraph under the headline.", multiline: true, max: 300, fallback: "High-contrast Portrait, Wedding, and Editorial commissions crafted like physical darkroom prints. Built for slow observation on every screen." });
add({ key: "hero.cta1", group: "Hero (top of page)", label: "Hero · White button text", hint: "Scrolls to the Darkroom Deck.", max: 30, fallback: "Enter 3D Stage" });
add({ key: "hero.cta2", group: "Hero (top of page)", label: "Hero · Outline button text", hint: "Scrolls to the booking form.", max: 30, fallback: "Book Session" });

// ── Descent ─────────────────────────────────────────────────────────────────────────────────
add({ key: "descent.chapter", group: "The Descent (3D tunnel)", label: "Descent · Small label", hint: "Tiny line above the big words as the tunnel starts.", max: 40, fallback: "Chapter Two" });
add({ key: "descent.title1", group: "The Descent (3D tunnel)", label: "Descent · Big words, line 1", hint: "Swells past the screen as you scroll in.", max: 24, fallback: "ENTER" });
add({ key: "descent.title2", group: "The Descent (3D tunnel)", label: "Descent · Big words, line 2 (italic)", hint: "Second line of the tunnel title.", max: 24, fallback: "THE FRAME" });
add({ key: "descent.endTitle", group: "The Descent (3D tunnel)", label: "Descent · Closing word", hint: "Appears after the last photo flies past.", max: 30, fallback: "Developed." });
add({ key: "descent.endHint", group: "The Descent (3D tunnel)", label: "Descent · Closing small line", hint: "Under the closing word.", max: 60, fallback: "Keep going to meet the plates" });
add({ key: "descent.scrollHint", group: "The Descent (3D tunnel)", label: "Descent · Scroll hint", hint: "Bottom of the tunnel before you start scrolling.", max: 60, fallback: "Scroll to descend · drag to steer" });

// ── Deck ────────────────────────────────────────────────────────────────────────────────────
add({ key: "deck.eyebrow", group: "Darkroom Deck (3D plates)", label: "Deck · Small label", hint: "Above the Darkroom Deck title.", max: 60, fallback: "Interactive 3D Folio · Scroll to glide" });
add({ key: "deck.title", group: "Darkroom Deck (3D plates)", label: "Deck · Title", hint: "Heading of the sideways 3D photo section.", max: 40, fallback: "THE DARKROOM DECK" });

// ── Manifesto ───────────────────────────────────────────────────────────────────────────────
add({ key: "manifesto.label", group: "Manifesto", label: "Manifesto · Small label", hint: "Above the big statement.", max: 50, fallback: "Manifesto · Plate 00" });
add({ key: "manifesto.text", group: "Manifesto", label: "Manifesto · The statement", hint: "Words light up one by one as you scroll. Keep it to 20–40 words.", multiline: true, max: 400, fallback: "We do not take pictures. We hold the light still long enough for a person to be seen. Silver, shadow and silence — nothing borrowed, nothing to hide behind." });

// ── Series ──────────────────────────────────────────────────────────────────────────────────
const SERIES = [
  ["portrait", "Portrait", "Intimate character studies in chiaroscuro.", "Unrushed medium-format sittings where posture, gaze, and directional light strip away performance until only presence remains."],
  ["wedding", "Wedding", "Heirloom monochrome cinema for modern vows.", "Architectural framing paired with fleeting emotion. Documenting ceremonies across continents like an archival art film."],
  ["editorials", "Editorials", "High-fashion campaigns and sculptural silhouettes.", "Tailored commissions for fashion houses, cultural publications, and creative directors seeking stark monochrome authority."],
] as const;
for (const [slug, name, tagline, description] of SERIES) {
  add({ key: `series.${slug}.tagline`, group: "The Series (gallery)", label: `${name} series · Short tagline`, hint: `Bold line beside the ${name} heading in the gallery.`, max: 140, fallback: tagline });
  add({ key: `series.${slug}.description`, group: "The Series (gallery)", label: `${name} series · Description`, hint: `Paragraph under the tagline when ${name} is selected.`, multiline: true, max: 400, fallback: description });
}

// ── Reviews ─────────────────────────────────────────────────────────────────────────────────
add({ key: "reviews.title", group: "Client Reviews", label: "Reviews · Section heading", hint: "Big heading above the client quotes. (Add or hide the quotes in the Reviews tab.)", max: 40, fallback: "REVIEW & TRUST" });

// ── The Method ──────────────────────────────────────────────────────────────────────────────
add({ key: "method.title", group: "The Method (stats, process, FAQ)", label: "Method · Section heading", hint: "Big heading of the Method section.", max: 60, fallback: "FROM FIRST HELLO TO FINAL PLATE" });
const STATS = [["12+", "Years behind the lens"], ["340", "Commissions delivered"], ["9", "Countries photographed"], ["48h", "Reply to every enquiry"]];
STATS.forEach(([value, label], i) => {
  add({ key: `method.stat${i + 1}.value`, group: "The Method (stats, process, FAQ)", label: `Method · Stat ${i + 1} number`, hint: `Big number in tile ${i + 1} of 4. Replace with your real figure.`, max: 12, fallback: value });
  add({ key: `method.stat${i + 1}.label`, group: "The Method (stats, process, FAQ)", label: `Method · Stat ${i + 1} caption`, hint: `Small caption under stat ${i + 1}.`, max: 40, fallback: label });
});
const STEPS = [
  ["Enquire", "Tell us the story, the date, the place. Every commission starts with a conversation, never a template."],
  ["Compose", "We shape the light, wardrobe and locations together — a short, precise creative brief."],
  ["Expose", "The sitting. Unhurried, directed, quiet. Medium format and silver tones, nothing staged for show."],
  ["Develop", "Hand-finished monochrome plates, delivered as a private archive made to be kept."],
];
STEPS.forEach(([title, body], i) => {
  add({ key: `method.step${i + 1}.title`, group: "The Method (stats, process, FAQ)", label: `Method · Step ${i + 1} title`, hint: `Name of process step ${i + 1} of 4.`, max: 24, fallback: title });
  add({ key: `method.step${i + 1}.body`, group: "The Method (stats, process, FAQ)", label: `Method · Step ${i + 1} description`, hint: `Sentence under step ${i + 1}.`, multiline: true, max: 240, fallback: body });
});
add({ key: "method.faqTitle", group: "The Method (stats, process, FAQ)", label: "FAQ · Heading", hint: "Heading beside the questions.", max: 40, fallback: "Questions, answered." });
const FAQ = [
  ["How far ahead should I book?", "Weddings and commissions are held 6–9 months ahead; portrait sittings usually 3–4 weeks. If your date is close, send it anyway — a few slots are kept open for short notice."],
  ["Do you travel?", "Yes. The atelier works between Lagos and London and takes destination commissions worldwide. Travel and accommodation are quoted transparently in your proposal."],
  ["When do I receive my images?", "A private preview gallery arrives within 7 days. The full archive of finished monochrome plates follows within 4–6 weeks, delivered as high-resolution files and, on request, archival prints."],
  ["Can I get colour images too?", "The house style is monochrome by conviction. Colour reference frames can be supplied for editorial and brand work on request."],
  ["How does the booking process work?", "Send an enquiry below. You'll hear back within 48 hours with availability and a tailored proposal. A deposit secures the date; the balance is due before the shoot."],
];
FAQ.forEach(([q, a], i) => {
  add({ key: `faq.${i + 1}.q`, group: "The Method (stats, process, FAQ)", label: `FAQ ${i + 1} · Question`, hint: `Question ${i + 1} of 5. Leave blank to hide this question.`, max: 120, fallback: q });
  add({ key: `faq.${i + 1}.a`, group: "The Method (stats, process, FAQ)", label: `FAQ ${i + 1} · Answer`, hint: `Answer to question ${i + 1}.`, multiline: true, max: 500, fallback: a });
});

// ── Booking ─────────────────────────────────────────────────────────────────────────────────
add({ key: "booking.line1", group: "Booking", label: "Booking · Heading, line 1", hint: "Big heading beside the booking form.", max: 30, fallback: "BOOK THE" });
add({ key: "booking.line2", group: "Booking", label: "Booking · Heading, line 2 (italic)", hint: "Second heading line.", max: 30, fallback: "ATELIER." });
add({ key: "booking.intro", group: "Booking", label: "Booking · Intro paragraph", hint: "Paragraph under the booking heading.", multiline: true, max: 300, fallback: "Accepting select Portrait sittings, Wedding monographs, and Editorial commissions for 2026 and 2027. Direct response within 24 hours." });

export const CONTENT_FIELDS: readonly ContentField[] = fields;
export const CONTENT_DEFAULTS: Readonly<Record<string, string>> = Object.fromEntries(fields.map((f) => [f.key, f.fallback]));
export const CONTENT_FIELD_BY_KEY: Readonly<Record<string, ContentField>> = Object.fromEntries(fields.map((f) => [f.key, f]));
export const CONTENT_GROUPS: readonly string[] = [...new Set(fields.map((f) => f.group))];

export type ContentValues = Record<string, string>;
