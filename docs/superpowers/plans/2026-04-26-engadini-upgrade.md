# Engadini Visuals & Customer Experience Upgrade — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.
>
> **No test framework exists** in this vanilla-JS PWA. TDD is adapted: each task has a "verify in browser" step with concrete what-to-check criteria. Run `python -m http.server 8000` (or any static server) from the project root and open `http://localhost:8000` to verify. The plan calls out exactly what to look for at each checkpoint. Commit after each verified task.

**Goal:** Upgrade the Engadini PWA with the "Soweto Street" editorial visual direction, six ordering UX improvements (per-item customisation, pickup-time picker, qty stepper, photo-first cards, order-confirmation screen, "order again"), and four trust signals (Google reviews, kitchen gallery, embedded map, "Open · til 6pm" status).

**Architecture:** Pure additive refactor of the existing single-page PWA. No build step, no new dependencies, no backend changes. The existing Supabase orders table and `next_order_number` RPC stay; we add `pickup_time` and per-item `modifiers` to the order payload. The customisation modal, pickup picker, and confirmation screen live inside the existing bottom-sheet flow. Trust sections are new HTML appended between the menu and footer.

**Tech Stack:** Vanilla HTML/CSS/JS (ES modules), Supabase JS SDK, Google Fonts (Fraunces replaces Playfair Display), service worker for PWA caching.

---

## Spec & references

- Spec: `docs/superpowers/specs/2026-04-26-engadini-upgrade-design.md`
- Visual reference mockup: `.superpowers/brainstorm/1681-1777175107/content/full-design.html` (open at `http://localhost:61659` if the brainstorm server is still running, or open the file directly)
- Existing prior plan: `docs/superpowers/plans/2026-04-15-engadini-pwa.md` (still valid; this plan is an upgrade layer on top)

## File structure

| File | Status | Responsibility |
|---|---|---|
| `index.html` | modify | Add modifier-modal markup, pickup picker section, reviews strip, kitchen gallery, map section, confirmation-view inside bottom sheet. |
| `css/style.css` | rewrite tokens; modify components; add new components | Token refresh; redesigned hero/cards/list; new styles for modifier modal, pickup picker, reviews, gallery, map, confirmation. |
| `js/menu.js` | modify | Add `modifiers` array per item where relevant. |
| `js/cart.js` | modify | Cart line gains `modifiers`, `unitPrice`, `lineTotal`; `addItem` accepts modifier state; `removeItem` keyed by composite line key. |
| `js/orders.js` | modify | Updated payload (`pickup_time`, per-item modifiers); updated WA message format; localStorage fallback for order number. |
| `js/app.js` | modify | Wire modifier modal, pickup picker, confirmation view, "order again", reviews/gallery/map render. |
| `js/reviews.js` | **create** | Small array of curated Google review quotes. |
| `js/lastOrder.js` | **create** | localStorage helpers for "order again". |
| `js/kitchen.js` | modify | Render `pickup_time` badge + per-item modifier chips. |
| `css/kitchen.css` | modify | Palette refresh to match site tokens; styles for pickup badge + modifier chips. |
| `kitchen.html` | modify | Swap Playfair → Fraunces in font link. |
| `sw.js` | modify | Bump cache version; add Fraunces font URL; add `/js/reviews.js` and `/js/lastOrder.js`. |
| `assets/food/kota-1..7.jpg` | already present | wired into menu mapping (some already wired). |
| `assets/food/kitchen-*.jpg` | **create** (copy from repo root) | 4 kitchen shots for the gallery section. |

---

## Task 1: Visual tokens — palette, fonts, kitchen palette refresh

**Files:**
- Modify: `css/style.css:1-18`
- Modify: `index.html:11`
- Modify: `kitchen.html:7`
- Modify: `css/kitchen.css:14`

- [ ] **Step 1: Replace `:root` tokens in `css/style.css`**

Replace lines 1-18 of `css/style.css` with:

```css
/* ── Design Tokens ─────────────────────────────────── */
:root {
  --primary:    #BF360C;
  --primary-lt: #E64A19;
  --amber:      #FFB300;
  --cream:      #fbf6ee;
  --cream-mid:  #f4ecdf;
  --cream-drk:  #ece2d1;
  --dark:       #14110e;
  --dark-mid:   #2a1a10;
  --text:       #1a1a1a;
  --muted:      #8a7e70;
  --green:      #25D366;
  --radius:     10px;
  --font-serif: 'Fraunces', 'Playfair Display', Georgia, serif;
  --font-cond:  'Barlow Condensed', 'Arial Narrow', sans-serif;
  --font-body:  'Barlow', system-ui, Arial, sans-serif;
}
```

- [ ] **Step 2: Update Google Fonts link in `index.html`**

Replace line 11 (the `<link href="https://fonts.googleapis.com/...">` line) with:

```html
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,700;0,9..144,900;1,9..144,700;1,9..144,900&family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
```

- [ ] **Step 3: Update Google Fonts link in `kitchen.html`**

Replace line 7 with:

```html
  <link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,700;0,9..144,900;1,9..144,900&family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
```

- [ ] **Step 4: Update `--font-serif` in `css/kitchen.css`**

In `css/kitchen.css`, change line 14 from:

```css
  --font-serif: 'Playfair Display', Georgia, serif;
```

to:

```css
  --font-serif: 'Fraunces', 'Playfair Display', Georgia, serif;
```

- [ ] **Step 5: Verify in browser**

Start a static server: `python -m http.server 8000` (run from project root).

Open `http://localhost:8000`. Verify:
- The "Engadini" logo in the nav and hero now renders in Fraunces (look for the slightly more contrasted serif strokes vs the previous Playfair).
- Cream background looks the same warm tone (`#fbf6ee` is barely different from `#fffaf4`).
- No layout breakage; all text still renders.

Open `http://localhost:8000/kitchen.html` (no need to enter PIN). Verify the "Engadini" topbar logo also renders in Fraunces.

- [ ] **Step 6: Commit**

```bash
git add css/style.css css/kitchen.css index.html kitchen.html
git commit -m "refactor: swap Playfair → Fraunces, refresh design tokens"
```

---

## Task 2: Nav — "Open · til 6pm" status

**Files:**
- Modify: `js/app.js:5-23`

- [ ] **Step 1: Replace the `isOpen()` and `updateOpenStatus()` functions in `js/app.js`**

Replace lines 5-23 of `js/app.js` with:

```js
// ── Open/Closed status ──────────────────────────────
const OPEN_HOUR = 7.5;   // 7:30
const CLOSE_HOUR = 18;   // 18:00

function isOpen() {
  const now = new Date();
  const mins = now.getHours() * 60 + now.getMinutes();
  return mins >= OPEN_HOUR * 60 && mins < CLOSE_HOUR * 60;
}

function formatHour(h) {
  const hour = Math.floor(h);
  const m = Math.round((h - hour) * 60);
  const suffix = hour >= 12 ? 'pm' : 'am';
  const displayH = ((hour + 11) % 12) + 1;
  return m === 0 ? `${displayH}${suffix}` : `${displayH}:${String(m).padStart(2,'0')}${suffix}`;
}

function updateOpenStatus() {
  const el = document.getElementById('navStatus');
  if (isOpen()) {
    el.textContent = `Open · til ${formatHour(CLOSE_HOUR)}`;
    el.className = 'nav-status';
  } else {
    el.textContent = `Closed · opens ${formatHour(OPEN_HOUR)}`;
    el.className = 'nav-status closed';
  }
}
```

- [ ] **Step 2: Verify in browser**

Reload `http://localhost:8000`. Verify:
- The nav status pill now reads "Open · til 6pm" (during business hours) or "Closed · opens 7:30am" (outside).
- The green dot still pulses when open, red when closed.

- [ ] **Step 3: Commit**

```bash
git add js/app.js
git commit -m "feat: friendlier nav status — 'Open · til 6pm'"
```

---

## Task 3: Hero — full-bleed photo, italic serif headline, two CTAs

**Files:**
- Modify: `index.html:23-29`
- Modify: `css/style.css:60-97`

- [ ] **Step 1: Replace the `<section class="hero">` block in `index.html`**

Replace lines 23-29 with:

```html
  <section class="hero">
    <img class="hero-bg" src="/assets/food/kota-3.jpg" alt="" loading="eager">
    <div class="hero-overlay"></div>
    <div class="hero-badge"><strong>4.0</strong>★<br>Google</div>
    <div class="hero-content">
      <div class="hero-label">Dube · Soweto · est. street</div>
      <h1 class="hero-title">Kotas<br><em>worth the</em><br>walk.</h1>
      <p class="hero-sub">Fresh-pressed bread. Loaded your way.<br>Pick up in 15.</p>
      <div class="hero-ctas">
        <a href="#menu" class="hero-cta">View Menu →</a>
      </div>
    </div>
  </section>
```

(Note: the "Our Story" CTA is omitted until story copy exists. Easy to add later: a second `<a class="hero-cta alt">Our Story</a>` inside `.hero-ctas`.)

- [ ] **Step 2: Replace the hero CSS block in `css/style.css`**

Replace lines 60-97 (the entire `/* ── Hero ── */` section through the `.hero-badge` rule) with:

```css
/* ── Hero ───────────────────────────────────────────── */
.hero {
  position: relative; height: 78vh; min-height: 480px; max-height: 640px;
  background: var(--dark); overflow: hidden;
  display: flex; flex-direction: column; justify-content: flex-end;
}
.hero-bg {
  position: absolute; inset: 0;
  width: 100%; height: 100%; object-fit: cover;
  filter: contrast(1.05) saturate(0.9);
}
.hero-overlay {
  position: absolute; inset: 0;
  background: linear-gradient(180deg, rgba(0,0,0,0.15) 0%, rgba(0,0,0,0.35) 50%, rgba(20,17,14,0.92) 100%);
}
.hero-content { position: relative; z-index: 2; padding: 24px 22px 32px; color: white; }
.hero-label {
  font-family: var(--font-cond); font-size: 11px; font-weight: 700;
  letter-spacing: 4px; color: var(--amber); text-transform: uppercase; margin-bottom: 10px;
}
.hero-title {
  font-family: var(--font-serif); font-style: italic; font-weight: 900;
  font-size: 50px; line-height: 0.95; color: white; margin-bottom: 12px;
  letter-spacing: -1px;
}
.hero-title em { font-style: normal; color: var(--amber); }
.hero-sub { font-size: 13px; color: rgba(255,255,255,0.78); margin-bottom: 20px; line-height: 1.55; }
.hero-ctas { display: flex; gap: 10px; flex-wrap: wrap; }
.hero-cta {
  display: inline-block; background: var(--amber); color: var(--dark);
  font-family: var(--font-cond); font-size: 13px; font-weight: 800;
  letter-spacing: 1.5px; text-transform: uppercase;
  padding: 12px 22px; border-radius: 2px;
}
.hero-cta.alt { background: transparent; color: white; border: 1px solid rgba(255,255,255,0.4); }
.hero-badge {
  position: absolute; top: 22px; right: 22px;
  background: var(--amber); color: var(--dark);
  border-radius: 50%; width: 60px; height: 60px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  font-family: var(--font-cond); font-size: 9px; font-weight: 800;
  text-align: center; text-transform: uppercase; line-height: 1.2;
  z-index: 3; box-shadow: 0 4px 14px rgba(0,0,0,0.4);
}
.hero-badge strong { font-size: 14px; line-height: 1; }
```

