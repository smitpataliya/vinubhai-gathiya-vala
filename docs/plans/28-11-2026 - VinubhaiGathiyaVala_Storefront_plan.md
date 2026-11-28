# Vinubhai Gathiya Vala - Storefront Production Plan

## Task Level: T2
Frontend-only, cross-cutting: catalog data, checkout/order flow, 3D rendering, assets, SEO, accessibility.
It becomes **T3** only if decision D4 picks a server-side order pipeline (Option O2 or O3), which then needs its own ADR.

## Status: In progress. Phases 1, 2 (code), 4 (partial) and 5 (partial) implemented 28-11-2026; see section 13. Still waiting on owner decisions D1 to D5 (section 2.1) for prices, real photos, packaging artwork and business details. Built and type-checked only; nothing has been tested in a browser or on a device yet.

---

## 0. Current State (audited 28-11-2026)

What already exists and works:
- React 19 + Vite 6 + Tailwind v4 + three.js 0.170 single-page storefront. `npm run build` passes (tsc + vite, 4.3 s).
- Hero 3D carousel (`HeroCarouselCanvas.tsx`) already supports touch swipe, mouse drag, trackpad horizontal wheel, arrow keys, prev/next buttons, dots and click-to-focus.
- Checkout (`CartDrawer.tsx` and `utils/whatsappOrder.ts`) already builds a WhatsApp message and opens `https://wa.me/918780749756?text=...`. Quick View and Spotlight have single-product WhatsApp links to the same number.
- 360° drag viewer (`SignaturePouchCanvas.tsx`) for Quick View and the Spotlight section.

So this request is mainly about making the site **real, honest and production-ready**, not building it from scratch.

### Findings

| # | Severity | Finding | Evidence |
|---|---|---|---|
| F1 | Critical | Every new visitor starts with **2 items already in the bag** (Traditional Gathiya 500g and Dry Kachori 250g). The FAB shows "Order Bag (2)". This can cause accidental orders. | `App.tsx:29-42`, `data/farsanCatalog.ts:331-346` |
| F2 | High | Product images are not photos of the shop's own products. They look AI-generated (identical studio background, styled props). Two files are byte-identical duplicates used as different things: `bhavnagari-gathiya.jpg` = `editorial/crispy-gathiya-closeup.jpg`, and `mixed-farsan.png` = `editorial/story-preparation.png`. The "Mixed Farsan" image shows fries-like sticks with a dip, not mixed farsan. Alt text says "Real studio photograph". | SHA-256 hash check; images viewed; `SignatureShowcaseSection.tsx:214` |
| F3 | High | No prices anywhere ("Price on Request"). The cart has no total and the WhatsApp message has no amount. A customer cannot decide what to buy. | `farsanCatalog.ts:34`, all cards |
| F4 | High | Placeholder content is visible on the page: "Review placeholder" testimonials shown with **5 filled stars** (a fake rating) and "Ingredients placeholder". | `farsanCatalog.ts:295-325, 370-394`, `BestSellersAndEditorialSections.tsx:248-260` |
| F5 | High (perf) | Up to **4 WebGL contexts** run at the same time. The Spotlight section mounts both the mobile and the desktop canvas, and one of them is always `display:none` but still renders every frame at 300×150. No render loop pauses when it is offscreen or the tab is hidden, and there is no `webglcontextlost` handling. Expect heat and battery drain on phones and possible context loss on low-end Android or iOS. | `SignatureShowcaseSection.tsx:80, 191`; no `IntersectionObserver` or `visibilitychange` in `src/` |
| F6 | Medium (perf) | About 6.5 MB of images (600–780 KB each JPG), no responsive sizes, no lazy loading. three.js (487 KB, 122 KB gzip) is on the critical path before first paint. | `vite build` output |
| F7 | Medium (3D) | The "3D models" are a deformed `BoxGeometry` with a canvas-painted label and a food photo in a window. Ten pouches sit on one ellipse with a torus-knot sculpture and 18 floating primitives, so the scene is cluttered. Back pouches show through the gaps, and the ring is crowded on mobile (radius 2.15). The pouch branding ("VGV" crest, "FRESH • JAMNAGAR") is invented. If the shop does not sell in branded pouches, the 3D pouch misrepresents the product. | `three/pouchBuilder.ts`, `HeroCarouselCanvas.tsx:97-185, 409-432` |
| F8 | Medium | The order only reaches 8780749756 if the customer presses **Send** in WhatsApp. There is no order reference, no time and no delivery charge or area rule. | `CartDrawer.tsx:66-95` |
| F9 | Medium (a11y) | Cart drawer, Quick View and the mobile nav have no focus trap, no focus return and no body scroll lock. `role="tablist"`/`tab` is used without arrow-key behaviour. | Components listed in section 9 |
| F10 | Medium (business) | No FSSAI licence number, business hours, map link, delivery area or privacy note for the name, phone and address the checkout collects. The shop address in code has no recorded source. | `farsanCatalog.ts:30`, `SiteFooter.tsx` |
| F11 | Low (SEO) | No meta description, OG image, favicon, `LocalBusiness` JSON-LD, robots.txt or sitemap. | `index.html` |
| F12 | Low | The full Material Symbols font loads with `display=block`, so icons stay invisible until the font arrives. | `index.html:14` |
| F13 | Low (hygiene) | No git repository, no `docs/` scaffold, no lint or test scripts. `../Test website.zip` (35 MB) is an older snapshot of this same project. | Folder listing |
| F14 | Low (UX) | Hero "Add" always adds 250g without saying so. | `HeroSection.tsx:154, 196` |

