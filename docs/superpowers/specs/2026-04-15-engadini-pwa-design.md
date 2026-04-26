# Engadini PWA — Design Spec
**Date:** 2026-04-15  
**Status:** Approved

---

## Context

Engadini is a fast food outlet at 02413 Mncube St, Dube, Soweto, specialising in kotas. They currently have no web presence. The goal is a mobile-first PWA that lets customers browse the menu and place orders, routes those orders to a kitchen screen in real-time, and fires a WhatsApp notification to the shop as a backup. No backend server to maintain — everything runs on Firebase.

---

## Visual Identity

- **Style:** Warm & Inviting — amber/cream backgrounds, deep burnt-orange (`#BF360C`) primary, gold (`#FFB300`) accents, dark (`#1a0f0a`) footer/kitchen
- **Typography:** Playfair Display (headings, logo, prices) + Barlow Condensed (labels, buttons, nav) + Barlow (body)
- **Feel:** Editorial, South African street-authentic, not generic fast-food

---

## Architecture

```
Customer Browser (PWA)
        │
        ▼
Firebase Realtime Database  ◄──────► Kitchen Screen (Browser)
        │
        ▼
WhatsApp (wa.me deep link — customer sends order to shop number)
```

- **Hosting:** Firebase Hosting (free tier)
- **Database:** Firebase Realtime Database — orders synced live
- **Auth:** Kitchen screen protected by a hardcoded PIN (no user accounts needed)
- **PWA:** `manifest.json` + service worker for offline menu + "Add to Home Screen"
- **Stack:** Pure HTML / CSS / JavaScript — no build tooling, no framework

---

## File Structure

```
/
├── index.html          — Customer ordering app
├── kitchen.html        — Kitchen screen (PIN protected)
├── manifest.json       — PWA manifest
├── sw.js               — Service worker
├── firebase-config.js  — Firebase init (public config keys)
├── css/
│   └── style.css       — Shared design tokens + component styles
├── js/
│   ├── menu.js         — Menu data (items, prices, categories)
│   ├── cart.js         — Cart state management
│   ├── orders.js       — Firebase order read/write
│   └── kitchen.js      — Kitchen screen logic
└── assets/
    ├── logo.png         — Engadini logo
    ├── icons/           — PWA icons (192px, 512px)
    └── food/            — Food photography (kota images)
```

---

## Customer App (`index.html`)

### Sections (single page, scrolls)

1. **Sticky nav** — Logo left, open/closed status centre, cart button right (shows item count)
2. **Hero** — Dark red background, Playfair headline ("Kotas worth the walk."), CTA button, Google review badge
3. **Menu** — Category tab bar (Kotas / Magwinya / Chips / Drinks). Kotas render as horizontal-scroll feature cards with food photo, name, description, bold price. Other categories render as a vertical list with thumbnail image, name, description, price, add button.
4. **Sticky order bar** — Fixed to bottom. Shows item count + running total + "Order via WhatsApp" green button. Hidden when cart is empty.
5. **Footer** — Dark background, address, phone number, trading hours.

### Cart behaviour

- Tapping `+` adds item to in-memory cart, updates count in nav and total in order bar
- Tapping "Order via WhatsApp" opens a small bottom sheet asking for the customer's name (optional, placeholder "Your name — so we know who to call") and any special notes
- Tapping "Confirm & Send" on the sheet triggers two things simultaneously:
  1. Writes the order to Firebase Realtime Database under `/orders/{pushKey}` with status `new`, including the customer name if provided
  2. Opens `https://wa.me/27605872336?text=...` with the full order pre-formatted as a message

### Order object schema

```json
{
  "id": "1776238509123",
  "customer": "Walk-in",
  "items": [
    { "name": "Kota Deluxe", "qty": 2, "price": 33 },
    { "name": "Chips Large", "qty": 1, "price": 15 }
  ],
  "total": 81,
  "status": "new",
  "createdAt": 1776238509123,
  "note": ""
}
```

### PWA behaviour

- `manifest.json` sets name, short_name, theme colour, display: standalone, icons
- Service worker caches `index.html`, `style.css`, all JS files, and menu food images on install — app works offline for browsing; ordering requires connectivity
- "Add to Home Screen" banner shown after second visit