- [ ] **Step 3: Verify in browser**

Reload `http://localhost:8000`. Verify:
- A real kota photo fills the hero (kota-3.jpg).
- A dark gradient covers the bottom 60% so the text is legible.
- Headline is italic Fraunces, "worth the" sits between two non-italic lines, "worth the" is amber.
- Amber Google rating disc is in the top-right.
- "View Menu →" CTA is amber, button-shaped.
- Tapping the CTA scrolls smoothly down to the menu.
- No horizontal scroll; hero looks good on a 375px-wide viewport (Chrome DevTools mobile).

- [ ] **Step 4: Commit**

```bash
git add index.html css/style.css
git commit -m "feat: editorial hero — full-bleed kota photo, italic Fraunces headline"
```

---

## Task 4: Featured cards — dark, photo-led, larger imagery

**Files:**
- Modify: `css/style.css:127-167`

- [ ] **Step 1: Replace the featured-card CSS block**

Replace the CSS rules for `.featured-scroll`, `.featured-card`, `.card-img`, `.card-body`, `.card-name`, `.card-desc`, `.card-footer`, `.card-price`, `.add-btn` (lines 127-167) with:

```css
/* Featured horizontal scroll */
.featured-scroll {
  display: flex; gap: 12px; padding: 16px 20px;
  overflow-x: auto; scrollbar-width: none;
}
.featured-scroll::-webkit-scrollbar { display: none; }

.featured-card {
  background: var(--dark); color: white; border-radius: 14px;
  min-width: 220px; max-width: 220px;
  box-shadow: 0 4px 16px rgba(20,17,14,0.18);
  overflow: hidden; flex-shrink: 0;
  cursor: pointer; transition: transform 0.15s;
}
.featured-card:active { transform: scale(0.98); }
.card-img {
  width: 100%; height: 170px;
  overflow: hidden; position: relative;
}
.card-img img {
  width: 100%; height: 100%; object-fit: cover; display: block;
  filter: contrast(1.05) saturate(0.95);
}
.card-img-fallback {
  width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center; font-size: 50px;
}
.card-body { padding: 12px 14px 14px; }
.card-name {
  font-family: var(--font-cond); font-size: 15px; font-weight: 800;
  text-transform: uppercase; letter-spacing: 0.5px; line-height: 1.2;
}
.card-desc { font-size: 11px; color: rgba(255,255,255,0.55); margin-top: 4px; line-height: 1.4; }
.card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 12px; }
.card-price {
  font-family: var(--font-cond); font-size: 24px; font-weight: 900;
  color: var(--amber); letter-spacing: -0.5px; line-height: 1;
}
.card-price small { font-size: 13px; font-weight: 600; color: rgba(255,179,0,0.7); }
.add-btn {
  background: var(--amber); color: var(--dark); border: none;
  width: 32px; height: 32px; border-radius: 8px;
  font-size: 22px; display: flex; align-items: center; justify-content: center;
  font-weight: 300; line-height: 1;
}
.add-btn:hover { background: #FFA000; }
.add-btn:active { transform: scale(0.92); }
```

- [ ] **Step 2: Verify in browser**

Reload `http://localhost:8000`. Verify:
- The featured "Kotas" cards are now dark with white text.
- Photos fill ~170px tall (visibly larger than before).
- Amber price + amber `+` button pop against the dark background.
- Horizontal scroll still works smoothly.
- Tapping the `+` button still adds to cart (cart count increments).

- [ ] **Step 3: Commit**

```bash
git add css/style.css
git commit -m "feat: dark photo-led featured cards"
```

---

## Task 5: List items — real photo thumbnails

**Files:**
- Modify: `js/app.js:88-111` (the list-item rendering)
- Modify: `css/style.css:175-205`

- [ ] **Step 1: Update list-item rendering in `js/app.js`**

Replace lines 86-111 of `js/app.js` (the `if (list.length > 0) { ... }` block through `}`) with:

```js
  if (list.length > 0) {
    dividerEl.style.display = featured.length > 0 ? 'block' : 'none';
    listEl.innerHTML = list.map(item => `
      <div class="list-item" onclick="handleItemTap('${item.id}')">
        <div class="list-thumb">
          ${item.image
            ? `<img src="/assets/food/${item.image}" alt="${item.name}" loading="lazy"
                   onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">
               <span class="list-thumb-fallback" style="display:none;background:${thumbBg(item.category)}">${item.emoji}</span>`
            : `<span class="list-thumb-fallback" style="background:${thumbBg(item.category)}">${item.emoji}</span>`}
        </div>
        <div class="list-info">
          <div class="list-name">${item.name}</div>
          <div class="list-desc">${item.desc}</div>
        </div>
        <div class="list-right">
          <div class="list-price"><small>R</small>${item.price}</div>
          <button class="list-add" onclick="event.stopPropagation();handleAdd('${item.id}')">+</button>
        </div>
      </div>
    `).join('');
  } else {
    dividerEl.style.display = 'none';
    listEl.innerHTML = '';
  }
```

(`handleItemTap` will be defined in Task 8 — for now, calling it on a non-modifier item will be a no-op once defined. To avoid a `ReferenceError` until Task 8, also add this stub at the bottom of `js/app.js`, just above the `// ── Boot ──` line:

```js
window.handleItemTap = function(itemId) {
  // Replaced in Task 8 with modal opener
  handleAdd(itemId);
};
```
)

- [ ] **Step 2: Update list-item CSS in `css/style.css`**

Replace lines 175-205 (the `.list-items` through `.list-add` rules) with:

```css
.list-items { padding: 0 20px 100px; }
.list-item {
  display: flex; align-items: center; gap: 0;
  padding: 12px 0; border-bottom: 1px solid var(--cream-drk);
  cursor: pointer; transition: background 0.15s;
}
.list-item:active { background: rgba(20,17,14,0.04); }
.list-item:last-child { border-bottom: none; }
.list-thumb {
  width: 64px; height: 64px; border-radius: var(--radius);
  overflow: hidden; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  background: var(--cream-mid);
}
.list-thumb img {
  width: 100%; height: 100%; object-fit: cover; display: block;
  filter: contrast(1.05) saturate(0.95);
}
.list-thumb-fallback {
  width: 100%; height: 100%;
  display: flex; align-items: center; justify-content: center; font-size: 26px;
}
.list-info { flex: 1; padding: 0 12px; min-width: 0; }
.list-name {
  font-family: var(--font-cond); font-size: 16px; font-weight: 800;
  text-transform: uppercase; letter-spacing: 0.5px;
}
.list-desc { font-size: 11.5px; color: var(--muted); margin-top: 2px; line-height: 1.4; }
.list-right { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex-shrink: 0; }
.list-price {
  font-family: var(--font-cond); font-size: 20px; font-weight: 900;
  color: var(--primary); letter-spacing: -0.5px;
}
.list-price small { font-size: 12px; font-weight: 600; }
.list-add {
  background: var(--primary); color: white; border: none;
  width: 28px; height: 28px; border-radius: 7px;
  font-size: 18px; display: flex; align-items: center; justify-content: center;
  font-weight: 300;
}
.list-add:hover { background: var(--primary-lt); }
```

- [ ] **Step 3: Verify in browser**