---

## 1. Confirmed Understanding
- **Business goal:** a real, trustworthy online storefront for Vinubhai Gathiya Vala (Jamnagar). Customers see the actual products, browse them in an interactive 3D carousel that responds to left/right swipe, and place an order that reaches **8780749756**.
- **In scope:** catalog and prices, cart and WhatsApp checkout, real product imagery and image pipeline, 3D pouch model and carousel rebuild, performance, accessibility, SEO and local-business info, deploy readiness.
- **Out of scope (non-goals):** online payment gateway, user accounts, admin panel, inventory system, multi-language UI switch (Gujarati accents stay as they are), and a backend unless D4 selects one.

## 2. Assumptions & Constraints
| Item | Classification | Detail |
|---|---|---|
| 8780749756 is registered on WhatsApp (ideally WhatsApp Business app) | ASSUMPTION | Must be confirmed. `wa.me` fails silently for a number without WhatsApp. |
| Site is not live yet | ASSUMPTION | Changing the cart storage key to `v2` would discard existing carts. That is harmless if the site is not live. |
| Product list (10 items) and weights match what the shop sells | ASSUMPTION | Comes from the design mock, not from the owner. |
| Shop address `Mandavi Tower Road, Near Central Bank, Kadiawad, Jamnagar 361006` | ASSUMPTION | Present in code with no recorded source. Owner to confirm. |
| Do not fabricate prices, reviews, certifications or founding year | CONFIRMED | Project `AGENTS.md` |
| Dispose three.js resources on unmount | CONFIRMED | Project `AGENTS.md` |
| No new npm dependency without approval | CONFIRMED | Workspace rules |
| Agent cannot run git writes | CONFIRMED | Workspace rules; the user runs `git init` |

### 2.1 Decisions needed from the owner (defaults in **bold**)
| ID | Question | Default if no answer |
|---|---|---|
| D1 | Can the shop provide **real photos** of each product (and the shop/kitchen)? | **Yes. I supply a shot list (section 8.3). Until the photos arrive, current images stay but are labelled "illustrative" and the false "real photograph" text is removed.** |
| D2 | Does the shop sell in **branded printed pouches**? If yes, send a photo or artwork of the front and back. | **If yes: the 3D pouch uses the real artwork. If no: the 3D carousel shows a 3D card of each real product photo instead of an invented pouch.** |
| D3 | **Price per weight** for each product, and which products and weights are actually sold. | **No default. Prices are required before launch; they will not be invented.** |
| D4 | Order flow: O1 click-to-chat (current, improved), O3 click-to-chat plus order log, or O2 automatic WhatsApp Cloud API (section 7.1). | **O1** |
| D5 | Delivery area and charges, minimum order, business hours, payment mode (COD/UPI), FSSAI licence number, Google Maps link, hosting/domain. | **Jamnagar-only delivery, charges "confirmed on WhatsApp", COD/UPI on delivery, static hosting on Vercel or Netlify. FSSAI number is required from the owner.** |