---

## Kitchen Screen (`kitchen.html`)

### PIN gate

- On load, if no valid PIN in `sessionStorage`, show fullscreen PIN entry overlay
- PIN is `1234` (hardcoded, changeable in `kitchen.js`)
- On correct PIN, hide overlay and start Firebase listener

### Layout

Three-column Kanban board (desktop/tablet landscape):

| Column | Colour | Cards |
|--------|--------|-------|
| New Orders | Orange `#FF6B35` | Orders with `status: "new"` |
| Making Now | Amber `#FFB300` | Orders with `status: "making"` |
| Done Today | Green `#4caf50` | Orders with `status: "done"`, today only |

### Card content

- Order number (derived from a `/meta/orderCounter` value in Firebase, incremented atomically on each new order using a Firebase transaction; resets at midnight)
- Customer name (from WhatsApp message or "Walk-in")
- Items with quantities, special notes
- Total
- Action button:
  - New → "Start Making →" → sets `status: "making"`
  - Making → "Mark as Ready ✓" → sets `status: "done"`
  - Done → "Collected ✓" (no further action)

### Real-time sync

- Firebase `onValue` listener on `/orders` — cards appear/move instantly without refresh
- New order card animates in with a brief highlight flash
- Stats bar at top updates live: count of new, making, done-today

---

## Menu Data

### Kotas
| Item | Description | Price |
|------|-------------|-------|
| Kota Basic | Quarter bread, chips, polony, atchar | R16 |
| Kota Russian | Quarter bread, chips, russian sausage, atchar | R20 |
| Kota Special | Quarter bread, chips, polony, egg, cheese, atchar | R25 |
| Kota Deluxe | Quarter bread, chips, beef patty, cheese, fried egg, sauce | R33 |

### Magwinya (Fatcakes)
| Item | Description | Price |
|------|-------------|-------|
| Magwinya × 1 | Golden fried fatcake, fresh daily | R2 |
| Magwinya × 3 | Three golden fatcakes | R5 |
| Magwinya × 6 | Six golden fatcakes | R8 |

### Chips
| Item | Price |
|------|-------|
| Chips Small | R7 |
| Chips Medium | R10 |
| Chips Large | R15 |

### Drinks
| Item | Description | Price |
|------|-------------|-------|
| Cold Drink (can) | 330ml — Coke, Sprite, Fanta | R15 |
| Energy Drink | 500ml can | R20 |

---

## WhatsApp Integration

- Shop number: `+27 60 587 2336`
- Message format pre-filled in `wa.me` link:
  ```
  Hi Engadini! I'd like to order:

  2× Kota Deluxe — R66
  1× Chips Large — R15
  1× Cold Drink — R15

  Total: R96

  Order #024
  ```
- Customer taps Send in their WhatsApp app — this IS the order confirmation
- Firebase write happens at the same moment (before WhatsApp opens)

---

## Firebase Setup

- Free Spark plan — sufficient for this volume
- Realtime Database rules: public write for `/orders` (customers create orders), public read restricted to kitchen PIN session via security rules or client-side PIN gate
- Config keys stored in `firebase-config.js` (safe to expose — Firebase security rules protect the data)

---

## Business Info

| Field | Value |
|-------|-------|
| Name | Engadini |
| Address | 02413 Mncube St, Dube, Soweto, 1800 |
| Phone | 060 587 2336 |
| Hours | Mon–Sun, 7:30am – 6:00pm |
| Google Rating | 4.0 ⭐ |

---

## Verification

1. Open `index.html` in browser — menu renders, add items, cart bar appears, WhatsApp button opens pre-filled message
2. Open `kitchen.html` — PIN gate shows, enter `1234`, columns render
3. Place test order on customer page — card appears in "New Orders" column on kitchen screen within 1–2 seconds
4. Click "Start Making" — card moves to "Making Now"
5. Click "Mark as Ready" — card moves to "Done Today"
6. Throttle to offline in DevTools — customer menu still loads from service worker cache
7. Install PWA to home screen on Android — opens standalone, no browser chrome