Reload `http://localhost:8000`. Switch to "Magwinya" tab to see list items without images, then "Kotas" tab to see featured cards. Verify:
- Items with `image: null` (Magwinya, Chips, Drinks) still show the emoji thumbnail with a coloured background.
- Items with images would show the real photo (none in the list category yet — we'll add in Task 7).
- Tapping the `+` button still adds to cart, tapping the row itself doesn't error (calls `handleItemTap` which falls through to `handleAdd` for now).

- [ ] **Step 4: Commit**

```bash
git add js/app.js css/style.css
git commit -m "feat: list items — real photo thumbnails with emoji fallback"
```

---

## Task 6: Section header + tabs — italic serif title, dark/amber active tab

**Files:**
- Modify: `css/style.css:99-124`

- [ ] **Step 1: Replace the menu-section / header / tabs CSS**

Replace lines 99-124 (the `.menu-section` through `.tab.active` rules) with:

```css
/* ── Menu Section ───────────────────────────────────── */
.menu-section { background: var(--cream); }
.section-header {
  padding: 26px 20px 0;
  display: flex; justify-content: space-between; align-items: baseline;
}
.section-title {
  font-family: var(--font-serif); font-style: italic;
  font-size: 30px; font-weight: 900; color: var(--dark);
  letter-spacing: -0.5px;
}
.section-count {
  font-family: var(--font-cond); font-size: 12px; color: var(--muted);
  font-weight: 600; letter-spacing: 1px; text-transform: uppercase;
}

/* Category tabs */
.category-tabs {
  display: flex; padding: 14px 20px 0; gap: 6px;
  overflow-x: auto; scrollbar-width: none;
}
.category-tabs::-webkit-scrollbar { display: none; }
.tab {
  font-family: var(--font-cond); font-size: 12px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 1px;
  padding: 8px 16px; border-radius: 100px;
  color: var(--muted); white-space: nowrap; border: none;
  background: transparent;
}
.tab.active { color: var(--amber); background: var(--dark); }
```

- [ ] **Step 2: Verify in browser**

Reload `http://localhost:8000`. Verify:
- "The Menu" title is now italic Fraunces, larger.
- Active tab pill is dark with amber text (e.g., "Kotas" by default).
- Clicking another tab swaps the dark pill correctly.

- [ ] **Step 3: Commit**

```bash
git add css/style.css
git commit -m "style: italic serif menu title, dark/amber active tab"
```

---

## Task 7: Menu data — wire photos to all items, define modifiers

**Files:**
- Modify: `js/menu.js`
- Copy: `assets/food/kota-5.jpg` → keep in `assets/food/` (already there)
- Copy: `assets/food/kota-6.jpg`, `kota-7.jpg` → keep (already there)

- [ ] **Step 1: Replace the entire MENU array in `js/menu.js`**

Replace lines 3-128 of `js/menu.js` with:

```js
export const MENU = [
  // ── Kotas ──────────────────────────────────────────
  {
    id: 'kota-basic',
    category: 'kotas',
    name: 'Kota Basic',
    desc: 'Quarter bread, chips, polony, atchar',
    price: 16,
    image: 'kota-1.jpg',
    emoji: '🍞',
    featured: true,
    modifiers: [
      { id: 'atchar', name: 'Atchar',         type: 'toggle', defaultOn: true },
      { id: 'chilli', name: 'Extra chilli',   type: 'extra',  priceAdd: 0 },
      { id: 'cheese', name: 'Add cheese',     type: 'extra',  priceAdd: 5 }
    ]
  },
  {
    id: 'kota-russian',
    category: 'kotas',
    name: 'Kota Russian',
    desc: 'Quarter bread, chips, russian sausage, atchar',
    price: 20,
    image: 'kota-2.jpg',
    emoji: '🥪',
    featured: true,
    modifiers: [
      { id: 'russian', name: 'Russian',       type: 'toggle', defaultOn: true },
      { id: 'atchar',  name: 'Atchar',        type: 'toggle', defaultOn: true },
      { id: 'cheese',  name: 'Add cheese',    type: 'extra',  priceAdd: 5 }
    ]
  },
  {
    id: 'kota-special',
    category: 'kotas',
    name: 'Kota Special',
    desc: 'Quarter bread, chips, polony, egg, cheese, atchar',
    price: 25,
    image: 'kota-3.jpg',
    emoji: '🥖',
    featured: true,
    modifiers: [
      { id: 'polony', name: 'Polony',         type: 'toggle', defaultOn: true },
      { id: 'egg',    name: 'Fried egg',      type: 'toggle', defaultOn: true },
      { id: 'cheese', name: 'Cheese',         type: 'toggle', defaultOn: true },
      { id: 'atchar', name: 'Atchar',         type: 'toggle', defaultOn: true },
      { id: 'extra-cheese', name: 'Extra cheese', type: 'extra', priceAdd: 5 }
    ]
  },
  {
    id: 'kota-deluxe',
    category: 'kotas',
    name: 'Kota Deluxe',
    desc: 'Quarter bread, chips, beef patty, cheese, fried egg, sauce',
    price: 33,
    image: 'kota-4.jpg',
    emoji: '🌯',
    featured: true,
    modifiers: [
      { id: 'patty',  name: 'Beef patty',     type: 'toggle', defaultOn: true },
      { id: 'cheese', name: 'Cheese',         type: 'toggle', defaultOn: true },
      { id: 'egg',    name: 'Fried egg',      type: 'toggle', defaultOn: true },
      { id: 'sauce',  name: 'Sauce',          type: 'toggle', defaultOn: true },
      { id: 'bacon',  name: 'Add bacon',      type: 'extra',  priceAdd: 8 }
    ]
  },
  // ── Magwinya ────────────────────────────────────────
  { id: 'magwinya-1', category: 'magwinya', name: 'Magwinya × 1', desc: 'Golden fried fatcake, fresh daily', price: 2, image: null, emoji: '🫓', featured: false },
  { id: 'magwinya-3', category: 'magwinya', name: 'Magwinya × 3', desc: 'Three golden fatcakes',           price: 5, image: null, emoji: '🫓', featured: false },
  { id: 'magwinya-6', category: 'magwinya', name: 'Magwinya × 6', desc: 'Six golden fatcakes',             price: 8, image: null, emoji: '🫓', featured: false },
  // ── Chips ───────────────────────────────────────────
  { id: 'chips-small',  category: 'chips', name: 'Chips Small',  desc: 'Crispy, salted, hot out the fryer', price: 7,  image: null, emoji: '🍟', featured: false },
  { id: 'chips-medium', category: 'chips', name: 'Chips Medium', desc: 'Crispy, salted, hot out the fryer', price: 10, image: null, emoji: '🍟', featured: false },
  { id: 'chips-large',  category: 'chips', name: 'Chips Large',  desc: 'Crispy, salted, hot out the fryer', price: 15, image: null, emoji: '🍟', featured: false },
  // ── Drinks ──────────────────────────────────────────
  { id: 'cold-drink',   category: 'drinks', name: 'Cold Drink',   desc: '330ml can — Coke, Sprite, Fanta', price: 15, image: null, emoji: '🥤', featured: false },
  { id: 'energy-drink', category: 'drinks', name: 'Energy Drink', desc: '500ml can',                       price: 20, image: null, emoji: '⚡', featured: false }
];
```

(Item types without `modifiers` (magwinya, chips, drinks) tap-add directly with no modal. Modifier defaults: items with `defaultOn: true` are "in" by default; `extra` types default to "off".)

- [ ] **Step 2: Verify in browser**

Reload `http://localhost:8000`. Verify:
- All four kota cards still render with their images.
- Tapping the `+` on a kota card still adds to cart (still uses old `handleAdd`; modifier modal comes in Task 8).
- Magwinya / Chips / Drinks tabs still show emoji thumbnails.

- [ ] **Step 3: Commit**

```bash
git add js/menu.js
git commit -m "feat: define modifier schema per kota"
```

---

## Task 8: Customisation modal — markup, styling, open/close, modifier toggling, qty stepper

This is the largest task. Sub-steps below build it incrementally.

**Files:**
- Modify: `index.html` — add modifier-modal markup before the existing bottom sheet
- Modify: `css/style.css` — add modifier-modal styles
- Modify: `js/app.js` — modal open/close, modifier state, "Add to cart" wiring
- Modify: `js/cart.js` — accept modifier state when adding

- [ ] **Step 1: Add modifier-modal HTML to `index.html`**

In `index.html`, find the line `<!-- Bottom sheet for order confirmation -->` (around line 53). Insert the following block immediately *before* that comment:

```html
  <!-- Item customisation modal -->
  <div class="mod-overlay" id="modOverlay" onclick="closeModModal()"></div>
  <div class="mod-sheet" id="modSheet">
    <div class="mod-handle"></div>
    <div class="mod-img" id="modImg"></div>
    <div class="mod-body">
      <h3 class="mod-title" id="modTitle"></h3>
      <p class="mod-desc" id="modDesc"></p>
      <div class="mod-list" id="modList"></div>
      <div class="mod-row mod-qty-row">
        <span class="mod-label">Quantity</span>
        <div class="mod-stepper">
          <button onclick="modStep(-1)" aria-label="Decrease">−</button>
          <span id="modQty">1</span>
          <button onclick="modStep(1)" aria-label="Increase">+</button>
        </div>
      </div>
      <div class="mod-note-row">
        <label for="modNote">Anything else? <span>(optional)</span></label>
        <input type="text" id="modNote" placeholder="e.g. cut in half">
      </div>
      <button class="mod-add-btn" id="modAddBtn">Add to cart — R<span id="modTotal">0</span></button>
    </div>
  </div>
```

- [ ] **Step 2: Add modifier-modal CSS to `css/style.css`**

Append to the end of `css/style.css`:

```css
/* ── Customisation modal ────────────────────────────── */
.mod-overlay {
  display: none; position: fixed; inset: 0; z-index: 280;
  background: rgba(20,17,14,0.55);
}
.mod-overlay.open { display: block; }
.mod-sheet {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 281;
  background: var(--cream); border-radius: 20px 20px 0 0;
  transform: translateY(100%); transition: transform 0.28s ease;
  max-height: 92vh; display: flex; flex-direction: column;
  overflow: hidden;
}
.mod-sheet.open { transform: translateY(0); }
.mod-handle { width: 40px; height: 4px; background: #ddd; border-radius: 2px; margin: 10px auto 0; flex-shrink: 0; }
.mod-img { width: 100%; height: 180px; background: var(--dark); flex-shrink: 0; overflow: hidden; }
.mod-img img { width: 100%; height: 100%; object-fit: cover; filter: contrast(1.05) saturate(0.95); }
.mod-body { padding: 18px 22px 24px; overflow-y: auto; flex: 1; }
.mod-title {
  font-family: var(--font-serif); font-style: italic; font-weight: 900;
  font-size: 26px; color: var(--dark); margin-bottom: 4px;
}
.mod-desc { font-size: 13px; color: var(--muted); line-height: 1.5; margin-bottom: 16px; }
.mod-list { margin: 8px 0 16px; }
.mod-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 12px 0; border-bottom: 1px solid var(--cream-drk);
  font-size: 14px; color: var(--text);
}
.mod-row:last-child { border-bottom: none; }
.mod-label { font-family: var(--font-body); font-weight: 500; }
.mod-pill {
  font-family: var(--font-cond); font-size: 11px; font-weight: 800;
  padding: 4px 12px; border-radius: 100px; text-transform: uppercase;
  letter-spacing: 0.5px; cursor: pointer; transition: background 0.15s;
  border: 1.5px solid transparent;
}
.mod-pill.in     { background: var(--primary); color: white; }
.mod-pill.skip   { background: white; color: var(--muted); border-color: #ddd; }
.mod-pill.add    { background: var(--primary); color: white; }
.mod-pill.off    { background: white; color: var(--muted); border-color: #ddd; }
.mod-qty-row { padding: 14px 0; }
.mod-stepper { display: flex; align-items: center; gap: 14px; font-family: var(--font-cond); font-weight: 800; font-size: 18px; }
.mod-stepper button {
  width: 30px; height: 30px; border: 1.5px solid var(--dark);
  background: white; border-radius: 50%; font-weight: 700; font-size: 16px;
  display: flex; align-items: center; justify-content: center; line-height: 1;
}
.mod-note-row { margin-top: 4px; margin-bottom: 16px; }
.mod-note-row label {
  display: block; font-family: var(--font-cond); font-size: 11px;
  font-weight: 700; text-transform: uppercase; letter-spacing: 1px;
  color: var(--muted); margin-bottom: 6px;
}
.mod-note-row label span { text-transform: none; font-weight: 400; }
.mod-note-row input {
  width: 100%; padding: 11px 14px;
  border: 1.5px solid var(--cream-drk); border-radius: 8px;
  font-size: 15px; background: white; outline: none;
  transition: border-color 0.2s; font-family: inherit;
}
.mod-note-row input:focus { border-color: var(--primary); }
.mod-add-btn {
  width: 100%; background: var(--dark); color: var(--amber); border: none;
  padding: 14px; border-radius: 10px;
  font-family: var(--font-cond); font-size: 15px; font-weight: 800;
  letter-spacing: 1px; text-transform: uppercase;
}
.mod-add-btn:hover { background: var(--dark-mid); }
.mod-add-btn:active { transform: scale(0.98); }
```

- [ ] **Step 3: Replace `addItem` and add a key-builder in `js/cart.js`**

Replace the entire contents of `js/cart.js` with:

```js
// Cart state — plain object, no persistence (refreshing clears cart by design).
// Lines are keyed by composite (itemId + sorted modifier state + note) so two
// "Kota Russian" with different modifiers are separate lines.

const state = {
  items: {}  // { [lineKey]: { item, qty, modifiers, note, unitPrice, lineTotal } }
};

const listeners = [];

function lineKey(itemId, modifiers, note) {
  const modPart = Object.entries(modifiers || {})
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join('|');
  const notePart = (note || '').trim();
  return `${itemId}::${modPart}::${notePart}`;
}

function computeUnitPrice(item, modifiers) {
  let price = item.price;
  if (item.modifiers && modifiers) {
    item.modifiers.forEach(m => {
      if (m.type === 'extra' && modifiers[m.id] === 'add') price += m.priceAdd || 0;
    });
  }
  return price;
}

export function addItem(item, modifiers = {}, note = '', qty = 1) {
  const key = lineKey(item.id, modifiers, note);
  if (state.items[key]) {
    state.items[key].qty += qty;
    state.items[key].lineTotal = state.items[key].unitPrice * state.items[key].qty;
  } else {
    const unitPrice = computeUnitPrice(item, modifiers);
    state.items[key] = {
      item, qty, modifiers, note,
      unitPrice,
      lineTotal: unitPrice * qty
    };
  }
  _notify();
}

export function setQty(key, qty) {
  if (!state.items[key]) return;
  if (qty <= 0) {
    delete state.items[key];
  } else {
    state.items[key].qty = qty;
    state.items[key].lineTotal = state.items[key].unitPrice * qty;
  }
  _notify();
}

export function removeLine(key) {
  delete state.items[key];
  _notify();
}

export function clearCart() {
  state.items = {};
  _notify();
}

export function getItems() {
  return Object.entries(state.items).map(([key, line]) => ({ key, ...line }));
}

export function getCount() {
  return Object.values(state.items).reduce((s, e) => s + e.qty, 0);
}

export function getTotal() {
  return Object.values(state.items).reduce((s, e) => s + e.lineTotal, 0);
}

export function isEmpty() {
  return Object.keys(state.items).length === 0;
}

export function subscribe(fn) {
  listeners.push(fn);
  return () => { const i = listeners.indexOf(fn); if (i > -1) listeners.splice(i, 1); };
}

function _notify() {
  listeners.forEach(fn => fn({ items: getItems(), count: getCount(), total: getTotal() }));
}
```

- [ ] **Step 4: Replace modal stub + add modal logic in `js/app.js`**

Find the line `window.handleItemTap = function(itemId) {` (added in Task 5) and replace that whole stub function with:

```js
// ── Customisation modal ──────────────────────────────
const modState = {
  item: null,
  modifiers: {},   // { [modifierId]: 'in'|'skip'|'add'|'off' }
  qty: 1,
  note: ''
};

window.handleItemTap = function(itemId) {
  const item = MENU.find(i => i.id === itemId);
  if (!item) return;
  if (!item.modifiers || item.modifiers.length === 0) {
    // No customisation needed — just add directly
    addItem(item);
    return;
  }
  openModModal(item);
};

function openModModal(item) {
  modState.item = item;
  modState.qty = 1;
  modState.note = '';
  modState.modifiers = {};
  item.modifiers.forEach(m => {
    if (m.type === 'toggle') modState.modifiers[m.id] = m.defaultOn ? 'in' : 'skip';
    if (m.type === 'extra')  modState.modifiers[m.id] = 'off';
  });

  // Image
  const imgEl = document.getElementById('modImg');
  imgEl.innerHTML = item.image
    ? `<img src="/assets/food/${item.image}" alt="${item.name}">`
    : `<div style="width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:64px">${item.emoji}</div>`;

  document.getElementById('modTitle').textContent = item.name;
  document.getElementById('modDesc').textContent = item.desc;
  document.getElementById('modNote').value = '';
  document.getElementById('modQty').textContent = '1';
  renderModList();
  renderModTotal();

  document.getElementById('modOverlay').classList.add('open');
  document.getElementById('modSheet').classList.add('open');
}

window.closeModModal = function() {
  document.getElementById('modOverlay').classList.remove('open');
  document.getElementById('modSheet').classList.remove('open');
};

function renderModList() {
  const html = modState.item.modifiers.map(m => {
    const current = modState.modifiers[m.id];
    if (m.type === 'toggle') {
      return `
        <div class="mod-row">
          <span class="mod-label">${m.name}</span>
          <span class="mod-pill ${current === 'in' ? 'in' : 'skip'}"
                onclick="modToggle('${m.id}','toggle')">
            ${current === 'in' ? 'In' : 'Skip'}
          </span>
        </div>`;
    } else {
      const labelExtra = m.priceAdd ? ` (+R${m.priceAdd})` : '';
      return `
        <div class="mod-row">
          <span class="mod-label">${m.name}${labelExtra}</span>
          <span class="mod-pill ${current === 'add' ? 'add' : 'off'}"
                onclick="modToggle('${m.id}','extra')">
            ${current === 'add' ? 'Added' : 'Add'}
          </span>
        </div>`;
    }
  }).join('');
  document.getElementById('modList').innerHTML = html;
}

window.modToggle = function(modId, type) {
  const cur = modState.modifiers[modId];
  if (type === 'toggle') {
    modState.modifiers[modId] = cur === 'in' ? 'skip' : 'in';
  } else {
    modState.modifiers[modId] = cur === 'add' ? 'off' : 'add';
  }
  renderModList();
  renderModTotal();
};

window.modStep = function(delta) {
  modState.qty = Math.max(1, modState.qty + delta);
  document.getElementById('modQty').textContent = modState.qty;
  renderModTotal();
};

function renderModTotal() {
  let unit = modState.item.price;
  modState.item.modifiers.forEach(m => {
    if (m.type === 'extra' && modState.modifiers[m.id] === 'add') unit += m.priceAdd || 0;
  });
  document.getElementById('modTotal').textContent = unit * modState.qty;
}

document.getElementById('modAddBtn').addEventListener('click', () => {
  modState.note = document.getElementById('modNote').value;
  addItem(modState.item, { ...modState.modifiers }, modState.note, modState.qty);
  closeModModal();
});
```

Also update the existing `window.handleAdd` to pass through to the modal for items with modifiers, so the `+` button uses the modal too:

Find and replace:

```js
window.handleAdd = function(itemId) {
  const item = MENU.find(i => i.id === itemId);
  if (item) addItem(item);
};
```

with:

```js
window.handleAdd = function(itemId) {
  // Same path as tapping the row — opens modal if modifiers exist
  handleItemTap(itemId);
};
```

- [ ] **Step 5: Update `openSheet` to use the new cart shape**

Find `function openSheet()` in `js/app.js` and replace it with:

```js
function openSheet() {
  const items = getItems();
  const total = getTotal();

  const lines = items.map(line => {
    const mods = formatModifiersInline(line);
    const noteStr = line.note ? `<div class="summary-note">— ${line.note}</div>` : '';
    return `<div>${line.qty}× ${line.item.name} — R${line.lineTotal}${mods ? `<div class="summary-mods">${mods}</div>` : ''}${noteStr}</div>`;
  }).join('');

  document.getElementById('sheetSummary').innerHTML =
    lines + `<div class="summary-total">Total: R${total}.00</div>`;

  document.getElementById('sheetOverlay').classList.add('open');
  document.getElementById('bottomSheet').classList.add('open');
  document.getElementById('customerName').focus();
}

function formatModifiersInline(line) {
  if (!line.item.modifiers) return '';
  const parts = [];
  line.item.modifiers.forEach(m => {
    const v = line.modifiers[m.id];
    if (m.type === 'toggle' && v === 'skip') parts.push(`no ${m.name.toLowerCase()}`);
    if (m.type === 'extra'  && v === 'add')  parts.push(`+ ${m.name.toLowerCase()}`);
  });
  return parts.join(', ');
}
```

Also append these styles at the end of `css/style.css`:

```css
.summary-mods { font-size: 12px; color: var(--muted); padding-left: 10px; }
.summary-note { font-size: 12px; color: var(--muted); padding-left: 10px; font-style: italic; }
```

- [ ] **Step 6: Make featured cards open the modal too**

In `js/app.js`, find the featured-card render template (in `renderMenu`, the line starting `featuredEl.innerHTML = featured.map(item => \``). Update the outer `<div class="featured-card">` to be tappable, and stop the `+` button from bubbling:

Change:

```js
      <div class="featured-card">
```

to:

```js
      <div class="featured-card" onclick="handleItemTap('${item.id}')">
```

And change:

```js
            <button class="add-btn" onclick="handleAdd('${item.id}')">+</button>
```

to:

```js
            <button class="add-btn" onclick="event.stopPropagation();handleAdd('${item.id}')">+</button>
```

- [ ] **Step 7: Verify in browser**

Reload `http://localhost:8000`. Verify:
- Tapping a Kota featured card opens the modifier modal sliding up from the bottom.
- The kota photo fills the top of the modal, name + description below.
- Each toggleable item (Atchar, Cheese, etc.) shows an "In" pill (orange) or "Skip" pill (white). Tap to swap.
- Each extra (e.g. "Add cheese (+R5)") shows "Add" or "Added" pill.
- Quantity stepper works (- can't go below 1).
- "Add to cart — R{total}" recomputes as you toggle "Add cheese" and as quantity changes.
- Tapping it adds to cart, closes modal.
- Open the cart sheet (tap "Order via WhatsApp" at the bottom strip): each line shows the kota name, qty × price, and a sub-line listing skipped/added modifiers (e.g. "no atchar, + cheese").
- Magwinya / Chips / Drinks add to cart directly (no modal, since they have no `modifiers`).

- [ ] **Step 8: Commit**

```bash
git add index.html css/style.css js/cart.js js/app.js
git commit -m "feat: per-item customisation modal with modifiers and qty stepper"
```

---

## Task 9: Quantity stepper in the cart bottom sheet

**Files:**
- Modify: `js/app.js` — extend `openSheet()` to render qty controls per line and use `setQty`
- Modify: `css/style.css` — styles for in-sheet stepper

- [ ] **Step 1: Update the cart import in `js/app.js`**

Find the import line at the top of `js/app.js`:

```js
import { addItem, getCount, getTotal, getItems, isEmpty, clearCart, subscribe as cartSubscribe } from './cart.js';
```

Replace with:

```js
import { addItem, setQty, getCount, getTotal, getItems, isEmpty, clearCart, subscribe as cartSubscribe } from './cart.js';
```

Also expose `setQty` to inline `onclick` handlers; add this line near the other `window.*` assignments (just below `window.handleItemTap`):

```js
window.cartSetQty = setQty;
```

- [ ] **Step 2: Replace `openSheet()` in `js/app.js`**

Replace the `openSheet()` function (just rewritten in Task 8 step 5) with:

```js
function openSheet() {
  renderSheetSummary();
  document.getElementById('sheetOverlay').classList.add('open');
  document.getElementById('bottomSheet').classList.add('open');
  document.getElementById('customerName').focus();
}

function renderSheetSummary() {
  const items = getItems();
  const total = getTotal();

  const lines = items.map(line => {
    const mods = formatModifiersInline(line);
    const noteStr = line.note ? `<div class="summary-note">— ${line.note}</div>` : '';
    return `
      <div class="summary-line">
        <div class="summary-line-top">
          <span class="summary-line-name">${line.item.name}</span>
          <span class="summary-line-price">R${line.lineTotal}</span>
        </div>
        ${mods ? `<div class="summary-mods">${mods}</div>` : ''}
        ${noteStr}
        <div class="summary-line-stepper">
          <button onclick="cartSetQty('${line.key}', ${line.qty - 1})" aria-label="Decrease">−</button>
          <span>${line.qty}</span>
          <button onclick="cartSetQty('${line.key}', ${line.qty + 1})" aria-label="Increase">+</button>
        </div>
      </div>`;
  }).join('');

  document.getElementById('sheetSummary').innerHTML =
    (items.length ? lines : '<div class="summary-empty">Cart is empty</div>') +
    `<div class="summary-total">Total: R${total}.00</div>`;
}

// Re-render the sheet whenever the cart changes (so steppers update live)
cartSubscribe(() => {
  if (document.getElementById('bottomSheet').classList.contains('open')) {
    renderSheetSummary();
  }
});
```

- [ ] **Step 3: Append stepper styles to `css/style.css`**

Add to the end of `css/style.css`:

```css
.summary-line { padding: 12px 0; border-bottom: 1px solid var(--cream-drk); }
.summary-line:last-of-type { border-bottom: none; }
.summary-line-top { display: flex; justify-content: space-between; align-items: baseline; }
.summary-line-name { font-family: var(--font-cond); font-weight: 800; font-size: 14px; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text); }
.summary-line-price { font-family: var(--font-cond); font-weight: 900; color: var(--primary); font-size: 16px; }
.summary-line-stepper { display: flex; align-items: center; gap: 12px; margin-top: 8px; font-family: var(--font-cond); font-weight: 800; font-size: 15px; color: var(--text); }
.summary-line-stepper button {
  width: 26px; height: 26px; border: 1.5px solid var(--dark);
  background: white; border-radius: 50%; font-size: 14px; line-height: 1;
}
.summary-empty { padding: 12px 0; color: var(--muted); font-style: italic; }
```

- [ ] **Step 4: Verify in browser**

Add a kota to the cart, then tap "Order via WhatsApp". Verify:
- The bottom sheet now shows each cart line with a `− qty +` stepper.
- Tapping `+` increments quantity; line price updates; total updates.
- Tapping `−` decrements; at qty 1, tapping `−` removes the line entirely.
- Mods and notes still show under each line.
- An empty cart shows "Cart is empty".

- [ ] **Step 5: Commit**

```bash
git add js/app.js css/style.css
git commit -m "feat: qty stepper in cart bottom sheet"
```

---

## Task 10: Pickup time picker

**Files:**
- Modify: `index.html` — add picker section above the order strip
- Modify: `css/style.css` — picker styles
- Modify: `js/app.js` — picker state + render

- [ ] **Step 1: Add pickup-time markup to `index.html`**

In `index.html`, find the `<!-- ... -->` order-strip block (around line 42). Insert this immediately *before* the order-strip block:

```html
  <!-- Pickup time picker -->
  <section class="pickup-section" id="pickupSection" style="display:none">
    <div class="pickup-tag">Pickup time</div>
    <div class="pickup-opts" id="pickupOpts">
      <button class="pickup-opt selected" data-kind="now" onclick="setPickup('now')">Now <span>~15 min</span></button>
      <button class="pickup-opt" data-kind="plus30" onclick="setPickup('plus30')">+30 min</button>
      <button class="pickup-opt" data-kind="custom" onclick="openCustomPickup()">Pick a time</button>
    </div>
    <input type="time" id="pickupCustom" style="display:none">
    <div class="pickup-summary" id="pickupSummary"></div>
  </section>
```

- [ ] **Step 2: Append pickup CSS to `css/style.css`**

```css
/* ── Pickup time ────────────────────────────────────── */
.pickup-section { background: var(--dark); color: white; padding: 18px 22px; }
.pickup-tag { font-family: var(--font-cond); font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: var(--amber); font-weight: 700; margin-bottom: 10px; }
.pickup-opts { display: flex; gap: 8px; }
.pickup-opt {
  flex: 1; background: rgba(255,255,255,0.07); color: white;
  border: 1.5px solid transparent; padding: 12px 8px;
  font-family: var(--font-cond); font-size: 13px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.5px; border-radius: 8px;
  display: flex; flex-direction: column; align-items: center; gap: 2px;
  cursor: pointer; transition: background 0.15s;
}
.pickup-opt span { font-size: 10px; font-weight: 600; opacity: 0.7; letter-spacing: 0.5px; }
.pickup-opt.selected { background: var(--amber); color: var(--dark); border-color: var(--amber); }
.pickup-opt.selected span { opacity: 0.85; }
.pickup-summary { margin-top: 10px; font-family: var(--font-cond); font-size: 12px; color: var(--amber); letter-spacing: 1px; text-transform: uppercase; min-height: 14px; }
#pickupCustom {
  margin-top: 10px; padding: 10px 14px; border-radius: 8px;
  background: white; color: var(--dark); border: none;
  font-family: var(--font-body); font-size: 16px; width: 100%;
}
```

- [ ] **Step 3: Add pickup state + render in `js/app.js`**

Append at the end of `js/app.js` (before the `// ── Boot ──` line):

```js
// ── Pickup time ──────────────────────────────────────
const pickupState = {
  kind: 'now',           // 'now' | 'plus30' | 'custom'
  customISO: null
};

function pickupISO() {
  const now = new Date();
  if (pickupState.kind === 'now') {
    return new Date(now.getTime() + 15 * 60 * 1000).toISOString();
  }
  if (pickupState.kind === 'plus30') {
    return new Date(now.getTime() + 30 * 60 * 1000).toISOString();
  }
  return pickupState.customISO || new Date(now.getTime() + 15 * 60 * 1000).toISOString();
}

function pickupLabel() {
  if (pickupState.kind === 'now')    return 'Pickup ~ ' + formatTime(pickupISO());
  if (pickupState.kind === 'plus30') return 'Pickup ~ ' + formatTime(pickupISO());
  return 'Pickup at ' + formatTime(pickupISO());
}

function formatTime(iso) {
  const d = new Date(iso);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const suffix = h >= 12 ? 'pm' : 'am';
  h = ((h + 11) % 12) + 1;
  return `${h}:${m}${suffix}`;
}

window.setPickup = function(kind) {
  pickupState.kind = kind;
  document.querySelectorAll('.pickup-opt').forEach(b => b.classList.toggle('selected', b.dataset.kind === kind));
  document.getElementById('pickupCustom').style.display = kind === 'custom' ? 'block' : 'none';
  document.getElementById('pickupSummary').textContent = pickupLabel();
};

window.openCustomPickup = function() {
  setPickup('custom');
  const input = document.getElementById('pickupCustom');
  // Default to 30 min from now
  const d = new Date(Date.now() + 30 * 60 * 1000);
  input.value = `${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
  pickupState.customISO = updateCustomISO(input.value);
  document.getElementById('pickupSummary').textContent = pickupLabel();
  input.focus();
};

function updateCustomISO(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  const d = new Date();
  d.setHours(h, m, 0, 0);
  if (d < new Date()) d.setDate(d.getDate() + 1); // tomorrow if past
  return d.toISOString();
}

document.getElementById('pickupCustom').addEventListener('change', e => {
  pickupState.customISO = updateCustomISO(e.target.value);
  document.getElementById('pickupSummary').textContent = pickupLabel();
});

// Show pickup section whenever cart has items
function showPickupIfCart({ count }) {
  document.getElementById('pickupSection').style.display = count > 0 ? 'block' : 'none';
  if (count > 0 && !document.getElementById('pickupSummary').textContent) {
    document.getElementById('pickupSummary').textContent = pickupLabel();
  }
}
cartSubscribe(showPickupIfCart);

window.getPickup = function() {
  return { kind: pickupState.kind, iso_time: pickupISO() };
};
```

(`getPickup` is exposed on `window` rather than exported because `app.js` is the entrypoint module — nothing imports from it. Other modules that need the pickup state read it via `window.getPickup()`.)

- [ ] **Step 4: Verify in browser**

Reload `http://localhost:8000`. Verify:
- Pickup section is hidden when cart is empty.
- Add a kota → pickup section appears just above the orange cart strip, with "Now ~15 min" / "+30 min" / "Pick a time" buttons. "Now" is selected (amber).
- Tap "+30 min" → it becomes amber, summary updates to "Pickup ~ 4:00pm" (or whatever +30 from now is).
- Tap "Pick a time" → time input appears, defaults to 30 min from now; changing it updates the summary.
- Clear cart → pickup section hides.

- [ ] **Step 5: Commit**

```bash
git add index.html css/style.css js/app.js
git commit -m "feat: pickup time picker (now / +30 / custom)"
```

---

## Task 11: Order payload + WhatsApp message format

**Files:**
- Modify: `js/orders.js` — add `pickup_time`, per-item `modifiers`, fallback counter, updated WA message

- [ ] **Step 1: Replace the contents of `js/orders.js`**

Replace the entire file with:

```js
import { supabase } from '../supabase-config.js';

const SHOP_WHATSAPP = '27605872336';

async function getNextOrderNumber() {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const { data, error } = await supabase.rpc('next_order_number', { p_date: today });
    if (error) throw error;
    return data;
  } catch (e) {
    console.warn('next_order_number RPC failed, using local fallback:', e.message);
    return localFallbackNumber(today);
  }
}

function localFallbackNumber(today) {
  const key = 'engadini.localCounter';
  const stored = JSON.parse(localStorage.getItem(key) || '{}');
  if (stored.date !== today) {
    stored.date = today;
    stored.n = 0;
  }
  stored.n += 1;
  localStorage.setItem(key, JSON.stringify(stored));
  return stored.n;
}

function modifiersInline(line) {
  if (!line.item.modifiers) return '';
  const parts = [];
  line.item.modifiers.forEach(m => {
    const v = line.modifiers[m.id];
    if (m.type === 'toggle' && v === 'skip') parts.push(`no ${m.name.toLowerCase()}`);
    if (m.type === 'extra'  && v === 'add')  parts.push(`+ ${m.name.toLowerCase()}`);
  });
  return parts;
}

function formatTime(iso) {
  const d = new Date(iso);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const suffix = h >= 12 ? 'pm' : 'am';
  h = ((h + 11) % 12) + 1;
  return `${h}:${m}${suffix}`;
}

export async function submitOrder({ items, total, customerName, note, pickup }) {
  const timestamp = Date.now();
  const id = `${timestamp}`;
  const orderNum = await getNextOrderNumber();

  const order = {
    id,
    order_num: orderNum,
    customer: customerName.trim() || 'Walk-in',
    items: items.map(line => ({
      name: line.item.name,
      qty: line.qty,
      price: line.unitPrice,
      line_total: line.lineTotal,
      modifiers: modifiersInline(line),  // array of human strings
      note: line.note || ''
    })),
    total,
    note: note.trim(),
    status: 'new',
    created_at: timestamp,
    pickup_time: pickup   // { kind, iso_time }
  };

  // Best-effort write to Supabase
  try {
    const { error } = await supabase.from('orders').insert(order);
    if (error) console.warn('Supabase write failed:', error.message);
  } catch (e) {
    console.warn('Order sync unavailable:', e.message);
  }

  // Build WhatsApp message
  const lines = items.map(line => {
    const mods = modifiersInline(line);
    const subLines = mods.map(s => `   – ${s}`).join('\n');
    const noteSub = line.note ? `   – note: ${line.note}` : '';
    return `${line.qty}× ${line.item.name} — R${line.lineTotal}` +
           (subLines ? `\n${subLines}` : '') +
           (noteSub ? `\n${noteSub}` : '');
  }).join('\n');

  const pickupLine = `Pickup: ${formatTime(pickup.iso_time)}`;
  const name    = order.customer !== 'Walk-in' ? `\nName: ${order.customer}` : '';
  const noteStr = order.note ? `\nNote: ${order.note}` : '';

  const message = encodeURIComponent(
    `Hi Engadini! I'd like to order:\n\n${lines}\n\nTotal: R${total}\n${pickupLine}${name}${noteStr}\n\nOrder #${String(order.order_num).padStart(3, '0')}`
  );

  return {
    order,
    whatsappUrl: `https://wa.me/${SHOP_WHATSAPP}?text=${message}`,
    orderRefDisplay: `#${String(order.order_num).padStart(3, '0')}`,
    pickupDisplay: formatTime(pickup.iso_time)
  };
}
```

- [ ] **Step 2: Verify in browser**

(We'll fully verify the WhatsApp URL after Task 12 wires up the confirmation. For now, just confirm there's no console error after the file change — open `http://localhost:8000`, open the modal for a kota, add to cart, open the bottom sheet. There should be no JS errors in DevTools console.)