## 3. Pre-Mortem & Material Risks
- **Weakest link:** content. The code can be production-grade, but without real photos, prices and business details the site still looks like a template, and fake stars or placeholder reviews hurt trust.
- **Top 3 likely failures 6 months after launch:**
  1. Orders go missing because customers close WhatsApp without pressing Send, and the shop never knows. *Mitigation:* clear "Tap Send in WhatsApp" step and an order reference; O3 later if abandonment is real.
  2. The 3D hero lags or crashes on low-end Android, so the main section is blank. *Mitigation:* one context per visible canvas, pause offscreen, DPR cap, a context-loss fallback to the photo carousel, and lazy-loaded three.js.
  3. Prices go stale because changing them needs a developer deploy. *Mitigation:* all prices in one data file; optional phase 2 Google-Sheet price feed.

## 4. ADR Reference
- N/A while D4 = O1. If O2 or O3 is chosen, write `docs/decisions/ADR-0001-order-delivery-channel.md` before any backend work.

## 5. Acceptance Criteria
| ID | Criterion (Given / When / Then) | Basis | Verified by | Result |
|---|---|---|---|---|
| AC-1 | Given a first-time visitor, when the page loads, then the bag is empty and the FAB says "WhatsApp Order". | F1 | Unit test `loadInitialCartItems` + manual | Not run |
| AC-2 | Given items in the bag and valid name/address, when "Place Order" is pressed, then WhatsApp opens to **+91 87807 49756** with a message containing an order ref, each line `name (weight) × qty = ₹line`, the subtotal, order type, name, address and notes. | Goal, F3, F8 | Unit test `buildWhatsAppOrderMessage`; manual end-to-end on Android, iPhone and desktop | Not run |
| AC-3 | Given a saved cart with unknown product IDs, invalid weights or quantity ≤ 0 or > 50, when the page loads, then those lines are dropped or clamped. | Robustness | Unit test | Not run |
| AC-4 | Given the hero on a touch phone, when the user swipes left or right, then the carousel follows the finger and snaps to the next or previous product. A fast flick advances one item, a vertical swipe scrolls the page, and the info pill updates to the active product. | Goal | Manual device matrix (section 11) | Not run |
| AC-5 | Given desktop, when the user drags with the mouse, uses a horizontal trackpad swipe, presses ←/→, or clicks prev/next or a dot, then the carousel moves exactly one item per action. | Goal | Manual | Not run |
| AC-6 | Given any viewport, at most **2** WebGL contexts exist (hero plus one visible viewer, plus Quick View only while it is open), and render loops stop when the canvas is offscreen or the tab is hidden. | F5 | DevTools Performance check + code review | Not run |
| AC-7 | Given WebGL is unavailable or the context is lost, then the hero shows a swipeable photo carousel with the same products and actions. | F5 | Manual (disable WebGL in Chrome flags) | Not run |
| AC-8 | Every product image is a photo of the shop's actual product (once D1 is delivered), has no duplicates, has accurate alt text, and is served as AVIF/WebP at ≤ 150 KB for the 1200 px width. | F2, F6 | Build output + visual review | Not run |
| AC-9 | No placeholder text or fake star rating is visible. Sections without real data are hidden. | F4 | Search the build for the word "placeholder" + visual review | Not run |
| AC-10 | Cart drawer, Quick View and mobile nav trap focus, return focus to the trigger, close on Esc and lock background scroll. | F9 | Manual keyboard test | Not run |
| AC-11 | Lighthouse mobile (simulated 4G) target: Performance ≥ 80, Accessibility ≥ 95, SEO ≥ 95, LCP ≤ 2.5 s. | NFR | Lighthouse report | Not run (targets, not measured) |

## 6. Non-Functional Requirements
- **Performance targets (not measured yet):** first-load image weight ≤ 1 MB, initial JS ≤ 150 KB gzip before the 3D chunk, 3D chunk loaded after first paint, LCP ≤ 2.5 s on mid-range Android over 4G.
- **3D frame budget:** 60 fps on desktop and ≥ 30 fps on a mid-range Android. Device pixel ratio capped at 1.5 on mobile; shadows off on mobile.
- **Data:** the cart lives in localStorage on the customer's device only. Customer name, phone and address go only into the WhatsApp message (O1), and nothing is stored server-side.

