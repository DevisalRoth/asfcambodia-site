# Changes — Modern Animated Redesign

## What changed

**`index.html`**
- Added a sticky scrollspy tab bar (`How We Move Cargo / Services / Why Us / Get Started`) directly under the header.
- New "How We Move Your Cargo" section (`#how-we-move`) with four pseudo-3D vehicle cards — truck, plane, ship, container — each mapped to a service (inland logistics, air freight, sea freight, warehousing & customs) and linking to the matching anchor on `services.html`.
- "Why Us" section (`#why-us`) gained a heading and a 4-up animated stat-counter row (Transport Modes, Specialized Services, Days a Week Open, In-House Customs Handling) above the existing trust strip. These numbers are derived from real site content (4 vehicle modes, 12 services listed on `services.html`, Mon–Sat hours from the footer) — not invented business metrics — but double check them if the numbers ever change.
- CTA section (`#get-started`) gained a self-drawing dashed route line (origin → destination dots) as a decorative motif.

**`services.html`**
- Added the same scrollspy tab bar, now pointing at four newly-grouped service categories: `#sea-freight`, `#air-freight`, `#customs-warehousing`, `#inland-logistics` — the same 12 service cards as before, just reorganized under headed subsections instead of one flat grid, mirroring the four vehicles on the home page.
- Same route-line motif added to the bottom CTA band.

**`css/style.css`**
- New sections (appended before the reduced-motion block): scrollspy nav + sliding pill indicator, vehicle showcase (CSS 3D transform layers + idle float + directional scroll-in per vehicle), stat counters, route-draw motif, service group headers, staggered card reveal delays, and matching breakpoint rules at 1023/767/420px.
- Extended the existing `@media (prefers-reduced-motion: reduce)` block so vehicle idle motion, the route-draw transition, and the scrollspy indicator transition are all disabled/instant under reduced motion (on top of the pre-existing global rule).
- No new dependencies — pure CSS 3D transforms + inline SVG layers, no Three.js.

**`js/script.js`**
- Added scrollspy logic: `IntersectionObserver` over the four section targets, updates `aria-current` on the active tab and slides the pill indicator via `transform`/`width`; also keeps the active tab in view on the mobile horizontal tab strip.
- Added animated stat counters: `IntersectionObserver`-triggered count-up using `requestAnimationFrame`, jumps straight to the final value when `prefers-reduced-motion` is set.
- Vehicle card entrances and the route-line draw reuse the *existing* `.reveal` / `IntersectionObserver` system (just new CSS on top) — no extra JS needed for those.
- File is ~241 lines (was ~130), still comment-light and readable.

**`sw.js`**
- Bumped `CACHE_VERSION` from `asf-cache-v2` to `asf-cache-v3` so the updated CSS/JS/HTML propagate on next visit instead of being served stale from the old cache.

## Verified

- Balanced HTML tags on both edited pages (`div`/`section`/`nav`/`article` counts match) and balanced CSS braces.
- Drove both pages with headless Chromium (desktop 1400px + mobile 390px): scrollspy indicator tracks the active section correctly, stat counters animate to the right values (4 / 12 / 6 / 100%), route line draws in, zero console errors.
- Re-ran with `prefers-reduced-motion: reduce` emulated: vehicle idle animation is `none`, reveal content is opacity `1` immediately, route line is pre-drawn (`stroke-dashoffset: 0`) — no motion sickness risk.
- `about.html`, `gallery.html`, `contact.html` were **not** touched — no scrollspy needed there per scope confirmed at the start of this work.

## Deploy reminder

This is a static site with no build step. Netlify deploys are manual — after reviewing the changes, run:

```
netlify deploy --prod
```

from the project root. Pushing to GitHub (`DevisalRoth/asfcambodia-site`) does **not** trigger a deploy on its own.