- [ ] **Step 3: Commit**

```bash
git add js/orders.js
git commit -m "feat: order payload — pickup_time, per-item modifiers, WA format"
```

---

## Task 12: Order confirmation screen (sheet view swap)

**Files:**
- Modify: `index.html` — add confirmation view inside the existing bottom sheet
- Modify: `css/style.css` — confirmation styles
- Modify: `js/app.js` — confirm-button handler swaps the sheet view

- [ ] **Step 1: Update bottom-sheet markup in `index.html`**

Find the existing `<div class="bottom-sheet" id="bottomSheet">` block. Replace its inner contents (everything from `<div class="sheet-handle">` to the closing `</div>` before the footer) with:

```html
    <div class="sheet-handle"></div>

    <!-- View 1: order details -->
    <div class="sheet-view" id="sheetViewDetails">
      <h3 class="sheet-title">Almost done!</h3>
      <div class="sheet-order-summary" id="sheetSummary"></div>
      <div class="sheet-field">
        <label for="customerName">Your name <span>(optional)</span></label>
        <input type="text" id="customerName" placeholder="So we know who to call" autocomplete="given-name">
      </div>
      <div class="sheet-field">
        <label for="orderNote">Special notes <span>(optional)</span></label>
        <input type="text" id="orderNote" placeholder="e.g. pack separately">
      </div>
      <button class="confirm-btn" id="confirmBtn">Confirm &amp; Send via WhatsApp</button>
    </div>

    <!-- View 2: confirmation -->
    <div class="sheet-view" id="sheetViewConfirm" style="display:none">
      <div class="confirm-tag">Order Sent</div>
      <div class="confirm-num" id="confirmNum">#000</div>
      <div class="confirm-msg">Sent to the kitchen. They'll reply on WhatsApp to confirm. Show this number when you collect.</div>
      <div class="confirm-pickup" id="confirmPickup">Pickup ~ —</div>
      <div class="confirm-actions">
        <button class="confirm-secondary" id="confirmDoneBtn">Done</button>
        <button class="confirm-primary" id="confirmNewBtn">New order</button>
      </div>
    </div>
```