## 7. Options Considered & Trade-offs

### 7.1 How the order reaches 8780749756
| Option | How it works | Pros | Cons / risks | Decision |
|---|---|---|---|---|
| **O1 Improved click-to-chat** | `wa.me/918780749756?text=...` with prices, total and order ref; the customer taps Send. Call and copy fallbacks. | ₹0, no backend, no personal data stored by us, already 80% built, the norm for local Indian shops | The order arrives only if the customer presses Send; no central record | **SELECTED (default)** |
| O3 Click-to-chat + order log | O1, plus a serverless function that appends the order to a Google Sheet or emails the shop | A record exists even if the WhatsApp send is abandoned | Needs a backend endpoint, captcha/rate-limit, personal-data handling (DPDP Act), secrets management | Phase 2 if abandoned orders become a real problem |
| O2 WhatsApp Business Cloud API | A serverless function sends a template message to 8780749756 automatically | Fully automatic; can send the customer a confirmation | Meta Business verification, a **separate sender number** (8780749756 stays as recipient), approved templates, per-conversation fees, a backend, spam protection, T3 effort | REJECTED for now: cost and operations far exceed what a single-shop farsan store needs. Reconsider at high order volume. |

### 7.2 3D model approach
| Option | How it works | Pros | Cons / risks | Decision |
|---|---|---|---|---|
| M1 Polish current box pouch | Keep `BoxGeometry` deformation; tune lights; reduce clutter | Least effort | Still looks like a box; invented branding | REJECTED |
| **M2 New parametric pillow-pouch + real label art** | Custom `BufferGeometry` pillow pouch (crimped top/bottom seal, side seams, bottom gusset, soft belly), one shared geometry, per-product label texture from the real packaging (D2) or the real photo card. Built in code with three.js only, so no new dependency and no external 3D artist. | Realistic enough, light (no model download), honest when it uses real artwork | Not photoreal crinkle | **SELECTED** |
| M3 Designer-made GLB (Blender) | 3D artist models the pouch; load with `GLTFLoader` (from three/examples, no new npm package) and compressed textures | Most realistic | Needs a 3D artist and the packaging artwork; 150–400 KB asset; slower iteration | Optional upgrade later; M2 keeps the same texture interface so swapping is cheap |
| M4 3D scans of the food itself | Photogrammetry | — | Heavy files; food looks worse in web 3D than in photos | REJECTED |

If D2 = "no branded pouches": the M2 carousel uses **3D photo cards** (rounded planes with the real photo, thickness and gloss) on the same carousel engine, because inventing packaging would misrepresent the product.

### 7.3 Image pipeline
| Option | Decision |
|---|---|
| **One-time conversion** of the owner's photos to AVIF + WebP at 480/800/1200 px, committed to `src/assets`, served with `<picture>`/`srcset`. No new dependency. | **SELECTED** |
| `vite-imagetools` build plugin (new dev dependency) | Only if photos change often; needs approval |

## 8. Architecture & Data Flow

### 8.1 Catalog & cart
```
farsanCatalog.ts (products, pricesByWeight, isAvailable, ingredients, allergens)
   └─> cards / hero / spotlight / quick view  ──Add(product, weight)──> App cart state
App cart state ──persist──> localStorage "vgv_cart_v2" (validated on load against catalog)
CartDrawer ──buildWhatsAppOrderMessage(items, customer, orderRef, totals)──> wa.me/918780749756
```
- `FarsanProduct` gains `pricesByWeight: Partial<Record<PacketWeight, number>>` (whole rupees), `isAvailable: boolean`, `ingredientsText?: string`, `allergens?: string[]`. `availableWeights` is derived from the `pricesByWeight` keys, so there is one source of truth.
- New `utils/currency.ts` → `formatInr(amountInRupees)` using `Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })`.
- New `utils/cartTotals.ts` → pure `calculateLineTotal`, `calculateSubtotal`.
- Order ref: `VGV-<DDMMYY>-<4 base36 chars>` generated at submit. It is for human reference only and its uniqueness is not guaranteed (acceptable without a backend).
- Message length kept under about 1,800 characters (name ≤ 60, address ≤ 300, notes ≤ 200 chars enforced by `maxLength`).
- After the WhatsApp tab opens: show "Tap **Send** in WhatsApp to confirm your order" plus Open again / Copy / Call 8780749756, and a "Clear bag" button. The bag is not auto-cleared, because the site cannot know whether Send was pressed.

