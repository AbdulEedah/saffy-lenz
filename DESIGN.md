# Design System: Saffy Picture Portfolio

## Visual Theme & Atmosphere

High-fashion monochrome monograph inspired by silver-gelatin darkroom prints and Parisian exhibition catalogs. Alternates between **Darkroom Obsidian** sections (hero, 3D depth showcase, lightbox, footer) and **Archival Paper** sections (curated series index, client reviews, booking atelier) to create dramatic visual contrast on mobile screens.

## Color Palette (OKLCH Monochrome)

No pure `#000000` or `#ffffff`. Every neutral carries subtle warm-silver tint (`chroma 0.004–0.006`, `hue 75`).

| Role | Token | OKLCH | Usage |
|---|---|---|---|
| Darkroom Canvas | `--bg-obsidian` | `oklch(0.11 0.005 75)` | Hero, 3D showcase, lightbox, footer, admin studio |
| Darkroom Elevated | `--bg-obsidian-2` | `oklch(0.16 0.005 75)` | Elevated dark panels, image frames, inputs |
| Archival Paper | `--bg-paper` | `oklch(0.96 0.004 80)` | Curated gallery sections, reviews, booking section |
| Archival Elevated | `--bg-paper-2` | `oklch(0.92 0.004 80)` | Secondary light surfaces, hover states |
| Ink Primary (Dark) | `--ink-light` | `oklch(0.95 0.004 80)` | Primary text on obsidian |
| Ink Muted (Dark) | `--ink-light-muted` | `oklch(0.70 0.004 75)` | Captions, metadata on obsidian |
| Ink Primary (Light) | `--ink-dark` | `oklch(0.14 0.005 75)` | Primary text on archival paper |
| Ink Muted (Light) | `--ink-dark-muted` | `oklch(0.45 0.005 75)` | Captions, metadata on archival paper |
| Hairline (Dark) | `--line-dark` | `oklch(0.27 0.004 75)` | 1px gallery rules on obsidian |
| Hairline (Light) | `--line-light` | `oklch(0.84 0.004 80)` | 1px gallery rules on archival paper |

## Typography

- **Display Font**: `Bodoni Moda` (`--font-display`), weights 400, 500, 600, 700 (plus italic), optical sizing enabled. Used for hero display, category chapter headers, and editorial quotes.
- **Body & UI Font**: `Manrope` (`--font-sans`), weights 400, 500, 600, 700, with `tabular-nums` on frame indices and dates. Used for navigation, descriptions, reviews, booking form, and admin UI.
- **Scale (`clamp()` fluid mobile-first)**:
  - Display Hero: `clamp(3.1rem, 13vw, 8.5rem)`, line-height `0.92`, tracking `-0.03em`
  - Section Title: `clamp(2rem, 7vw, 4.5rem)`, line-height `0.98`, tracking `-0.025em`
  - Subheading: `clamp(1.25rem, 3vw, 1.85rem)`, line-height `1.2`
  - Body: `1rem` (`16px`), line-height `1.65`, max-width `65ch`
  - Eyebrow / Frame Tag: `0.75rem`, uppercase, tracking `0.18em`

## Layout & Spacing

- Mobile-first single-column narrative flow with asymmetric editorial spreads from `md:` (`768px`) upward.
- Generous vertical chapter rhythm (`py-16 md:py-28`), crisp 1px architectural hairlines instead of heavy drop shadows or rounded SaaS cards.
- Bottom sticky mobile thumb-bar / compact header menu so 98% mobile visitors navigate Portrait, Wedding, Editorials, Review, and Book with one thumb.

## Motion & 3D Principles

- **Easing**: Exponential ease-out `cubic-bezier(0.16, 1, 0.3, 1)` (`[0.16, 1, 0.3, 1]`). No bounce or elastic springs.
- **GPU-only**: Animate `transform`, `opacity`, and `clip-path` only. Never animate layout properties (`width`, `height`, `top`, `left`).
- **Signatures**:
  1. Shutter curtain hero reveal + kinetic split-line typography.
  2. Pinned horizontal 3D deck (`perspective: 1200px`): the section is ~60svh of scroll per plate tall and its stage sticks to the viewport, so vertical scrolling glides the plates sideways (continuous `x` / `translateZ` / `rotateY` / scale from one spring-smoothed position value). After the last plate the stage releases and the page scrolls on normally. Arrows, swipes and taps simply scroll the page to the right spot.
  3. 3D interactive tilt & sheen on featured plates + swipeable mobile deck.
  4. Clip-path silver-gelatin darkroom reveal on gallery entries.
  5. Full-screen tactile Lightbox with smooth scale transition, keyboard/swipe controls, and EXIF/story drawer.
- **Cinematic layer (the whole site is a camera)** — `src/components/cinema/`:
  6. **Exposure intro**: once per session, a film-roll counter races to 100 between rolling perforations, the wordmark develops, the shutter *clicks* (one soft flash + haptic) and two blades part to reveal the hero, whose choreography waits for that moment (`IntroContext`). Tap skips it.
  7. **Descent**: a pinned ~3.4-screen scroll dive; frames rush out of the dark toward the lens in 3D while the headline swells past the camera. A finger or cursor steers the vanishing point.
  8. **Viewfinder HUD**: corner brackets, a live `f/` and ISO readout driven by scroll, an autofocus crosshair, and a chapter title card with a faint exposure blink and haptic tick whenever a new chapter crosses the centre line.
  9. **Iris**: the paper chapters open as a rising dome (clip-path) like a lamp switching on.
  10. **Touch**: tap ripples with haptics, press-to-tilt on plates, a "safelight" that follows a finger on the lead plate, sliding active-chapter pill in the thumb dock.
  - Scroll-linked transforms with partial ranges use `useScrollMap` (the JS path of `useTransform`), because array-form maps can be handed to a native ScrollTimeline and mis-mapped.
  - Flashes are single, low-amplitude (≤ 0.07 on chapter change, one 0.42 at the intro click) so nothing strobes.
- **Accessibility**: All motion honors `prefers-reduced-motion: reduce` via MotionConfig and CSS media queries. For reduced-motion users the intro, descent, iris, HUD blink, tap ripples and safelight are skipped entirely.