- [ ] **Step 2: Append confirmation styles to `css/style.css`**

```css
/* ── Confirmation view inside bottom sheet ──────────── */
.sheet-view { padding: 16px 20px 32px; }
.confirm-tag {
  font-family: var(--font-cond); font-size: 11px; letter-spacing: 3px;
  text-transform: uppercase; color: var(--primary); font-weight: 700; margin-bottom: 6px;
}
.confirm-num {
  font-family: var(--font-serif); font-style: italic; font-weight: 900;
  font-size: 56px; color: var(--dark); line-height: 1; letter-spacing: -2px;
  margin-bottom: 16px;
}
.confirm-msg { font-size: 14px; color: var(--text); line-height: 1.55; margin-bottom: 14px; }
.confirm-pickup {
  font-family: var(--font-cond); font-weight: 800; font-size: 14px;
  color: var(--dark); padding: 10px 14px; background: var(--cream-mid);
  border-radius: 8px; margin-bottom: 18px; text-transform: uppercase; letter-spacing: 0.5px;
}
.confirm-actions { display: flex; gap: 10px; }
.confirm-secondary, .confirm-primary {
  flex: 1; padding: 14px; border: none; border-radius: 10px;
  font-family: var(--font-cond); font-size: 14px; font-weight: 800;
  letter-spacing: 1px; text-transform: uppercase;
}
.confirm-secondary { background: var(--cream-mid); color: var(--dark); }
.confirm-primary { background: var(--primary); color: white; }
.confirm-primary:hover { background: var(--primary-lt); }
```