### 8.2 3D engine
```
three/pouchGeometry.ts   createPillowPouchGeometry()  (shared, built once)
three/labelTextures.ts   createLabelTexture(product)  (real artwork image, or photo-card fallback)
three/renderLoop.ts      createVisibilityAwareLoop(canvas, renderFn)  (IntersectionObserver + visibilitychange)
three/webglSupport.ts    isWebGLAvailable(), context-loss listener → fallback
components/HeroCarouselCanvas.tsx   carousel physics + rendering (lazy-loaded chunk)
components/HeroPhotoCarousel.tsx    CSS scroll-snap fallback (no WebGL)
components/SignaturePouchCanvas.tsx single viewer, mounted only for the visible breakpoint
```
Carousel behaviour changes:
- Render only the active item ±2 neighbours; the others are hidden (`visible = false`) and the far neighbours fade and scale down. Ten items stay in the ring logically.
- **Finger-true drag:** dragging across 60% of the canvas width equals one item step, the same on every device. This replaces the fixed 0.0095/0.0055 sensitivities.
- Flick: release velocity > threshold advances exactly one item; otherwise snap to the nearest. Spring easing toward the target.
- `touch-action: pan-y` stays so vertical page scroll still works. Lock the axis after the first 6 px.
- Remove the torus knot and the floating primitives. Add a soft contact shadow under the active pouch and a warm studio environment.
- Mobile: DPR ≤ 1.5, no shadow map, no mouse parallax.
- three.js loads with `import()` after first paint. The hero first shows a poster `<img>` of the active product, so LCP is an image and not the WebGL scene.
- Every geometry, material, texture and the renderer are disposed on unmount (project rule).

