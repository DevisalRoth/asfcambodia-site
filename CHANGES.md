# Changes — Animated redesign

## Summary

Upgraded the marketing site (`index.html`, `services.html`) with a
motion-rich, TRNSPOT-inspired layout: an animated freight vehicle
showcase, a working-process strip, a bolder "Why Choose Us" band, an
FAQ accordion, and scrollspy navigation on both long pages — built
entirely in vanilla CSS/SVG + JS, no new dependencies.

## What changed

### `index.html`
- Added section IDs (`#hero`, `#services`, `#how-we-move`, `#process`,
  `#why-us`, `#faq`, `#get-quote`) for scrollspy targets.
- New **"How We Move Your Cargo"** section: four pseudo-3D vehicle
  panels (truck, plane, ship, container — built from the site's
  existing line-icon set, not new artwork) that drive/fly/sail/drop in
  on scroll, idle-float continuously, tilt toward the pointer on
  hover, and link to the matching `services.html` section. A dashed
  SVG route self-draws across the section on scroll.
- New **"How We Deliver Your Cargo"** process-steps section (4 numbered
  steps connected by a dashed line).
- **"Why Choose Us"** is now a bold dark gradient band (was a plain
  white strip) with a heading and larger icon badges, reusing the
  existing trust content — no new claims.
- New **FAQ accordion** (4 real freight-forwarding questions, single-
  open behavior, `aria-expanded`/`role="region"`).
- Hero gained a large SVG globe/route motif and scroll-linked
  parallax on the existing decorative icons (`data-parallax`, max
  ~70px offset).
- Added a scrollspy nav (`<nav data-scrollspy>`) — a sticky horizontal
  tab strip on mobile/tablet, a slim dot-rail with hover/focus
  tooltips on desktop (≥1024px) positioned in the viewport margin so
  it never overlaps content.

### `services.html`
- The 12 service cards are now grouped into 4 anchored sections (Sea
  Freight, Air Freight, Warehousing & Customs, Inland Transport) —
  same copy, same cards, just organized under headings that double as
  scrollspy targets.
- Same scrollspy nav pattern as `index.html`.

### `css/style.css`
- New rules for the vehicle showcase, process steps, dark band, FAQ
  accordion, scrollspy (mobile tab-strip + desktop dot-rail), hero
  parallax/globe, and staggered card reveals — all under existing
  design tokens (colors, radii, shadows, breakpoints at 420/767/
  1023/1440px). No new tokens introduced.
- All decorative motion has an explicit `@media (prefers-reduced-
  motion: reduce)` fallback: vehicle entrance/idle/tilt transforms are
  forced to `none`, parallax transforms are neutralized, and the route
  path skips straight to fully drawn.

### `js/script.js`
- Added: FAQ accordion toggle, IntersectionObserver-based scrollspy
  (sliding indicator, `aria-current`, offset-aware smooth scroll),
  scroll-triggered vehicle entrance, self-drawing SVG route
  (`getTotalLength`/`stroke-dashoffset`), pointer-based vehicle tilt
  (gated to `(hover: hover) and (pointer: fine)`), scroll-linked hero
  parallax (`requestAnimationFrame`-throttled), and a small stagger
  helper for grid/card reveals. All new motion respects the existing
  `prefersReducedMotion` check.
- 383 lines total (was 132) after round 2's magnetic-button addition.

### `sw.js`
- Bumped `CACHE_VERSION` from `asf-cache-v2` to `asf-cache-v3` since
  `css/style.css` and `js/script.js` changed — the stale-while-
  revalidate cache will pick up the new versions on next visit.

## Round 2 — richer visuals + real photography

### Hero and decoration
- Hero background is now a real photo (Port of Miami container terminal,
  public domain) under a semi-transparent brand-gradient overlay for
  text contrast, instead of a flat gradient.
- Added a crane silhouette, a stacked-container cluster, and a
  continuously-flying plane (`@keyframes decor-fly`, full-width
  traversal) to the hero background, plus a dot-pattern texture layer
  for photographic density.
- **Bug found and fixed:** elements with both the idle-float CSS
  animation and JS-driven `data-parallax` never actually moved on
  scroll — a running CSS animation always overrides an inline
  `transform` on the same property, so the parallax offset was
  silently discarded. Split each into a positioning wrapper (parallax)
  and an inner element (animation) so both apply.

### Core Services cards
- The 6 homepage service cards now use a bold alternating dark-gradient
  "vivid" treatment (`.card-vivid`) with a dot-texture overlay and
  larger icon badges, instead of plain white cards — closer to
  TRNSPOT's colorful card style, no photography needed since there's
  no clean 1:1 photo per card.
- **Bug found and fixed:** the new `.card-vivid p` text-color rule had
  equal CSS specificity to the existing `.card p` rule and was placed
  earlier in the file, so the darker base color silently won and body
  text was low-contrast against the gradient. Reordered and increased
  contrast (`rgba(255,255,255,0.92)` + text-shadow).

### Real photography
- Added 5 freely-licensed photos (`/images/*.webp`, ~40–200KB each
  after crop/resize/WebP compression from multi-MB originals) sourced
  from Wikimedia Commons — full attribution and license terms in
  `CREDITS.md`. **None of these are photos of Air Sea Freight
  (Cambodia)'s actual fleet, warehouse, or staff** — they're generic
  stock photography standing in until real company photos are
  available.
- Homepage gallery preview (`#gallery-preview`) now shows 4 real photo
  tiles (Sea/Air/Trucking/Warehousing) instead of gradient
  placeholders; `gallery.html`'s matching Trucking/Sea Freight/Air
  Freight tiles were updated the same way, with its intro copy revised
  to reflect that some placeholders are now real photos.
- New `.gallery-panel--photo` variant: photo background + bottom-
  weighted scrim for text legibility + zoom-on-hover.

### Micro-interaction
- Added a subtle magnetic pointer-follow effect to the hero's primary
  CTA buttons (fine-pointer only, respects reduced motion).

### `sw.js`
- Bumped `CACHE_VERSION` again to `asf-cache-v4` for this round, and
  added the 5 new `/images/*.webp` files to the precached app shell.

## Notes on scope decisions

- No fabricated stats or testimonials were added. The spec's reference
  video (a stock "TRNSPOT" template) used invented numbers and a fake
  named testimonial — those were deliberately left out per your
  instruction to only use what's already true on the site.
- Bug found and fixed during testing: the new component CSS
  (`.vehicle-grid`, `.process-grid`, `.hero-globe`, etc.) was
  originally appended after the file's existing responsive breakpoint
  blocks, so the un-mediated base rules were winning the cascade at
  every viewport width — mobile/tablet grids weren't collapsing to
  fewer columns. Moved that block to before the "Breakpoints" section
  to match the file's existing convention.
- Bug found and fixed during testing: the scrollspy's IntersectionObserver
  used a 4px "trigger line" just below the header. Click-driven
  navigation landed sections a few pixels past that line, so the
  active indicator was consistently one section behind. Replaced it
  with a 140px trigger band.

## Deploy

This repo's GitHub remote is source-of-truth only — pushing does
**not** deploy. Run `netlify deploy --prod` from the project root to
publish these changes.