- [ ] **Step 3: Replace the confirmBtn handler in `js/app.js`**

Find the `document.getElementById('confirmBtn').addEventListener(...)` block in `js/app.js` and replace it with:

```js
document.getElementById('confirmBtn').addEventListener('click', async () => {
  const btn = document.getElementById('confirmBtn');
  btn.disabled = true;
  btn.textContent = 'Sending...';

  try {
    const result = await submitOrder({
      items: getItems(),
      total: getTotal(),
      customerName: document.getElementById('customerName').value,
      note: document.getElementById('orderNote').value,
      pickup: window.getPickup()
    });

    // Save snapshot for "order again" before clearing
    saveLastOrder({
      items: getItems(),
      pickup: window.getPickup()
    });

    // Swap to confirmation view
    document.getElementById('confirmNum').textContent = result.orderRefDisplay;
    document.getElementById('confirmPickup').textContent = `Pickup ~ ${result.pickupDisplay}`;
    document.getElementById('sheetViewDetails').style.display = 'none';
    document.getElementById('sheetViewConfirm').style.display = 'block';

    window.open(result.whatsappUrl, '_blank');
  } catch (err) {
    console.error('Order failed:', err);
    alert('Could not send order. Please try calling us on 060 587 2336.');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Confirm & Send via WhatsApp';
  }
});

document.getElementById('confirmDoneBtn').addEventListener('click', () => {
  closeSheet();
});

document.getElementById('confirmNewBtn').addEventListener('click', () => {
  clearCart();
  document.getElementById('customerName').value = '';
  document.getElementById('orderNote').value = '';
  // Reset pickup picker
  setPickup('now');
  // Reset sheet to details view (for next time)
  document.getElementById('sheetViewDetails').style.display = 'block';
  document.getElementById('sheetViewConfirm').style.display = 'none';
  closeSheet();
});

// Reset sheet view whenever it's reopened from scratch
function resetSheetView() {
  document.getElementById('sheetViewDetails').style.display = 'block';
  document.getElementById('sheetViewConfirm').style.display = 'none';
}
```

Also update `openSheet()` (modified in Task 9) — add a call at the top:

```js
function openSheet() {
  resetSheetView();
  renderSheetSummary();
  document.getElementById('sheetOverlay').classList.add('open');
  document.getElementById('bottomSheet').classList.add('open');
  document.getElementById('customerName').focus();
}
```

- [ ] **Step 4: Add a stub `saveLastOrder` to `js/app.js`**

(The real implementation comes in Task 13. For now, add a no-op stub at the bottom of `js/app.js`, just above the boot block:)

```js
function saveLastOrder() { /* implemented in Task 13 */ }
```

- [ ] **Step 5: Verify in browser**

