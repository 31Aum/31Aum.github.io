# aumvasava.me v2 Architecture Plan

## 1. Constraints & Clean-Slate Rules
- Repository: `31Aum/31Aum.github.io` hosted on GitHub Pages at `https://aumvasava.me`.
- Preserve `CNAME` (`aumvasava.me`) and `.git/` untouched.
- Pure static HTML, CSS, and vanilla JS only. Zero Node, npm, bundlers, frameworks, Docker, or external CDN/font requests.
- Total `app.js` payload must stay strictly under `15 KB` uncompressed.
- Zero placeholder image boxes (`assets/proof-*.png` removed). Every proof element renders natively using crisp UI, verified telemetry tables, and interactive live demos.
- Copy discipline: zero em-dashes anywhere in copy or comments (use hyphens `-`, colons `:`, or commas), zero banned AI buzzwords (`seamless`, `elevate`, `cutting-edge`, `unlock`, `supercharge`), zero pulsing dots, zero emojis, zero decorative icon squares.

## 2. Positioning & Dual-Mode Audience
- Brand: Aum Vasava, Shopify Technical Tracking & Storefront Speed Specialist (`aum@aumvasava.me`, remote from India with explicit US EST / UK GMT overlap hours).
- Default mode (`/`): `$1M-$5M` US/UK Shopify DTC founders with broken GA4/ad attribution or bloated themes.
- Agency mode (`/?mode=agency`): Boutique paid-media agencies (`2-15` people) needing white-label execution at flat wholesale rates (`$650` / `$550`).
- Temporal accuracy refinement: Since today is Dec 22, 2026, Shopify's Aug 26, 2026 non-Plus checkout script sunset has already passed; copy accurately references the **past** Aug 26, 2026 sunset alongside the **upcoming** March 1, 2027 storefront ScriptTag hard cutoff.

## 3. Visual System & WCAG AA Contrast Refinements
- OS-default theme detection with zero FOUC: synchronous inline `<script>` in `<head>` before `styles.css` reads `localStorage.getItem('theme')` inside `try/catch`, falls back to `prefers-color-scheme`, sets `data-theme="dark" | "light"` on `<html>`, and syncs `<meta name="theme-color">`.
- Three-layer CSS custom properties (`primitive -> semantic -> component`). Zero raw hex values outside Layer 1 tokens.
- Dark mode (Linear-inspired layered surfaces, never `#000000`):
  - Canvas `#0F1011`, Surface `#141516`, Elevated `#18191A`, Border `#23252A`
  - Text Primary `#F4F5F6` (`17.4:1` on canvas), Text Secondary `#9BA1A6` (`7.3:1` on canvas, `6.7:1` on elevated)
  - Accent Electric Blue `#3B82F6` (hover `#60A5FA`, tint `rgba(59, 130, 246, 0.12)`).
  - **Refinement caught in plan review:** White text (`#FFFFFF`) on `#3B82F6` is `3.68:1` (fails AA `4.5:1` for normal 14px button labels). Solution: use `#2563EB` (`5.17:1` with `#FFFFFF`) for filled primary button surfaces in both themes, while keeping `#3B82F6` / `#60A5FA` for dark-mode interactive links, active highlights, focus rings, SVG signal packets, and subtle radial hover spotlights.
  - Telemetry colors (scoped strictly to Simulator & Before/After Inspector): Pass `#10B981`, Warn `#F59E0B`, Error `#EF4444`.
- Light mode (Vercel Geist-inspired surfaces):
  - Canvas `#FAFAFA`, Surface `#F2F2F2`, Elevated `#FFFFFF`, Border `#E5E7EB`
  - Text Primary `#111827` (`17.0:1` on canvas), Text Secondary `#4B5563` (`7.2:1` on canvas, `6.7:1` on surface)
  - Accent Electric Blue `#2563EB` (hover `#1D4ED8`, tint `#EFF6FF`).
  - Telemetry colors: Pass `#047857`, Warn `#B45309`, Error `#B91C1C`.
- Typography: system sans + system monospace stacks, `font-variant-numeric: tabular-nums` on metrics, event logs, and prices.

## 4. Navigation, Motion & Mobile Ergonomics
- Smooth scroll with `scroll-padding-top: 72px`, disabled under `prefers-reduced-motion: reduce`.
- Desktop (`>= 768px`): sticky top header (`backdrop-filter: blur(12px)`) with geometric brand monogram + `Aum Vasava`, scroll-spy nav (`Simulator`, `Proof`, `Packages`, `Process`, `FAQ`) synced via `IntersectionObserver` (`aria-current="true"`), Sun/Moon toggle, and `Request Audit` button.
- Mobile (`< 768px`): compact sticky top bar (Brand + Theme Toggle) + fixed bottom navigation bar (`Simulator`, `Proof`, `Packages`, `Audit`) with `>= 44px` tap targets and `env(safe-area-inset-bottom)` padding.
- **Refinement caught in plan review:** reserve `padding-bottom: calc(80px + env(safe-area-inset-bottom))` on `<main>` / `body` below `768px` so the fixed bottom nav never covers footer links or the closing CTA.
- Card spotlight hover (subtle radial Electric Blue gradient following pointer) strictly gated inside `@media (hover: hover) and (pointer: fine)` and updated with CSS custom properties (`--mx`, `--my`) on pointermove to avoid layout thrashing.
- Focus rings: crisp double-ring (`box-shadow: 0 0 0 2px var(--color-canvas), 0 0 0 4px var(--color-accent)`).
- Total `backdrop-filter` elements capped at 3 (desktop header, mobile header/bottom bar, dialog backdrop).