### 8.3 Photo shot list for the owner (D1)
- Each product: 1 hero shot, square, at least 1600×1600, plain warm-cream background, daylight, 45° angle; 1 top-down shot; 1 close-up texture shot.
- Packaging (if branded): front and back, flat, straight-on, even light, no glare.
- Shop: storefront with signboard, the frying/preparation counter, one person serving (only with that person's consent).
- Tea-time banner: chai + gathiya scene, landscape, at least 2400 px wide.

## 9. Affected Code
| # | File | Component / Symbol | Change | Purpose |
|---|---|---|---|---|
| 1 | `src/types/farsan.ts` | `FarsanProduct`, `CartItem` | Mod | Prices, availability, ingredients, allergens |
| 2 | `src/data/farsanCatalog.ts` | `FARSAN_PRODUCTS`, `INITIAL_CART_ITEMS`, `TESTIMONIAL_PLACEHOLDERS`, `SIGNATURE_PRODUCTS`, `BRAND_INFO` | Mod / Del | Real data, remove prefilled cart, hide placeholders, business info (hours, FSSAI, maps) |
| 3 | `src/App.tsx` | `loadInitialCartItems`, `CART_STORAGE_KEY` | Mod | Empty default cart, `v2` key, validation |
| 4 | `src/utils/whatsappOrder.ts` | `buildWhatsAppOrderMessage`, `buildSingleProductWhatsAppUrl` | Mod | Order ref, prices, totals |
| 5 | `src/utils/currency.ts`, `src/utils/cartTotals.ts`, `src/utils/orderReference.ts` | new | New | Formatting and pure totals logic |
| 6 | `src/components/CartDrawer.tsx` | whole | Mod | Prices, totals, field limits, Send-confirmation step, privacy note, a11y |
| 7 | `src/components/QuickViewModal.tsx` | whole | Mod | Price per weight, a11y, ingredients/allergens |
| 8 | `src/hooks/useModalAccessibility.ts` | new | New | Focus trap, focus return, Esc, scroll lock |
| 9 | `src/hooks/useMediaQuery.ts` | new | New | Mount only the visible Spotlight canvas |
| 10 | `src/components/SignatureShowcaseSection.tsx` | both layouts | Mod | Single canvas instance, real ingredients, prices |
| 11 | `src/components/HeroSection.tsx` | whole | Mod | Poster image, lazy 3D, weight label on Add, fallback |
| 12 | `src/components/HeroCarouselCanvas.tsx` | whole | Rewrite | New carousel physics, visibility, cleanup |
| 13 | `src/components/HeroPhotoCarousel.tsx` | new | New | No-WebGL fallback |
| 14 | `src/three/pouchBuilder.ts` | whole | Rewrite → split into `pouchGeometry.ts`, `labelTextures.ts` | M2 model |
| 15 | `src/three/renderLoop.ts`, `src/three/webglSupport.ts` | new | New | Pause offscreen, context-loss fallback |
| 16 | `src/components/ProductDiscoverySection.tsx`, `BestSellersAndEditorialSections.tsx` | cards, testimonials, CTA | Mod | Prices, `<picture>`, lazy images, hide testimonials until real, fix tab roles |
| 17 | `src/components/StoryAndQualitySections.tsx`, `SiteFooter.tsx` | content | Mod | Real photos, hours, map, FSSAI, delivery area |
| 18 | `src/assets/**` | images | Replace | Real photos as AVIF/WebP; remove duplicates |
| 19 | `index.html`, `public/` | meta | Mod / New | Meta description, OG, favicon, JSON-LD `FoodEstablishment`, robots.txt, sitemap.xml, icon-font subset |
| 20 | `package.json` | scripts | Mod | `lint`, `test`, `typecheck` (Vitest/ESLint only with approval) |
| 21 | `AGENTS.md`, `docs/*` | — | Mod / New | Record decisions; add the scaffold via the `project-setup` skill |

## 10. API Contracts & Database Design
- None for O1. The only external contract is the URL `https://wa.me/918780749756?text=<urlencoded>`.
- O2/O3 would add an HTTP endpoint and personal-data handling; these are designed in ADR-0001 only if chosen.

## 11. Performance & Regression Matrix
| Changed item | Dependent | Potential failure | Risk | Check | Result |
|---|---|---|---|---|---|
| `FarsanProduct` type | All cards, hero, quick view, spotlight, cart | Missing price for a weight renders `NaN` | Medium | `tsc` + unit test: every listed weight has a price | Not run |
| Cart key `v2` + validation | Returning visitors | Old cart discarded | Low (pre-launch) | Manual | Not run |
| `pouchBuilder.ts` rewrite | Hero, Quick View, Spotlight | Texture not disposed → GPU leak when Quick View opens and closes | Medium | Open/close Quick View 20× and watch `renderer.info.memory` | Not run |
| Hero carousel rewrite | `HeroSection` props, dots, info pill | Index desync between canvas and pill | Medium | Manual matrix below | Not run |
| Lazy three.js chunk | Hero first paint | Layout shift when the canvas replaces the poster | Low | Lighthouse CLS < 0.1 | Not run |
| Modal a11y hook | Cart, Quick View, mobile nav | Focus trap blocks the WhatsApp link | Low | Keyboard walk-through | Not run |

**Manual swipe/device matrix:** Android Chrome (mid-range), iPhone Safari, iPad Safari, desktop Chrome with mouse, macOS trackpad, keyboard only, and `prefers-reduced-motion`. Each row checks AC-4, AC-5, AC-2 (a real test order to 8780749756) and AC-10.

## 12. Rollout & Rollback
- Static build (`dist/`) deployed to the chosen host (D5). Rollback means redeploying the previous build (keep the last 3 builds).
- Pre-launch gate: one real test order from each device in the matrix arrives on 8780749756 and is readable; all placeholders are gone; prices are confirmed by the owner in writing.

## 13. Implementation Checklist (phased; owner input is noted per phase)

Legend: [x] implemented and type-checked/built (NOT yet tested in a browser or on a device), [ ] not done.

**Phase 1: Correctness & honesty. No owner input needed**
- [x] Baseline: `npm run build` passes (recorded 28-11-2026)
- [x] F1: empty default cart, `vgv_cart_v2`, validate saved cart (`utils/cartStorage.ts`) (AC-1, AC-3 implemented; no unit test yet, no test runner installed)
- [x] F5: only the visible Spotlight canvas is mounted; render loops pause offscreen / tab hidden (`three/renderLoop.ts`) (AC-6 implemented, not measured). Context-loss handled by three.js itself plus the hero fallback below
- [x] F4: testimonials hidden until real ones exist; fake stars removed; ingredients row hidden (AC-9)
- [x] F2 (partial): duplicate images are no longer imported twice; false alt text and "real photo" wording fixed; grid copy says images are illustrative. The two duplicate files still sit in `src/assets/editorial/` unused. The agent may not delete files, so please delete `crispy-gathiya-closeup.jpg` and `story-preparation.png` yourself. Real photos still needed (D1)
- [x] F9: `useModalAccessibility` for cart, Quick View and mobile nav; tab roles replaced by `aria-pressed` / `aria-current` (AC-10 implemented, not tested with a keyboard)
- [x] F14: "Add 250g" labels

**Phase 2: Prices & order flow**
- [ ] Catalog prices, availability, ingredients, allergens (need D3 and owner data; prices are optional in the type and everything shows "Price on Request" until set). `isAvailable` was dropped as unneeded without owner data
- [x] Price display per selected weight; cart line totals and subtotal (`utils/pricing.ts`); a subtotal appears only when every line is priced
- [x] WhatsApp message v2 with order ref and totals; "not placed until you tap Send" step; privacy note; field length limits (AC-2 implemented, not tested against a real phone)
- [ ] Footer and contact: hours, map link, delivery area/charges, FSSAI number (need D5)

**Phase 3: Real images (needs D1)**
- [ ] Convert to AVIF/WebP at 3 widths; `<picture>` with `srcset`/`sizes`, `loading="lazy"` below the fold, explicit width and height (AC-8)

**Phase 4: 3D**
- [ ] Parametric pillow-pouch geometry + label textures (or 3D photo cards if there is no branded packaging) (needs D2). The current box-shaped pouch is unchanged
- [x] Carousel drag now scales with canvas width (0.4 / 0.3 / 0.25 of the width per product on mobile / tablet / desktop). These fractions are estimates from the camera geometry and must be tuned on real devices (AC-4, AC-5)
- [ ] ±2 neighbour rendering, spring snap, removal of the torus knot and floating primitives, mobile DPR/shadow profile (deferred: visual changes that should be tuned in a browser)
- [x] three.js lazy-loaded (no longer preloaded by `index.html`); product photo shown while it loads; swipeable photo carousel (`HeroPhotoCarousel.tsx`) when WebGL is missing, the context is lost, or the chunk fails to download (AC-7 implemented, not tested)

**Phase 5: SEO, performance, launch**
- [x] Meta description, OG tags, favicon, robots.txt, minimal JSON-LD (name, phone, cuisine, area only; the address is left out until the owner confirms it)
- [ ] sitemap.xml (needs the final domain), OG image (needs a real photo), icon-font subset
- [ ] Lighthouse run and record the real numbers (AC-11)
- [ ] Device matrix + real test orders; deploy; Definition of Done report

**Added 28-11-2026 at the owner's request: English / Gujarati language switch (replaces the earlier non-goal "no language switch")**
- [x] No new dependency: `src/i18n/` holds the dictionary (`translations.ts`), `translate.ts`, product-text helpers, `LanguageProvider` and `useLanguage`. The compiler fails the build if a Gujarati string is missing for any English key
- [x] `LanguageSwitcher` (EN | ગુ) in the header; choice saved in localStorage (`vgv_language`), defaults to Gujarati when the browser is set to Gujarati, sets `<html lang>`, the tab title and the meta description
- [x] All visible UI text, aria-labels and alt text in the header, hero, products, Spotlight, story, quality, best sellers, CTA, footer, cart, Quick View and WhatsApp button; search matches both English and Gujarati names; Gujarati font + no letter-spacing rules in `index.css`
- [ ] NOT translated: the WhatsApp order message (kept in English on purpose so the shop reads one format), text painted onto the 3D pouch labels, and the page title before JavaScript loads
- [ ] The Gujarati text was written by an AI assistant and has NOT been proofread by a native speaker; the owner must review `src/i18n/translations.ts` before launch (including the Gujarati shop address, which is unverified like the English one)

**Housekeeping (user actions):** run `git init` and make a first commit before Phase 1 so every change is reviewable. Decide whether `../Test website.zip` can be archived elsewhere.