Reload `http://localhost:8000`. Add a kota with some modifiers. Open the cart sheet, type a name, tap "Confirm & Send via WhatsApp". Verify:
- WhatsApp opens in a new tab with the new message format (order #, pickup time, modifier sub-lines).
- The bottom sheet swaps to a confirmation view: "Order Sent", big italic order number, message, pickup-time pill, and two buttons (Done / New order).
- Tap "Done" → sheet closes; cart is preserved (count unchanged).
- Tap "New order" → cart clears, name + note clear, pickup resets to "Now", sheet closes.
- Reopen sheet via the cart strip — back to the details view.

If the Supabase write fails (e.g., RPC doesn't exist), the order should still get a number from localStorage; verify by deliberately disconnecting the network and confirming the order. The confirmation screen should still render with a sequential number.

- [ ] **Step 6: Commit**

```bash
git add index.html css/style.css js/app.js
git commit -m "feat: post-send order confirmation screen with order # and pickup time"
```

---

## Task 13: "Order again" — localStorage persist + cart-strip affordance

**Files:**
- Create: `js/lastOrder.js`
- Modify: `js/app.js` — wire save + show "order again" affordance
- Modify: `index.html` — affordance markup
- Modify: `css/style.css` — affordance styles

- [ ] **Step 1: Create `js/lastOrder.js`**

```js
// Persist a snapshot of the last submitted order so customers can re-load it.

const KEY = 'engadini.lastOrder';
const MAX_AGE_DAYS = 14;

export function saveLastOrder({ items, pickup }) {
  const snapshot = {
    savedAt: Date.now(),
    pickup,
    lines: items.map(line => ({
      itemId: line.item.id,
      qty: line.qty,
      modifiers: line.modifiers,
      note: line.note
    }))
  };
  try {
    localStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch (e) {
    console.warn('lastOrder save failed:', e.message);
  }
}

export function getLastOrder() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const snap = JSON.parse(raw);
    const ageDays = (Date.now() - snap.savedAt) / (1000 * 60 * 60 * 24);
    if (ageDays > MAX_AGE_DAYS) return null;
    return snap;
  } catch {
    return null;
  }
}

export function clearLastOrder() {
  localStorage.removeItem(KEY);
}
```

- [ ] **Step 2: Wire `lastOrder` into `js/app.js`**

At the top of `js/app.js` (with the other imports), add:

```js
import { saveLastOrder, getLastOrder } from './lastOrder.js';
```

Replace the stub `function saveLastOrder() {}` (added in Task 12 step 4) — delete that whole stub line. The real `saveLastOrder` is now imported.

Find the existing `cartSubscribe(updateCartUI);` near the boot block and add a `renderOrderAgain()` call to update the affordance on cart changes:

```js
cartSubscribe(updateCartUI);
cartSubscribe(renderOrderAgain);
```

Add the `renderOrderAgain` function and the recall-to-cart helper at the bottom of `js/app.js`, before the boot block:

```js
// ── Order again ──────────────────────────────────────
function renderOrderAgain({ count }) {
  const btn = document.getElementById('orderAgainBtn');
  if (!btn) return;
  const last = getLastOrder();
  // Show only when cart is empty AND a recent last-order exists
  btn.style.display = (count === 0 && last) ? 'flex' : 'none';
}

window.recallLastOrder = function() {
  const last = getLastOrder();
  if (!last) return;
  let added = 0;
  last.lines.forEach(line => {
    const item = MENU.find(i => i.id === line.itemId);
    if (!item) return;  // dropped silently if item no longer exists
    addItem(item, line.modifiers || {}, line.note || '', line.qty);
    added += 1;
  });
  if (added > 0 && last.pickup) setPickup(last.pickup.kind);
  // Open the order sheet straight away
  setTimeout(() => {
    if (typeof openSheet === 'function') openSheet();
    else document.getElementById('waBtn').click();
  }, 100);
};
```

- [ ] **Step 3: Add the affordance markup to `index.html`**

In `index.html`, find the floating WhatsApp button block (near the end — `<a class="wa-float" id="waFloat" ...>`). Insert this just *before* it:

```html
  <!-- "Order again" — shows when cart is empty and a recent order exists -->
  <button class="order-again-btn" id="orderAgainBtn" style="display:none" onclick="recallLastOrder()">
    <span class="order-again-icon">↻</span>
    <span>
      <strong>Order again</strong>
      <small>Reload your last order</small>
    </span>
  </button>
```

- [ ] **Step 4: Append affordance styles to `css/style.css`**

```css
/* ── "Order again" floating affordance ──────────────── */
.order-again-btn {
  position: fixed; bottom: 24px; left: 20px; z-index: 190;
  background: var(--dark); color: white; border: none; border-radius: 50px;
  padding: 12px 18px 12px 14px;
  display: flex; align-items: center; gap: 10px;
  box-shadow: 0 4px 18px rgba(20,17,14,0.35);
  font-family: var(--font-cond); text-align: left;
  cursor: pointer;
}
.order-again-btn strong {
  display: block; font-size: 13px; font-weight: 800; letter-spacing: 0.5px;
  text-transform: uppercase;
}
.order-again-btn small { display: block; font-size: 10px; font-weight: 600; opacity: 0.7; letter-spacing: 0.3px; }
.order-again-icon {
  background: var(--amber); color: var(--dark);
  width: 28px; height: 28px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 16px; line-height: 1;
}
.order-again-btn:active { transform: scale(0.97); }
```

- [ ] **Step 5: Verify in browser**

Reload `http://localhost:8000`. Verify:
- First-time visit (no `engadini.lastOrder` in localStorage): "Order again" button is hidden.
- Add a kota with mods, send the order via the confirmation flow, then tap "New order" to clear the cart.
- Now reload the page. Cart is empty, but the "Order again" button appears bottom-left.
- Tap it → the previous cart contents (with mods!) repopulate, the cart strip appears, and the bottom sheet opens automatically.
- Add an item to the cart manually → "Order again" hides (only shows when cart is empty).

- [ ] **Step 6: Commit**

```bash
git add index.html css/style.css js/app.js js/lastOrder.js
git commit -m "feat: 'Order again' — recall last order from localStorage"
```

---

## Task 14: Reviews strip

**Files:**
- Create: `js/reviews.js`
- Modify: `index.html` — add reviews section
- Modify: `css/style.css` — reviews styles
- Modify: `js/app.js` — render reviews

- [ ] **Step 1: Create `js/reviews.js` with placeholder content**

```js
// Curated Google review quotes. Owner can edit this file directly to
// swap in their actual favourite reviews.
export const REVIEWS = [
  {
    text: "Absolutely huge and packed with flavour. Worth the walk every time.",
    author: "Thabo M.",
    stars: 5
  },
  {
    text: "My go-to since I was at school. Still the same recipe — that's saying something.",
    author: "Lerato N.",
    stars: 5
  },
  {
    text: "Best kota in Dube, hands down. The chips are always crispy.",
    author: "Sipho K.",
    stars: 5
  },
  {
    text: "Quick service and the staff are friendly. The Russian kota is unreal.",
    author: "Naledi M.",
    stars: 4
  }
];

export const REVIEWS_HEADLINE = '"Best kota in Dube."';
```

(Owner replaces these with real Google review excerpts when ready. The headline can pull from any review's text.)

- [ ] **Step 2: Add the reviews section to `index.html`**

In `index.html`, find the closing `</section>` of `<section class="menu-section" id="menu">` (around line 40). Insert the following block immediately *after* that closing `</section>` (and before the `<div class="order-strip" ...>` block):

```html
  <section class="reviews-section">
    <div class="reviews-tag">★ Google reviews · 4.0</div>
    <h2 class="reviews-headline" id="reviewsHeadline">"Best kota in Dube."</h2>
    <div class="reviews-cards" id="reviewsCards"></div>
  </section>
```

- [ ] **Step 3: Append reviews styles to `css/style.css`**

```css
/* ── Reviews ────────────────────────────────────────── */
.reviews-section { background: var(--cream-mid); padding: 32px 22px 28px; }
.reviews-tag { font-family: var(--font-cond); font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: var(--primary); font-weight: 700; }
.reviews-headline {
  font-family: var(--font-serif); font-style: italic; font-weight: 900;
  font-size: 28px; color: var(--dark); line-height: 1.05; margin: 8px 0 18px;
  letter-spacing: -0.5px;
}
.reviews-cards { display: flex; gap: 12px; overflow-x: auto; scrollbar-width: none; padding-bottom: 4px; }
.reviews-cards::-webkit-scrollbar { display: none; }
.review-card {
  min-width: 240px; max-width: 240px;
  background: white; padding: 16px 18px; border-radius: 12px;
  flex-shrink: 0; box-shadow: 0 2px 10px rgba(20,17,14,0.05);
}
.review-stars { color: var(--amber); font-size: 14px; letter-spacing: 1px; }
.review-text {
  font-family: var(--font-serif); font-size: 14px; line-height: 1.5;
  color: var(--text); margin: 10px 0; font-style: italic;
}
.review-author { font-family: var(--font-cond); font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; letter-spacing: 1px; }
```

- [ ] **Step 4: Render reviews in `js/app.js`**

Add to the imports at the top:

```js
import { REVIEWS, REVIEWS_HEADLINE } from './reviews.js';
```

Add to the boot block (just below `renderMenu();`):

```js
function renderReviews() {
  const headlineEl = document.getElementById('reviewsHeadline');
  if (headlineEl && REVIEWS_HEADLINE) headlineEl.textContent = REVIEWS_HEADLINE;
  const cardsEl = document.getElementById('reviewsCards');
  if (!cardsEl) return;
  cardsEl.innerHTML = REVIEWS.map(r => `
    <div class="review-card">
      <div class="review-stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
      <p class="review-text">"${r.text}"</p>
      <div class="review-author">— ${r.author}</div>
    </div>
  `).join('');
}
renderReviews();
```

- [ ] **Step 5: Verify in browser**

Reload. Verify:
- A reviews strip appears just below the menu, on a slightly darker cream background.
- Headline reads "Best kota in Dube." in italic Fraunces.
- 4 horizontally-scrolling review cards, each with stars (amber), italic quote, "— Author" line.

- [ ] **Step 6: Commit**

```bash
git add index.html css/style.css js/app.js js/reviews.js
git commit -m "feat: Google reviews strip with curated quotes"
```

---

## Task 15: "From the kitchen" gallery

**Files:**
- Copy: project-root `2023-09-23 (3).jpg` and `2023-09-23 (5).jpg` → new `assets/food/kitchen-1.jpg`, `kitchen-2.jpg`
- Modify: `index.html` — add gallery section
- Modify: `css/style.css` — gallery styles

- [ ] **Step 1: Copy kitchen photos into the assets folder**

Run:

```bash
cp "2023-09-23 (3).jpg" assets/food/kitchen-1.jpg
cp "2023-09-23 (5).jpg" assets/food/kitchen-2.jpg
```

(We'll use `kota-4.jpg` and `kota-6.jpg` as the other two grid images — they're already in `assets/food/`.)

- [ ] **Step 2: Add gallery markup to `index.html`**

Insert this block immediately *after* the reviews section added in Task 14:

```html
  <section class="kitchen-gallery">
    <div class="kitchen-tag">From the kitchen</div>
    <h2 class="kitchen-headline">Made in front<br>of you. Daily.</h2>
    <div class="kitchen-grid">
      <img src="/assets/food/kitchen-1.jpg" alt="Cooking the kotas">
      <img src="/assets/food/kitchen-2.jpg" alt="Prepping the bread">
      <img src="/assets/food/kota-4.jpg"    alt="Loaded kota">
      <img src="/assets/food/kota-6.jpg"    alt="Spatlo close-up">
    </div>
  </section>
```

- [ ] **Step 3: Append gallery styles to `css/style.css`**

```css
/* ── Kitchen gallery ────────────────────────────────── */
.kitchen-gallery { background: var(--dark); color: white; padding: 36px 22px 32px; }
.kitchen-tag { font-family: var(--font-cond); font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: var(--amber); font-weight: 700; }
.kitchen-headline {
  font-family: var(--font-serif); font-style: italic; font-weight: 900;
  font-size: 32px; line-height: 1.05; color: white; margin: 8px 0 20px;
  letter-spacing: -0.5px;
}
.kitchen-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
.kitchen-grid img {
  width: 100%; aspect-ratio: 1; object-fit: cover; border-radius: 6px;
  filter: contrast(1.05) saturate(0.9);
  transition: transform 0.25s ease;
}
.kitchen-grid img:hover { transform: scale(1.02); }
```

- [ ] **Step 4: Verify in browser**

Reload. Verify:
- A dark "From the kitchen" section appears below the reviews.
- Italic Fraunces headline in white.
- 2×2 grid of square photos: two kitchen shots + two kota shots.

- [ ] **Step 5: Commit**

```bash
git add "assets/food/kitchen-1.jpg" "assets/food/kitchen-2.jpg" index.html css/style.css
git commit -m "feat: 'From the kitchen' gallery section"
```

---

## Task 16: Find us — embedded map

**Files:**
- Modify: `index.html` — add map section
- Modify: `css/style.css` — map styles

- [ ] **Step 1: Add map markup to `index.html`**

Insert this block immediately *after* the kitchen gallery added in Task 15:

```html
  <section class="map-section">
    <div class="map-tag">Find us</div>
    <h2 class="map-headline">02413 Mncube St,<br>Dube.</h2>
    <div class="map-frame">
      <iframe
        src="https://maps.google.com/maps?q=02413+Mncube+St+Dube+Soweto+1800&t=&z=15&ie=UTF8&iwloc=&output=embed"
        loading="lazy" referrerpolicy="no-referrer-when-downgrade"
        title="Engadini location map"
        allowfullscreen></iframe>
    </div>
    <div class="map-info">
      <div>Mon – Sun · 7:30am – 6:00pm</div>
      <div class="map-actions">
        <a href="tel:0605872336">📞 060 587 2336</a>
        <a href="https://www.google.com/maps/search/?api=1&query=02413+Mncube+St+Dube+Soweto+1800"
           target="_blank" rel="noopener">Get directions →</a>
      </div>
    </div>
  </section>
```

- [ ] **Step 2: Append map styles to `css/style.css`**

```css
/* ── Find us — map ──────────────────────────────────── */
.map-section { background: var(--cream); padding: 36px 22px 32px; }
.map-tag { font-family: var(--font-cond); font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: var(--primary); font-weight: 700; }
.map-headline {
  font-family: var(--font-serif); font-style: italic; font-weight: 900;
  font-size: 30px; line-height: 1.05; color: var(--dark); margin: 8px 0 16px;
  letter-spacing: -0.5px;
}
.map-frame {
  border-radius: 12px; overflow: hidden; height: 220px;
  background: #c9d4c0; filter: grayscale(0.7) contrast(1.05);
}
.map-frame iframe { width: 100%; height: 100%; border: 0; display: block; }
.map-info { margin-top: 14px; font-size: 13px; line-height: 1.7; color: var(--text); }
.map-actions { display: flex; gap: 18px; margin-top: 6px; }
.map-actions a { color: var(--primary); font-weight: 700; }
```

- [ ] **Step 3: Verify in browser**

Reload. Verify:
- A "Find us" section appears with the address as headline.
- An embedded Google map shows 02413 Mncube St, Dube — slightly desaturated (greyscale filter applied).
- Below: hours, clickable phone, "Get directions →" link that opens Google Maps in a new tab.

- [ ] **Step 4: Commit**

```bash
git add index.html css/style.css
git commit -m "feat: embedded find-us map with directions link"
```

---

## Task 17: Kitchen screen — pickup-time badge + modifier chips + palette refresh

**Files:**
- Modify: `js/kitchen.js` — render pickup badge + modifier chips per item
- Modify: `css/kitchen.css` — palette tokens + new chip/badge styles

- [ ] **Step 1: Update kitchen tokens in `css/kitchen.css`**

Replace lines 1-16 (the `:root` block) with:

```css
/* ── Kitchen Design Tokens ──────────────────────────── */
:root {
  --k-bg:       #0f0a07;
  --k-surface:  #14110e;
  --k-border:   #BF360C;
  --k-new:      #FF6B35;
  --k-making:   #FFB300;
  --k-done:     #4caf50;
  --k-amber:    #FFB300;
  --k-gold:     #FFCC80;
  --k-text:     rgba(255,255,255,0.92);
  --k-muted:    rgba(255,255,255,0.38);
  --k-chip-bg:  rgba(255,179,0,0.14);
  --k-chip-fg:  #FFD180;
  --font-cond:  'Barlow Condensed', 'Arial Narrow', sans-serif;
  --font-serif: 'Fraunces', 'Playfair Display', Georgia, serif;
  --font-body:  'Barlow', Arial, sans-serif;
}
```

- [ ] **Step 2: Append new badge + chip styles to `css/kitchen.css`**

Append at the end of `css/kitchen.css`:

```css
/* Pickup-time badge on order cards */
.order-pickup {
  display: inline-block; margin-top: 4px;
  font-family: var(--font-cond); font-size: 11px; font-weight: 800;
  text-transform: uppercase; letter-spacing: 1px;
  background: var(--k-chip-bg); color: var(--k-chip-fg);
  padding: 3px 10px; border-radius: 100px;
}

/* Per-item modifier chips */
.item-mods {
  display: flex; flex-wrap: wrap; gap: 4px; padding-left: 30px; margin-top: 2px;
}
.item-mod {
  font-family: var(--font-cond); font-size: 10px; font-weight: 700;
  text-transform: uppercase; letter-spacing: 0.5px;
  background: rgba(255,255,255,0.08); color: rgba(255,255,255,0.65);
  padding: 2px 8px; border-radius: 100px;
}
.item-mod.skip { background: rgba(255,107,53,0.18); color: #FFAB91; }
.item-mod.add  { background: rgba(76,175,80,0.18); color: #A5D6A7; }
```

- [ ] **Step 3: Replace `renderCard` in `js/kitchen.js`**

Find the `function renderCard(order) { ... }` block (lines ~69-100) and replace with:

```js
function formatPickup(pickup) {
  if (!pickup) return null;
  if (pickup.kind === 'now')    return 'Pickup ~ ' + pickupClock(pickup.iso_time);
  if (pickup.kind === 'plus30') return 'Pickup ~ ' + pickupClock(pickup.iso_time);
  if (pickup.kind === 'custom') return 'Pickup at ' + pickupClock(pickup.iso_time);
  return null;
}

function pickupClock(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  let h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, '0');
  const suffix = h >= 12 ? 'pm' : 'am';
  h = ((h + 11) % 12) + 1;
  return `${h}:${m}${suffix}`;
}

function renderCard(order) {
  const urgent = isUrgent(order.created_at, order.status);

  const itemsHtml = order.items.map(i => {
    const mods = Array.isArray(i.modifiers) ? i.modifiers : [];
    const noteRow = i.note ? `<div class="item-note">${i.note}</div>` : '';
    const modsRow = mods.length
      ? `<div class="item-mods">${mods.map(m => {
          const cls = m.startsWith('+ ') ? 'add' : (m.startsWith('no ') ? 'skip' : '');
          return `<span class="item-mod ${cls}">${m}</span>`;
        }).join('')}</div>`
      : '';
    return `
      <div class="order-item">
        <div class="item-qty">${i.qty}×</div>
        <div class="item-name">${i.name}</div>
      </div>
      ${modsRow}
      ${noteRow}`;
  }).join('');

  const orderNoteHtml = order.note
    ? `<div class="item-note" style="padding-left:0">${order.note}</div>` : '';

  const pickupBadge = order.pickup_time
    ? `<div class="order-pickup">${formatPickup(order.pickup_time)}</div>`
    : '';

  let actionLabel = '';
  if (order.status === 'new')    actionLabel = 'Start Making →';
  if (order.status === 'making') actionLabel = 'Mark as Ready ✓';
  if (order.status === 'done')   actionLabel = 'Collected ✓';

  return `
    <div class="order-card" data-id="${order.id}">
      <div class="order-top">
        <div class="order-num"><span>#</span>${String(order.order_num).padStart(3,'0')}</div>
        <div class="order-time ${urgent ? 'urgent' : ''}">${timeAgo(order.created_at)}</div>
      </div>
      <div class="order-customer">${order.customer}</div>
      ${pickupBadge}
      <div class="order-items">${itemsHtml}${orderNoteHtml}</div>
      <div class="order-total">Total: <strong>R${order.total}</strong></div>
      <button class="action-btn" onclick="advanceOrder('${order.id}', '${order.status}')">
        ${actionLabel}
      </button>
    </div>
  `;
}
```

- [ ] **Step 4: Verify in browser**

Open `http://localhost:8000/kitchen.html`, enter PIN `1234`. Verify:
- Existing orders still render (older orders without `pickup_time` or `modifiers` just don't show the badge/chips — no errors).
- Place a new test order from `index.html` with modifiers and a +30 pickup time. Within a couple of seconds, the kitchen card should appear with:
  - The pickup badge (e.g. "Pickup ~ 4:00pm") under the customer name.
  - Per-item modifier chips (e.g. "no atchar" in red-tinted, "+ cheese" in green-tinted) under each item.
- Palette feels consistent with the customer site (slightly warmer cream tone in tokens, but the kitchen is still dark — only `--font-serif` and a couple of cosmetic tweaks change visually).

- [ ] **Step 5: Commit**

```bash
git add js/kitchen.js css/kitchen.css
git commit -m "feat(kitchen): pickup time badge + per-item modifier chips"
```

---

## Task 18: Service worker — bump cache version, add new files

**Files:**
- Modify: `sw.js`

- [ ] **Step 1: Update `sw.js`**

Replace lines 1-16 (the `CACHE` and `STATIC` constants) with:

```js
const CACHE = 'engadini-v3';
const STATIC = [
  '/',
  '/index.html',
  '/css/style.css',
  '/js/menu.js',
  '/js/cart.js',
  '/js/app.js',
  '/js/orders.js',
  '/js/reviews.js',
  '/js/lastOrder.js',
  '/assets/logo.png',
  '/assets/food/kota-1.jpg',
  '/assets/food/kota-2.jpg',
  '/assets/food/kota-3.jpg',
  '/assets/food/kota-4.jpg',
  '/assets/food/kota-5.jpg',
  '/assets/food/kota-6.jpg',
  '/assets/food/kota-7.jpg',
  '/assets/food/kitchen-1.jpg',
  '/assets/food/kitchen-2.jpg',
  'https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,700;0,9..144,900;1,9..144,700;1,9..144,900&family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600&display=swap'
];
```

- [ ] **Step 2: Verify in browser**

Open DevTools → Application → Service Workers. Reload. Verify:
- A new service worker (`engadini-v3`) installs.
- The old `engadini-v2` cache is deleted (the activate handler already does this).
- On a hard reload with offline mode enabled, the page still loads from cache (kitchen-1.jpg + kitchen-2.jpg + reviews.js + lastOrder.js are now cached).

- [ ] **Step 3: Commit**

```bash
git add sw.js
git commit -m "chore(sw): bump to v3, cache new assets"
```

---

## Task 19: Final QA pass — full purchase flow + responsive check + Lighthouse

- [ ] **Step 1: End-to-end purchase flow on a 375px viewport**

Open `http://localhost:8000` in Chrome DevTools, set device emulation to "iPhone SE" (375×667).

Run through and verify each step:

1. Hero loads with the kota photo, no horizontal scroll.
2. "View Menu →" smooth-scrolls to the menu.
3. Tap "Kota Special" featured card → modifier modal opens.
4. Toggle "Atchar" to Skip; toggle "Extra cheese" to Added; quantity 2.
5. "Add to cart — R60" button (R25 + R5 = R30 × 2 = R60). Tap.
6. Modal closes. Cart strip appears at bottom showing "1 item in cart" (1 line, qty 2). Pickup picker appears just above it with "Now ~15 min" selected.
7. Tap "+30 min" — picker updates.
8. Tap the cart strip's "Order via WhatsApp" → bottom sheet opens with summary line "Kota Special — R60", sub-line "no atchar, + extra cheese", `− 2 +` stepper, and an empty name field.
9. Type a name "Test" → tap "Confirm & Send via WhatsApp".
10. WhatsApp tab opens with the new message format including pickup time, modifiers, and order #.
11. Bottom sheet swaps to confirmation view: order #, "Pickup ~ {time}", Done / New order buttons.
12. Tap "New order" — cart clears, sheet closes.
13. Reload the page → "Order again" button appears bottom-left → tap → previous cart restored, sheet opens.

- [ ] **Step 2: Responsive sanity check**

Switch DevTools emulation through:
- iPhone SE (375×667)
- iPhone 14 Pro (393×852)
- Pixel 7 (412×915)
- iPad Mini (768×1024) — should still look fine, just wider

For each: hero, menu cards, modal, reviews scroll, kitchen gallery, map all render without overflow or clipping.

- [ ] **Step 3: Lighthouse mobile run**

In DevTools → Lighthouse → Mobile → Performance + Best Practices + SEO + PWA. Run.

Verify:
- Performance ≥ baseline (the prior page; aim for ≥ 80).
- Best Practices ≥ 90.
- PWA installable (manifest + sw + icons all present, unchanged from before).

If Performance drops by > 10 points vs the previous baseline, investigate the largest contentful paint (probably the hero image — confirm it has `loading="eager"` and check size).

- [ ] **Step 4: Test the kitchen screen one more time**

Open `http://localhost:8000/kitchen.html`, enter PIN. Place 2 more test orders from the customer site with different pickup times and modifier combos. Verify all show up correctly with badges + chips, and that "Start Making →" / "Mark as Ready ✓" still works.

- [ ] **Step 5: Final commit (if any tweaks)**

If you needed any post-QA adjustments:

```bash
git add <changed-files>
git commit -m "chore: post-QA polish"
```

If nothing needed adjusting, no commit.

---

## Done

All sections of the spec are now implemented:

- ✅ Visual: Soweto Street direction (tokens, fonts, hero, dark cards, italic serif headlines)
- ✅ Customisation modal (Task 8)
- ✅ Pickup time picker (Task 10)
- ✅ Quantity stepper in cart (Task 9)
- ✅ Photo-first menu cards (Task 4) + photo thumbnails on list items (Task 5)
- ✅ Order confirmation screen (Task 12)
- ✅ "Order again" (Task 13)
- ✅ Google reviews strip (Task 14)
- ✅ Kitchen gallery (Task 15)
- ✅ Embedded map (Task 16)
- ✅ "Open · til 6pm" status (Task 2)
- ✅ Kitchen screen pickup badge + modifier chips + palette (Task 17)
- ✅ Service worker cache update (Task 18)
- ✅ End-to-end QA (Task 19)