## 5. Sections & Interactive Components
1. **Hero (`#top`)**: Asymmetric 2-column grid (`1.15fr / 1fr` on desktop, stacked on mobile).
   - Left: Headline, plain-English subhead referencing Aug 26, 2026 sunset and March 1, 2027 cutoff, `Request Free 5-Min Audit` + `Copy aum@aumvasava.me` (Clipboard API with textarea fallback for Safari/non-secure contexts).
   - Right: Engineered animated SVG pipeline (`Storefront -> Checkout Web Pixel -> Consent Mode v2 -> GA4 Realtime`) with moving Electric Blue signal packets inside `@media (prefers-reduced-motion: no-preference)` plus compact 3-item readout strip (`1:1 Order Parity`, `Mar 1, 2027 Ready`, `Zero App Lock-In`).
2. **Interactive Consent Mode v2 & Checkout Pixel Simulator (`#simulator`)**:
   - Controls: `Deny All`, `Analytics Only`, `Accept All` + `Simulate Purchase`.
   - Live monospace readout: `gcs` (`G100` / `G101` / `G111`), illustrative `gcd` format note (`13t3t3t3t5l1` when accepted vs restricted states), 4 Consent Mode v2 signals flipping live between `denied` and `granted`.
   - Live event log: appends timestamped `checkout_completed` event rows (`204 No Content`, deduplicated `event_id: sh_...`, `currency: USD`, value, active `gcs`). Capped at 6 rows so vertical height stays controlled on mobile.
3. **Before / After Network & Telemetry Inspector (`#proof`)**:
   - 2-button pill switcher (`Before: Bloated Store Audit` vs `After: Verified Sandbox Build`), zero drag sliders.
   - Real verified telemetry only:
     - Before (Anonymized US Mid-Market Shopify Store Audit, Dec 2026): `485` requests, `7.6 MB` transferred, `22.1 MB` resources, `47.86s` finish, `28` console errors, `2` simultaneous GA4 tags, `2` Merchant Center tags, duplicate Google Ads `AW-***8482`, broken legacy checkout scripts. Stylized DevTools request table showing duplicates and failed ghost scripts.
     - After (Shopify Plus Dev Sandbox `pixel-sandbox-2026`, Dec 22, 2026): `0` duplicate tags, `0` failed ghost scripts, Custom Web Pixel (`Permission: Not required`, `Data sale: does not qualify`), `200` on `gtag/js`, `204` on `collect?v=2`, `gcs=G111`, `event_id` dedup active, GA4 Realtime `Purchasers: 2`, `purchase key events: 2`, `begin_checkout: 2`.
4. **Fixed-Price Packages (`#packages`)**:
   - Two aligned cards side by side on desktop (stacked on mobile).
   - Flagship: `Checkout Extensibility, Web Pixels & Consent Mode v2` (`$950-$1,800` direct | `$650` agency wholesale, `4-5 business days`).
   - Feeder: `Duplicate Tag, Ghost Script & Mobile Speed Cleanup` (`$750-$1,200` direct | `$550` agency wholesale, `3-5 business days`).
   - Hidden `?mode=agency` view switches pricing, badge label, and handover copy cleanly. Default mode shows one subtle toggle link below cards: "Running a paid-media agency? View white-label partner rates" (calls `history.replaceState` with `?mode=agency`). Agency mode shows a matching link back to direct rates.
   - Clicking a card button opens `<dialog>` Audit Drawer pre-selected to that package.
5. **Safe Rollout Process & Remote Overlap (`#process`)**:
   - 4-column sequential grid (`01 Free 5-Min Audit`, `02 Scoped Access`, `03 Staging Build`, `04 Live Proof Handover`) + compact trust strip (`Zero App Lock-In`, `Staging Theme First`, `US EST & UK GMT Overlap Hours`).
6. **Candid Technical FAQ (`#faq`)**:
   - 5 native `<details>` accordions arranged in a balanced 2-column desktop layout (first item spans or balanced 2+3 grid with intro column? Cleanest: left sticky intro heading column + right 5-item accordion stack so zero awkward void and perfect Swiss balance!).
7. **Closing CTA Band + Footer + Native `<dialog>` Audit Drawer**:
   - Closing CTA card with `Request Free 5-Min Audit` and `Copy Email`.
   - Minimal footer (`Aum Vasava`, `aum@aumvasava.me`, `GitHub`, `Copy Email`).
   - Native `<dialog>` modal (centered on desktop, bottom sheet `max-height: 90dvh` on mobile, `16px` input font size to prevent iOS Safari auto-zoom, Escape + backdrop click close).
   - Fields: Store URL, Package select, optional note. Actions: `Open in Email App` (URL-encoded `mailto:`, capped under 1,800 chars) and `Copy Ready-to-Send Email`.
