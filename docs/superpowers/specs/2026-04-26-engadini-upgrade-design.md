# Engadini — Visuals & Customer Experience Upgrade

**Date:** 2026-04-26
**Status:** Approved (design)
**Supersedes:** Builds on 2026-04-15-engadini-pwa-design.md (does not replace it)

## Goal

Upgrade the live Engadini PWA so it (a) looks irresistible — real food photography front and centre, editorial visual identity — and (b) converts more visitors into orders by closing known UX gaps in the ordering flow.

Priorities, in order:
1. **Food appetite** — make people hungry from the hero down.
2. **Smoother ordering** — kill the friction points (free-form notes, missing pickup time, no order ref).
3. **Trust signals** — surface the social proof the shop has earned (4.0★ Google, real kitchen, real place).

## Non-goals

- Brand reinvention or rename (stays "Engadini").
- Backend swap (Supabase stays — note: an earlier spec referenced Firebase, but the code already runs on Supabase via `supabase-config.js`).
- Payments online (still WhatsApp deep-link → pay on collection).
- Delivery (still pickup-only).
- Admin/CMS for menu editing (menu stays in a JSON-shaped file in repo for now).

## Visual direction

**"Soweto Street" — gritty editorial.** Dark, photo-led, magazine serif. Authenticity over polish. Real photos used as-is (light contrast/saturation tuning only).

### Tokens (replaces current `:root` in `css/style.css`)

```
--primary:    #BF360C   (burnt orange, kept)
--primary-lt: #E64A19   (kept)
--amber:      #FFB300   (kept — promoted to a more prominent accent)
--cream:      #fbf6ee   (slightly warmer than current #fffaf4)
--cream-mid:  #f4ecdf
--dark:       #14110e   (deeper than current #1a0f0a)
--dark-mid:   #2a1a10
--text:       #1a1a1a
--muted:      #8a7e70   (warmer than current #aaa)
--green:      #25D366   (WhatsApp, kept)
--font-serif: 'Fraunces', Georgia, serif       (replaces Playfair Display)
--font-cond:  'Barlow Condensed', sans-serif   (kept)
--font-body:  'Barlow', system-ui, sans-serif  (kept)
```

Rationale: Fraunces has italic and weight options Playfair doesn't, and reads more "editorial" / "magazine" — better fit for the direction. Same broad serif feel; can fall back to Playfair if Fraunces fails to load.

### Photo treatment

- Filter (CSS): `filter: contrast(1.05) saturate(0.9)` on hero and large cards.
- Hero overlay: `linear-gradient(180deg, rgba(0,0,0,0.2) 0%, rgba(0,0,0,0.35) 50%, rgba(20,17,14,0.92) 100%)` for headline legibility.
- Featured cards: dark background (`--dark`), photo top, body below — photo gets 180px height (was 120px).
- List item thumbnails: 64px square, real photos replace emoji fallbacks.
- All food photos referenced from `/assets/food/` (already in repo). Map menu items → image paths in `js/menu.js`.

## Page structure (single-page, top to bottom)

1. **Nav** *(updated)* — logo, "Open · til 6pm" status, Cart pill (dark with amber count).
2. **Hero** *(updated)* — full-bleed kota photo, dark gradient, italic serif headline ("Kotas / *worth the* / walk."), two CTAs: View Menu (amber primary) + Our Story (ghost; visible only when story copy is added).
3. **Menu header + tabs** *(updated)* — italic serif title, dark/amber active tab.
4. **Featured cards** *(updated)* — dark photo-first cards, larger imagery, tap → modifier modal.
5. **Customisation modal** *(new)* — slide-up sheet with toggleable extras, quantity stepper, special-note field.
6. **List items** *(updated)* — photo thumbnails, tap → modifier modal.
7. **Pickup time picker** *(new)* — Now (~15 min) / +30 min / Pick a custom time.
8. **Google reviews strip** *(new)* — 3-4 hand-picked review quotes, horizontal-scroll cards.
9. **"From the kitchen" gallery** *(new)* — 4-up grid of behind-the-scenes shots from existing project assets.
10. **Find us** *(new)* — embedded greyscale-styled Google Map, address, phone, hours, "Get directions" deep-link.
11. **Order confirmation screen** *(new)* — replaces the current bottom-sheet "open WhatsApp and you're done" pattern. After WhatsApp send, shows generated order ref (E-NNNN) and pickup time.
12. **Sticky cart strip** *(kept)* — same behaviour; opens bottom sheet for name + final note → WhatsApp send.
- **Floating WhatsApp chat button** *(kept)* — unchanged.
- **Footer** *(kept)* — visual refresh only.

## Components

### Customisation modal

Replaces the "type 'no atchar' as a free-form note" pattern for common cases. The free-form note field is preserved for things modifiers don't cover.

**UX:** tap any menu item card or list row → bottom-sheet slides up with:
- Item name + photo
- Modifier list, each row = name + In/Skip/Add pill (tap to toggle)
- Quantity stepper (− N +)
- Optional "Anything else?" text input
- "Add to cart — R{total}" CTA (recomputes as toggles change)

**Modifier types:**
- `toggle` — "Russian", "Atchar" — defaults to `In`, can flip to `Skip`. Free.
- `extra` — "Extra cheese (+R5)" — defaults to `Off`, can flip to `Add`. Adds `priceAdd`.

**Cart line shape:**
```js
{
  itemId: 'kota-loaded',
  qty: 2,
  modifiers: { russian: 'in', atchar: 'skip', extraCheese: 'add' },
  note: '',
  unitPrice: 50,           // base price + extras
  lineTotal: 100
}
```

### Pickup time picker

Sits between the menu and the cart strip. Three buttons:
- **Now (~15 min)** (default selected)
- **+30 min**
- **Pick a time** → opens a native `<input type="time">` constrained to today's open hours.

Selection is stored on the cart object and included in the WhatsApp message + Firebase order payload.

### Order confirmation screen

The bottom sheet becomes a two-step flow: **(1) order details** (name + final note + Confirm CTA) → **(2) confirmation**.

After the user taps "Confirm & Send via WhatsApp" in step 1:
1. Reuse the existing `supabase.rpc('next_order_number', { p_date: today })` call (already in `js/orders.js`) to get the next order number. Display format: `#NNN` (zero-padded to 3 digits, matching the kitchen screen's existing format). If the RPC fails, fall back to a localStorage counter scoped to today's date — best-effort, matching the existing posture.
2. Write order to Supabase `orders` table with the new `pickup_time` and per-line `modifiers` fields (in addition to the existing payload).
3. Open the WhatsApp deep-link (existing flow).
4. Swap the sheet content (no close/reopen — same sheet, new view) to:
   - Big order # (`E-1247`)
   - Pickup time
   - "Show this number when you collect"
   - "New order" button (clears cart, closes sheet)
   - "Done" button (closes sheet, keeps cart so they can add more if they realise they forgot something)

### "Order again"

On every successful send, save the cart snapshot to `localStorage` under `engadini.lastOrder`. On next visit (when cart is empty), the cart strip shows a "↻ Order again" affordance instead of being hidden — tap to load the previous cart and jump straight to the confirmation step.

### Quantity stepper in cart

Bottom-sheet line items get `− qty +` controls so customers can adjust without going back to the menu.

## Data / contract changes

### `js/menu.js` shape

Each item gains `image` and (optionally) `modifiers`:

```js
{
  id: 'kota-loaded',
  category: 'kotas',
  name: 'Full Loaded Kota',
  description: 'Russian, polony, cheese, chips, atchar',
  price: 45,
  image: '/assets/food/kota-3.jpg',
  featured: true,
  modifiers: [
    { id: 'russian',     name: 'Russian',         type: 'toggle', defaultOn: true },
    { id: 'atchar',      name: 'Atchar',          type: 'toggle', defaultOn: true },
    { id: 'extraCheese', name: 'Extra cheese',    type: 'extra',  priceAdd: 5 }
  ]
}
```

Items without `modifiers` skip the modal and add to cart with quantity 1 directly (existing behaviour).

### Supabase order payload

Adds two fields to the existing payload (snake_case to match the table convention):

```js
{
  // existing
  id: '<timestamp>',
  order_num: 42,                  // already server-generated via RPC
  customer: 'Thabo',
  items: [                        // each item now carries modifiers + per-line total
    { name: 'Full Loaded Kota', qty: 2, price: 50, modifiers: { atchar: 'skip', extraCheese: 'add' } }
  ],
  total: 100,
  note: '',
  status: 'new',
  created_at: 1714123456789,
  // new
  pickup_time: { kind: 'now' | 'plus30' | 'custom', iso_time: '2026-04-26T15:42:00+02:00' },
  // 'modifiers' lives inside each items[] entry (above), not at the order root
}
```

The order number stays as `order_num` (existing field). The user-facing display is `#042` (zero-padded), matching the kitchen screen.

### WhatsApp message format (updated)

```
Hi Engadini! I'd like to order:

2× Full Loaded Kota — R100
   – no atchar
   – + extra cheese
1× Boerie Spatlo — R55

Total: R155
Pickup: 3:42 pm
Name: Thabo
Note: please pack separately

Order #042
```

(Same general shape as the current message — pickup line and modifier sub-lines added; order number stays at the bottom where the kitchen already looks for it.)

### Kitchen screen (`kitchen.html` + `js/kitchen.js`)

Order cards display:
- `order_num` prominently (already does — keep)
- `pickup_time` (new badge: "Now" / "+30" / "3:42pm")
- Per-item modifier state (new small chips under each item: "no atchar", "+ cheese")

Palette refreshed to match the new tokens. No structural change to the Kanban (new / making / done — three columns, matching the current implementation; the four-state version mentioned in the prior PWA spec was never built).

## Files affected

| File | Change |
|------|--------|
| `index.html` | Add sections 5, 7, 8, 9, 10, 11; restructure hero markup; minor nav tweak. |
| `css/style.css` | Token refresh; redesign hero, cards, list items; new styles for modifier modal, pickup picker, reviews strip, kitchen gallery, map, confirmation screen. |
| `js/app.js` | Wire up modifier modal, pickup picker, "order again", confirmation screen flow. |
| `js/menu.js` | Add `image` + `modifiers` to each item. |
| `js/cart.js` | Support modifier state + qty stepper + per-line totals. |
| `js/orders.js` | Updated payload (`pickup_time`, per-item `modifiers`); updated WA message format with pickup line + modifier sub-lines; localStorage fallback if `next_order_number` RPC fails. (Order number generation itself already exists.) |
| `js/kitchen.js` | Render `orderRef`, `pickupTime`, modifier chips. |
| `css/kitchen.css` | Palette refresh to match new tokens. |
| `assets/food/kota-1..7.jpg` | Already in repo — wire into menu mapping. |
| `assets/food/kitchen-*.jpg` | Move 2-3 of the existing root-level kitchen photos into `assets/food/` (or `assets/kitchen/`) for the gallery. |

No new third-party dependencies. Map: use the public Google Maps share-link `<iframe>` embed (the URL you get from "Share → Embed a map" in Google Maps; no API key required). Greyscale via CSS `filter: grayscale(0.8) contrast(1.1)` on the iframe wrapper.

## Trust content sources (for sections 8, 9, 10)

| Section | Source | Owner action needed |
|---|---|---|
| 8 — Reviews | Google reviews on existing listing | Owner picks 3-4 favourite quotes; stored in a new `js/reviews.js` module (small array, easy to edit). |
| 9 — Kitchen gallery | Existing photos in repo (`2023-09-23 (3).jpg`, `(5).jpg`, plus `kota-4.jpg`, `kota-6.jpg`) | None for v1 — uses what's already there. |
| 10 — Map | Google Maps embed for `02413 Mncube St, Dube, Soweto, 1800` | None — address is known. |

The "Our Story" CTA in the hero stays hidden behind a simple flag until story copy is provided. Once owner gives a few bullet points, we add a short story section between hero and menu.

## Behaviour & edge cases

- **Modifier modal on small screens:** sheet is full-height-minus-32px, scrollable; CTA stays pinned at bottom.
- **Pickup time outside hours:** "Pick a time" picker is constrained to today's open hours; if past close, default switches to "Tomorrow opening".
- **Closed shop:** existing `nav-status.closed` style stays. Pickup picker becomes "Tomorrow ~ 7:30am" only.
- **Supabase RPC / write failure:** order number falls back to a localStorage daily counter, confirmation screen still shows the local number, WhatsApp deep-link still fires. Same best-effort posture as today.
- **Photos missing:** graceful fallback to current emoji + cream background; no broken image icons.
- **PWA cache:** `sw.js` already lists assets; new font (Fraunces) loaded from Google Fonts (cached by browser, not service worker — matches current Playfair pattern).
- **"Order again" with stale prices:** when reloading the previous cart, re-resolve every item's current price from `menu.js`. If an item no longer exists, drop it silently.

## Out of scope (v2 candidates)

- Story / "About Engadini" section — needs owner copy.
- Press / awards strip (option F) — none confirmed yet.
- Multi-store, account login, scheduled orders >1 day out, loyalty points.
- Server-side order ref generation across multiple devices (current Supabase RPC is fine for a single shop with low concurrency).

## Acceptance

- All 6 ordering features (customisation modal, pickup picker, qty stepper, photo cards, confirmation screen, order again) work on mobile (target: iOS Safari 17+, Chrome 120+ Android).
- All 4 trust elements (reviews strip, kitchen gallery, map, "Open · til 6pm" badge) render with real content.
- Visual identity matches the "Soweto Street" direction approved in brainstorm — see `.superpowers/brainstorm/1681-1777175107/content/full-design.html` for the reference mockup.
- Kitchen screen shows new fields and palette refresh; existing PIN gate + Kanban behaviour unchanged.
- Lighthouse mobile score does not regress vs current baseline.
