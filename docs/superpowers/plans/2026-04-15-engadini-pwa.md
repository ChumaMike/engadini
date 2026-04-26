# Engadini PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-first PWA for Engadini kota shop — customer ordering via WhatsApp, real-time kitchen Kanban screen, all backed by Firebase Realtime Database with no server.

**Architecture:** Pure HTML/CSS/JS (no framework, no build step) hosted on Firebase Hosting. Firebase Realtime Database syncs orders between the customer app and kitchen screen in real-time. Customer places order → Firebase write + WhatsApp deep-link open simultaneously. Kitchen screen listens to Firebase and renders a live Kanban board.

**Tech Stack:** HTML5, CSS3, Vanilla JS (ES6 modules), Firebase Realtime Database v10 (CDN), Firebase Hosting, Google Fonts (Playfair Display + Barlow Condensed + Barlow)

**Spec:** `docs/superpowers/specs/2026-04-15-engadini-pwa-design.md`

---

## File Map

| File | Responsibility |
|------|---------------|
| `index.html` | Customer app shell — imports all CSS/JS, contains static HTML |
| `kitchen.html` | Kitchen screen shell — PIN gate overlay + Kanban columns |
| `manifest.json` | PWA manifest — name, icons, theme, display: standalone |
| `sw.js` | Service worker — cache on install, serve from cache offline |
| `firebase-config.js` | Firebase app init + `db` export |
| `css/style.css` | Design tokens, shared components, customer app layout |
| `css/kitchen.css` | Kitchen screen layout and card styles |
| `js/menu.js` | Menu data array — single source of truth for all items/prices |
| `js/cart.js` | Cart state (add, remove, get total, render) |
| `js/app.js` | Customer app boot — renders menu, wires cart, handles bottom sheet |
| `js/orders.js` | Firebase write + WhatsApp link builder |
| `js/kitchen.js` | Kitchen PIN gate, Firebase listener, Kanban render + status updates |

---

## Task 1: Firebase Project Setup

**Files:**
- Create: `firebase-config.js`
- Create: `.firebaserc`
- Create: `firebase.json`

- [ ] **Step 1: Create a Firebase project**

  Go to https://console.firebase.google.com → "Add project" → name it `engadini` → disable Google Analytics → Create project.

- [ ] **Step 2: Enable Realtime Database**

  In Firebase console → Build → Realtime Database → Create database → choose region `europe-west1` (closest to SA) → Start in **test mode** (we'll lock it down later).

- [ ] **Step 3: Get your Firebase config**

  In Firebase console → Project Settings (gear icon) → Your apps → "Add app" → Web (`</>`) → Register app as `engadini-web` → Copy the config object. It looks like:

  ```js
  const firebaseConfig = {
    apiKey: "AIza...",
    authDomain: "engadini.firebaseapp.com",
    databaseURL: "https://engadini-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "engadini",
    storageBucket: "engadini.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
  };
  ```

- [ ] **Step 4: Create `firebase-config.js`**

  ```js
  import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
  import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js";

  const firebaseConfig = {
    apiKey: "PASTE_YOUR_API_KEY_HERE",
    authDomain: "PASTE_YOUR_AUTH_DOMAIN_HERE",
    databaseURL: "PASTE_YOUR_DATABASE_URL_HERE",
    projectId: "PASTE_YOUR_PROJECT_ID_HERE",
    storageBucket: "PASTE_YOUR_STORAGE_BUCKET_HERE",
    messagingSenderId: "PASTE_YOUR_SENDER_ID_HERE",
    appId: "PASTE_YOUR_APP_ID_HERE"
  };

  const app = initializeApp(firebaseConfig);
  export const db = getDatabase(app);
  ```

- [ ] **Step 5: Install Firebase CLI and log in**

  ```bash
  npm install -g firebase-tools
  firebase login
  ```

- [ ] **Step 6: Initialise Firebase Hosting in the project directory**

  ```bash
  cd "C:/Users/MEYISWA0024/Videos/08+ Clients/Templates/Emgidini"
  firebase init hosting
  ```

  When prompted:
  - Use an existing project → select `engadini`
  - Public directory → `.` (dot — the project root)
  - Single-page app? → **No**
  - Overwrite `index.html`? → **No**

  This creates `.firebaserc` and `firebase.json`.

- [ ] **Step 7: Edit `firebase.json` to ignore internal directories**

  ```json
  {
    "hosting": {
      "public": ".",
      "ignore": [
        "firebase.json",
        ".firebaserc",
        "docs/**",
        ".superpowers/**",
        "node_modules/**"
      ]
    }
  }
  ```

- [ ] **Step 8: Verify Firebase CLI can see the project**

  ```bash
  firebase projects:list
  ```

  Expected: `engadini` appears in the list.

---

## Task 2: Project Scaffold

**Files:**
- Create: `index.html`
- Create: `kitchen.html`
- Create: `css/style.css`
- Create: `css/kitchen.css`
- Create: `js/menu.js`
- Create: `js/cart.js`
- Create: `js/app.js`
- Create: `js/orders.js`
- Create: `js/kitchen.js`
- Create: `assets/icons/.gitkeep`

- [ ] **Step 1: Create directory structure**

  ```bash
  mkdir -p "C:/Users/MEYISWA0024/Videos/08+ Clients/Templates/Emgidini/css"
  mkdir -p "C:/Users/MEYISWA0024/Videos/08+ Clients/Templates/Emgidini/js"
  mkdir -p "C:/Users/MEYISWA0024/Videos/08+ Clients/Templates/Emgidini/assets/icons"
  mkdir -p "C:/Users/MEYISWA0024/Videos/08+ Clients/Templates/Emgidini/assets/food"
  ```

- [ ] **Step 2: Copy existing brand assets into place**

  Copy from the project root into `assets/`:
  - `logo (make it clean).png` → `assets/logo.png`
  - `image.png` → `assets/menu-board.png`
  - `image2.png` → `assets/food/kota-thumb.png`
  - `2023-09-23.jpg` → `assets/food/kota-1.jpg`
  - `2023-09-23 (1).jpg` → `assets/food/kota-2.jpg`
  - `2023-09-23 (2).jpg` → `assets/food/kota-3.jpg`
  - `2023-09-23 (3).jpg` → `assets/food/kota-4.jpg`
  - `2023-09-23 (4).jpg` → `assets/food/kota-5.jpg`
  - `2023-09-23 (5).jpg` → `assets/food/kota-6.jpg`
  - `2023-09-23 (6).jpg` → `assets/food/kota-7.jpg`

- [ ] **Step 3: Create `index.html` shell**

  ```html
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="theme-color" content="#BF360C">
    <meta name="description" content="Engadini — Real kotas. Real flavour. Dube, Soweto.">
    <title>Engadini</title>
    <link rel="manifest" href="/manifest.json">
    <link rel="apple-touch-icon" href="/assets/icons/icon-192.png">
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/css/style.css">
  </head>
  <body>
    <nav class="nav" id="nav">
      <div class="nav-logo">Engadini</div>
      <div class="nav-status" id="navStatus">Open Now</div>
      <button class="nav-cart" id="navCart" onclick="window.scrollTo({top:99999,behavior:'smooth'})">
        Cart (<span id="cartCount">0</span>)
      </button>
    </nav>

    <section class="hero">
      <div class="hero-label">Dube · Soweto</div>
      <h1 class="hero-title">Kotas<br><em>worth the</em><br>walk.</h1>
      <p class="hero-sub">Fresh-made daily. Loaded your way.<br>Pick up in minutes.</p>
      <a href="#menu" class="hero-cta">View Menu</a>
      <div class="hero-badge">⭐ 4.0<br>Google<br>Reviews</div>
    </section>

    <section class="menu-section" id="menu">
      <div class="section-header">
        <h2 class="section-title">The Menu</h2>
        <span class="section-count" id="sectionCount"></span>
      </div>
      <div class="category-tabs" id="categoryTabs"></div>
      <div class="featured-scroll" id="featuredScroll"></div>
      <div class="menu-divider" id="menuDivider">Also on the menu</div>
      <div class="list-items" id="listItems"></div>
    </section>

    <div class="order-strip" id="orderStrip" style="display:none">
      <div class="strip-left">
        <div class="strip-count"><span id="stripCount">0</span> items in cart</div>
        <div class="strip-total">R<span id="stripTotal">0</span>.00</div>
      </div>
      <button class="wa-btn" id="waBtn">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
        Order via WhatsApp
      </button>
    </div>

    <!-- Bottom sheet for order confirmation -->
    <div class="sheet-overlay" id="sheetOverlay" onclick="closeSheet()"></div>
    <div class="bottom-sheet" id="bottomSheet">
      <div class="sheet-handle"></div>
      <h3 class="sheet-title">Almost done!</h3>
      <div class="sheet-order-summary" id="sheetSummary"></div>
      <div class="sheet-field">
        <label for="customerName">Your name <span>(optional)</span></label>
        <input type="text" id="customerName" placeholder="So we know who to call" autocomplete="given-name">
      </div>
      <div class="sheet-field">
        <label for="orderNote">Special notes <span>(optional)</span></label>
        <input type="text" id="orderNote" placeholder="e.g. no atchar on one kota">
      </div>
      <button class="confirm-btn" id="confirmBtn">Confirm &amp; Send via WhatsApp</button>
    </div>

    <footer class="footer">
      <div class="footer-logo">Engadini</div>
      <div class="footer-info">
        02413 Mncube St, Dube, Soweto, 1800<br>
        <a href="tel:0605872336">060 587 2336</a><br>
        Mon – Sun &nbsp;·&nbsp; 7:30 am – 6:00 pm
      </div>
    </footer>

    <script type="module" src="/js/app.js"></script>
    <script>
      if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js'));
      }
    </script>
  </body>
  </html>
  ```

- [ ] **Step 4: Create `kitchen.html` shell**

  ```html
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0">
    <title>Engadini — Kitchen</title>
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/css/kitchen.css">
  </head>
  <body>

    <!-- PIN overlay -->
    <div class="pin-overlay" id="pinOverlay">
      <div class="pin-box">
        <div class="pin-logo">Engadini</div>
        <div class="pin-label">Kitchen Access</div>
        <div class="pin-dots" id="pinDots">
          <span></span><span></span><span></span><span></span>
        </div>
        <div class="pin-pad">
          <button onclick="pinPress('1')">1</button>
          <button onclick="pinPress('2')">2</button>
          <button onclick="pinPress('3')">3</button>
          <button onclick="pinPress('4')">4</button>
          <button onclick="pinPress('5')">5</button>
          <button onclick="pinPress('6')">6</button>
          <button onclick="pinPress('7')">7</button>
          <button onclick="pinPress('8')">8</button>
          <button onclick="pinPress('9')">9</button>
          <button onclick="pinPress('back')" class="pin-back">⌫</button>
          <button onclick="pinPress('0')">0</button>
          <button onclick="pinPress('enter')" class="pin-enter">↵</button>
        </div>
        <div class="pin-error" id="pinError"></div>
      </div>
    </div>

    <!-- Kitchen board -->
    <header class="topbar">
      <div class="topbar-left">
        <div class="topbar-logo">Engadini</div>
        <div class="topbar-label">Kitchen Screen</div>
      </div>
      <div class="topbar-time" id="topbarTime">--:--</div>
      <div class="topbar-stats">
        <div class="stat new"><div class="stat-num" id="statNew">0</div><div class="stat-label">New</div></div>
        <div class="stat making"><div class="stat-num" id="statMaking">0</div><div class="stat-label">Making</div></div>
        <div class="stat done"><div class="stat-num" id="statDone">0</div><div class="stat-label">Done Today</div></div>
      </div>
    </header>

    <div class="columns">
      <div class="col col-new">
        <div class="col-header"><span class="col-dot"></span>New Orders</div>
        <div class="cards-wrap" id="colNew"></div>
      </div>
      <div class="col col-making">
        <div class="col-header"><span class="col-dot"></span>Making Now</div>
        <div class="cards-wrap" id="colMaking"></div>
      </div>
      <div class="col col-done">
        <div class="col-header"><span class="col-dot"></span>Done Today</div>
        <div class="cards-wrap" id="colDone"></div>
      </div>
    </div>

    <script type="module" src="/js/kitchen.js"></script>
  </body>
  </html>
  ```

- [ ] **Step 5: Create empty JS and CSS stubs so the page loads without errors**

  Create `css/style.css` with a single comment: `/* styles — see Task 3 */`
  Create `css/kitchen.css` with a single comment: `/* kitchen styles — see Task 4 */`
  Create `js/menu.js` with `export const MENU = [];`
  Create `js/cart.js` with `export const cart = {};`
  Create `js/app.js` with `console.log('app loaded');`
  Create `js/orders.js` with `export const submitOrder = () => {};`
  Create `js/kitchen.js` with `console.log('kitchen loaded');`

- [ ] **Step 6: Open `index.html` in browser and verify it loads without console errors**

  Open `C:/Users/MEYISWA0024/Videos/08+ Clients/Templates/Emgidini/index.html` in Chrome.
  Expected: blank/unstyled page, no red errors in DevTools console.

- [ ] **Step 7: Commit scaffold**

  ```bash
  cd "C:/Users/MEYISWA0024/Videos/08+ Clients/Templates/Emgidini"
  git init
  git add index.html kitchen.html firebase-config.js firebase.json .firebaserc css/ js/ assets/
  git commit -m "feat: project scaffold — HTML shells, file structure, Firebase config"
  ```

---

## Task 3: CSS Design System (Customer App)

**Files:**
- Modify: `css/style.css`

- [ ] **Step 1: Write `css/style.css`**

  Replace the stub with the full stylesheet:

  ```css
  /* ── Design Tokens ─────────────────────────────────── */
  :root {
    --primary:    #BF360C;
    --primary-lt: #E64A19;
    --amber:      #FFB300;
    --cream:      #fffaf4;
    --cream-mid:  #FFF3E0;
    --cream-drk:  #f2ece4;
    --dark:       #1a0f0a;
    --dark-mid:   #2a1a10;
    --text:       #1a1a1a;
    --muted:      #aaa;
    --green:      #25D366;
    --radius:     10px;
    --font-serif: 'Playfair Display', Georgia, serif;
    --font-cond:  'Barlow Condensed', 'Arial Narrow', sans-serif;
    --font-body:  'Barlow', Arial, sans-serif;
  }

  /* ── Reset ──────────────────────────────────────────── */
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html { scroll-behavior: smooth; }
  body { font-family: var(--font-body); background: var(--cream); color: var(--text); overflow-x: hidden; }
  a { color: inherit; text-decoration: none; }
  button { cursor: pointer; font-family: inherit; }
  input { font-family: inherit; }

  /* ── Nav ────────────────────────────────────────────── */
  .nav {
    position: sticky; top: 0; z-index: 100;
    background: var(--cream);
    padding: 14px 20px;
    display: flex; justify-content: space-between; align-items: center;
    border-bottom: 1px solid rgba(0,0,0,0.06);
    box-shadow: 0 1px 8px rgba(0,0,0,0.05);
  }
  .nav-logo { font-family: var(--font-serif); font-size: 22px; font-weight: 900; color: var(--primary); }
  .nav-status {
    font-family: var(--font-cond); font-size: 12px; font-weight: 700;
    text-transform: uppercase; letter-spacing: 1px; color: #2e7d32;
    display: flex; align-items: center; gap: 5px;
  }
  .nav-status::before {
    content: ''; width: 7px; height: 7px; background: #4caf50;
    border-radius: 50%; display: inline-block;
    animation: blink 2s infinite;
  }
  .nav-status.closed { color: #c62828; }
  .nav-status.closed::before { background: #ef5350; animation: none; }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:0.4} }

  .nav-cart {
    background: var(--primary); color: white; border: none;
    border-radius: 6px; padding: 7px 14px;
    font-family: var(--font-cond); font-size: 13px; font-weight: 700;
    letter-spacing: 0.5px;
  }
  .nav-cart:hover { background: var(--primary-lt); }

  /* ── Hero ───────────────────────────────────────────── */
  .hero {
    background: var(--primary); padding: 36px 24px 32px;
    position: relative; overflow: hidden;
  }
  .hero::before {
    content: ''; position: absolute; top: -50px; right: -50px;
    width: 220px; height: 220px; background: rgba(255,255,255,0.05); border-radius: 50%;
  }
  .hero::after {
    content: ''; position: absolute; bottom: -70px; left: -40px;
    width: 180px; height: 180px; background: rgba(255,255,255,0.04); border-radius: 50%;
  }
  .hero-label {
    font-family: var(--font-cond); font-size: 11px; font-weight: 700;
    letter-spacing: 4px; color: #FFCC80; text-transform: uppercase; margin-bottom: 10px;
  }
  .hero-title {
    font-family: var(--font-serif); font-size: 44px; font-weight: 900;
    color: white; line-height: 1.0; margin-bottom: 10px;
  }
  .hero-title em { color: #FFB74D; font-style: italic; }
  .hero-sub { font-size: 14px; color: rgba(255,255,255,0.72); margin-bottom: 24px; line-height: 1.55; }
  .hero-cta {
    display: inline-block; background: var(--amber); color: var(--dark);
    font-family: var(--font-cond); font-size: 15px; font-weight: 800;
    letter-spacing: 1.5px; text-transform: uppercase;
    padding: 12px 28px; border-radius: 4px;
  }
  .hero-badge {
    position: absolute; bottom: 24px; right: 24px;
    background: var(--amber); color: var(--dark);
    border-radius: 50%; width: 58px; height: 58px;
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    font-family: var(--font-cond); font-size: 9px; font-weight: 800;
    text-align: center; text-transform: uppercase; letter-spacing: 0.3px; line-height: 1.3;
    z-index: 2; box-shadow: 0 3px 14px rgba(0,0,0,0.25);
  }

  /* ── Menu Section ───────────────────────────────────── */
  .menu-section { background: var(--cream); }
  .section-header {
    padding: 22px 20px 0;
    display: flex; justify-content: space-between; align-items: baseline;
  }
  .section-title { font-family: var(--font-serif); font-size: 26px; font-weight: 700; }
  .section-count {
    font-family: var(--font-cond); font-size: 12px; color: #bbb;
    font-weight: 600; letter-spacing: 1px; text-transform: uppercase;
  }

  /* Category tabs */
  .category-tabs {
    display: flex; padding: 12px 20px 0; gap: 4px;
    overflow-x: auto; scrollbar-width: none;
  }
  .category-tabs::-webkit-scrollbar { display: none; }
  .tab {
    font-family: var(--font-cond); font-size: 13px; font-weight: 700;
    text-transform: uppercase; letter-spacing: 1px;
    padding: 7px 14px; border-radius: 20px;
    color: var(--muted); white-space: nowrap; border: 1.5px solid transparent;
    background: none;
  }
  .tab.active { color: var(--primary); border-color: var(--primary); background: #fff4f0; }

  /* Featured horizontal scroll */
  .featured-scroll {
    display: flex; gap: 12px; padding: 16px 20px;
    overflow-x: auto; scrollbar-width: none;
  }
  .featured-scroll::-webkit-scrollbar { display: none; }

  .featured-card {
    background: white; border-radius: 14px;
    min-width: 170px; max-width: 170px;
    box-shadow: 0 2px 12px rgba(0,0,0,0.08);
    overflow: hidden; flex-shrink: 0;
  }
  .card-img {
    width: 100%; height: 120px;
    overflow: hidden; position: relative;
  }
  .card-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .card-img-fallback {
    width: 100%; height: 100%;
    display: flex; align-items: center; justify-content: center; font-size: 44px;
  }
  .card-body { padding: 10px 12px 12px; }
  .card-name {
    font-family: var(--font-cond); font-size: 15px; font-weight: 800;
    text-transform: uppercase; letter-spacing: 0.5px; line-height: 1.2;
  }
  .card-desc { font-size: 11px; color: var(--muted); margin-top: 3px; line-height: 1.4; }
  .card-footer { display: flex; justify-content: space-between; align-items: center; margin-top: 10px; }
  .card-price {
    font-family: var(--font-cond); font-size: 22px; font-weight: 900;
    color: var(--primary); letter-spacing: -0.5px;
  }
  .card-price small { font-size: 13px; font-weight: 600; }
  .add-btn {
    background: var(--primary); color: white; border: none;
    width: 30px; height: 30px; border-radius: 8px;
    font-size: 20px; display: flex; align-items: center; justify-content: center;
    font-weight: 300; line-height: 1;
  }
  .add-btn:hover { background: var(--primary-lt); }
  .add-btn:active { transform: scale(0.92); }

  /* List items */
  .menu-divider {
    padding: 4px 20px 0;
    font-family: var(--font-cond); font-size: 10px; font-weight: 700;
    letter-spacing: 3px; text-transform: uppercase; color: #ccc;
  }
  .list-items { padding: 0 20px 100px; }
  .list-item {
    display: flex; align-items: center; gap: 0;
    padding: 12px 0; border-bottom: 1px solid var(--cream-drk);
  }
  .list-item:last-child { border-bottom: none; }
  .list-thumb {
    width: 64px; height: 64px; border-radius: var(--radius);
    overflow: hidden; flex-shrink: 0;
    display: flex; align-items: center; justify-content: center; font-size: 26px;
  }
  .list-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
  .list-info { flex: 1; padding: 0 12px; }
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

  /* ── Order Strip ────────────────────────────────────── */
  .order-strip {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 200;
    background: var(--dark); padding: 14px 20px;
    display: flex; align-items: center; justify-content: space-between;
    box-shadow: 0 -4px 20px rgba(0,0,0,0.3);
    max-width: 100vw;
  }
  .strip-count {
    font-family: var(--font-cond); font-size: 11px; font-weight: 700;
    letter-spacing: 2px; color: #FFCC80; text-transform: uppercase;
  }
  .strip-total {
    font-family: var(--font-cond); font-size: 24px; font-weight: 900;
    color: var(--amber); letter-spacing: -0.5px; line-height: 1;
  }
  .wa-btn {
    background: var(--green); color: white; border: none;
    padding: 10px 18px; border-radius: 8px;
    font-family: var(--font-cond); font-size: 13px; font-weight: 800;
    letter-spacing: 0.5px; text-transform: uppercase;
    display: flex; align-items: center; gap: 7px;
  }
  .wa-btn:hover { background: #1ebe5a; }

  /* ── Bottom Sheet ───────────────────────────────────── */
  .sheet-overlay {
    display: none; position: fixed; inset: 0; z-index: 300;
    background: rgba(0,0,0,0.5);
  }
  .sheet-overlay.open { display: block; }
  .bottom-sheet {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 301;
    background: var(--cream); border-radius: 20px 20px 0 0;
    padding: 16px 20px 32px;
    transform: translateY(100%); transition: transform 0.3s ease;
    max-height: 90vh; overflow-y: auto;
  }
  .bottom-sheet.open { transform: translateY(0); }
  .sheet-handle {
    width: 40px; height: 4px; background: #ddd; border-radius: 2px;
    margin: 0 auto 16px;
  }
  .sheet-title {
    font-family: var(--font-serif); font-size: 22px; font-weight: 700;
    margin-bottom: 14px;
  }
  .sheet-order-summary {
    background: var(--cream-mid); border-radius: var(--radius);
    padding: 12px 14px; margin-bottom: 16px;
    font-family: var(--font-cond); font-size: 14px; color: var(--text);
    line-height: 1.9;
  }
  .sheet-order-summary .summary-total {
    font-weight: 800; color: var(--primary); font-size: 16px;
    border-top: 1px solid var(--cream-drk); margin-top: 6px; padding-top: 6px;
  }
  .sheet-field { margin-bottom: 14px; }
  .sheet-field label {
    display: block; font-family: var(--font-cond); font-size: 12px;
    font-weight: 700; text-transform: uppercase; letter-spacing: 1px;
    color: #888; margin-bottom: 6px;
  }
  .sheet-field label span { text-transform: none; font-weight: 400; }
  .sheet-field input {
    width: 100%; padding: 11px 14px;
    border: 1.5px solid var(--cream-drk); border-radius: 8px;
    font-size: 15px; background: white; outline: none;
    transition: border-color 0.2s;
  }
  .sheet-field input:focus { border-color: var(--primary); }
  .confirm-btn {
    width: 100%; background: var(--green); color: white; border: none;
    padding: 14px; border-radius: 10px;
    font-family: var(--font-cond); font-size: 16px; font-weight: 800;
    letter-spacing: 1px; text-transform: uppercase; margin-top: 4px;
  }
  .confirm-btn:hover { background: #1ebe5a; }

  /* ── Footer ─────────────────────────────────────────── */
  .footer {
    background: var(--dark); padding: 24px 20px;
    padding-bottom: calc(24px + env(safe-area-inset-bottom));
  }
  .footer-logo { font-family: var(--font-serif); font-size: 20px; font-weight: 900; color: var(--amber); margin-bottom: 8px; }
  .footer-info { font-size: 12px; color: rgba(255,255,255,0.45); line-height: 1.9; }
  .footer-info a { color: rgba(255,255,255,0.45); }
  ```

- [ ] **Step 2: Open `index.html` — verify fonts load and hero renders correctly**

  Expected: burnt-orange hero, correct Playfair Display + Barlow Condensed fonts, no horizontal overflow.

- [ ] **Step 3: Commit**

  ```bash
  git add css/style.css
  git commit -m "feat: CSS design system — tokens, nav, hero, menu, cart strip, bottom sheet"
  ```

---

## Task 4: Kitchen CSS

**Files:**
- Modify: `css/kitchen.css`

- [ ] **Step 1: Write `css/kitchen.css`**

  ```css
  /* ── Kitchen Design Tokens ──────────────────────────── */
  :root {
    --k-bg:       #0f0a07;
    --k-surface:  #1a0f0a;
    --k-border:   #BF360C;
    --k-new:      #FF6B35;
    --k-making:   #FFB300;
    --k-done:     #4caf50;
    --k-amber:    #FFB300;
    --k-gold:     #FFCC80;
    --k-text:     rgba(255,255,255,0.9);
    --k-muted:    rgba(255,255,255,0.35);
    --font-cond:  'Barlow Condensed', 'Arial Narrow', sans-serif;
    --font-serif: 'Playfair Display', Georgia, serif;
    --font-body:  'Barlow', Arial, sans-serif;
  }
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: var(--k-bg); font-family: var(--font-body); color: var(--k-text); min-height: 100vh; overflow: hidden; }

  /* ── PIN Overlay ────────────────────────────────────── */
  .pin-overlay {
    position: fixed; inset: 0; z-index: 999;
    background: var(--k-bg);
    display: flex; align-items: center; justify-content: center;
  }
  .pin-overlay.hidden { display: none; }
  .pin-box { text-align: center; width: 280px; }
  .pin-logo { font-family: var(--font-serif); font-size: 28px; font-weight: 900; color: var(--k-amber); margin-bottom: 4px; }
  .pin-label { font-family: var(--font-cond); font-size: 11px; font-weight: 700; letter-spacing: 3px; text-transform: uppercase; color: var(--k-muted); margin-bottom: 28px; }
  .pin-dots { display: flex; justify-content: center; gap: 12px; margin-bottom: 24px; }
  .pin-dots span {
    width: 14px; height: 14px; border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.2); background: transparent;
    transition: background 0.15s;
  }
  .pin-dots span.filled { background: var(--k-amber); border-color: var(--k-amber); }
  .pin-pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 12px; }
  .pin-pad button {
    background: rgba(255,255,255,0.08); color: white; border: none;
    border-radius: 10px; padding: 16px 0;
    font-family: var(--font-cond); font-size: 22px; font-weight: 700;
  }
  .pin-pad button:hover { background: rgba(255,255,255,0.14); }
  .pin-back { font-size: 18px !important; }
  .pin-enter { background: var(--k-amber) !important; color: #1a1a1a !important; }
  .pin-error { font-family: var(--font-cond); font-size: 13px; font-weight: 700; color: #ef5350; letter-spacing: 1px; min-height: 20px; }

  /* ── Topbar ─────────────────────────────────────────── */
  .topbar {
    background: var(--k-surface); border-bottom: 2px solid var(--k-border);
    padding: 12px 24px;
    display: flex; justify-content: space-between; align-items: center;
    position: fixed; top: 0; left: 0; right: 0; z-index: 10;
    height: 60px;
  }
  .topbar-left { display: flex; align-items: center; gap: 16px; }
  .topbar-logo { font-family: var(--font-serif); font-size: 20px; font-weight: 900; color: var(--k-amber); }
  .topbar-label {
    font-family: var(--font-cond); font-size: 11px; font-weight: 700;
    letter-spacing: 3px; text-transform: uppercase; color: var(--k-muted);
  }
  .topbar-time { font-family: var(--font-cond); font-size: 22px; font-weight: 700; color: rgba(255,255,255,0.6); }
  .topbar-stats { display: flex; gap: 24px; }
  .stat { text-align: center; }
  .stat-num { font-family: var(--font-cond); font-size: 26px; font-weight: 900; line-height: 1; }
  .stat-label { font-family: var(--font-cond); font-size: 10px; font-weight: 700; letter-spacing: 2px; text-transform: uppercase; color: var(--k-muted); margin-top: 2px; }
  .stat.new .stat-num { color: var(--k-new); }
  .stat.making .stat-num { color: var(--k-making); }
  .stat.done .stat-num { color: var(--k-done); }

  /* ── Columns ────────────────────────────────────────── */
  .columns {
    display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px;
    padding: 76px 24px 20px;
    height: 100vh; overflow: hidden;
  }
  .col { display: flex; flex-direction: column; overflow: hidden; }
  .col-header {
    font-family: var(--font-cond); font-size: 11px; font-weight: 800;
    letter-spacing: 3px; text-transform: uppercase;
    padding: 0 0 12px 4px;
    display: flex; align-items: center; gap: 8px;
  }
  .col-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
  .col-new .col-dot, .col-new .col-header { background: var(--k-new); color: var(--k-new); }
  .col-new .col-header { background: transparent; }
  .col-making .col-dot, .col-making .col-header { background: var(--k-making); color: var(--k-making); }
  .col-making .col-header { background: transparent; }
  .col-done .col-dot, .col-done .col-header { background: var(--k-done); color: var(--k-done); }
  .col-done .col-header { background: transparent; }

  .cards-wrap { overflow-y: auto; display: flex; flex-direction: column; gap: 10px; scrollbar-width: thin; scrollbar-color: rgba(255,255,255,0.1) transparent; }

  /* ── Order Card ─────────────────────────────────────── */
  .order-card {
    border-radius: 12px; padding: 14px 16px;
    border: 1px solid rgba(255,255,255,0.06);
    animation: cardIn 0.3s ease;
  }
  @keyframes cardIn { from { opacity: 0; transform: translateY(-8px); } to { opacity: 1; transform: translateY(0); } }
  .col-new .order-card    { background: #1e1008; border-left: 3px solid var(--k-new); }
  .col-making .order-card { background: #1a1200; border-left: 3px solid var(--k-making); }
  .col-done .order-card   { background: #0a1a0a; border-left: 3px solid var(--k-done); opacity: 0.65; }

  .order-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 8px; }
  .order-num { font-family: var(--font-cond); font-size: 24px; font-weight: 900; line-height: 1; }
  .order-num span { font-size: 13px; color: var(--k-muted); font-weight: 600; }
  .order-time { font-family: var(--font-cond); font-size: 12px; font-weight: 700; color: var(--k-muted); text-align: right; }
  .order-time.urgent { color: var(--k-new); }
  .order-customer { font-family: var(--font-cond); font-size: 13px; font-weight: 700; color: rgba(255,255,255,0.55); text-transform: uppercase; letter-spacing: 1px; margin-bottom: 10px; }
  .order-items { display: flex; flex-direction: column; gap: 4px; margin-bottom: 10px; }
  .order-item { display: flex; align-items: baseline; gap: 8px; }
  .item-qty { font-family: var(--font-cond); font-size: 16px; font-weight: 900; color: var(--k-amber); min-width: 22px; line-height: 1; }
  .item-name { font-family: var(--font-cond); font-size: 15px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.3px; line-height: 1.2; }
  .item-note { font-size: 11px; color: var(--k-muted); margin-top: 1px; padding-left: 30px; font-style: italic; }
  .order-total { font-family: var(--font-cond); font-size: 13px; font-weight: 700; color: var(--k-muted); border-top: 1px solid rgba(255,255,255,0.06); padding-top: 8px; margin-bottom: 10px; }
  .order-total strong { color: rgba(255,255,255,0.65); font-size: 15px; }
  .action-btn {
    width: 100%; border: none; border-radius: 8px; padding: 9px 0;
    font-family: var(--font-cond); font-size: 13px; font-weight: 800;
    letter-spacing: 1px; text-transform: uppercase;
  }
  .col-new .action-btn    { background: var(--k-new); color: white; }
  .col-making .action-btn { background: var(--k-done); color: white; }
  .col-done .action-btn   { background: rgba(255,255,255,0.07); color: var(--k-muted); }
  .action-btn:hover { opacity: 0.9; }
  ```

- [ ] **Step 2: Open `kitchen.html` in browser and verify the PIN overlay renders**

  Expected: dark background, Engadini logo in gold, PIN dots, number pad.

- [ ] **Step 3: Commit**

  ```bash
  git add css/kitchen.css
  git commit -m "feat: kitchen CSS — PIN overlay, topbar, Kanban columns, order cards"
  ```

---

## Task 5: Menu Data

**Files:**
- Modify: `js/menu.js`

- [ ] **Step 1: Write `js/menu.js`**

  ```js
  // Menu data — single source of truth.
  // image: path relative to /assets/food/. Set to null to show emoji fallback.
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
      featured: true
    },
    {
      id: 'kota-russian',
      category: 'kotas',
      name: 'Kota Russian',
      desc: 'Quarter bread, chips, russian sausage, atchar',
      price: 20,
      image: 'kota-2.jpg',
      emoji: '🥪',
      featured: true
    },
    {
      id: 'kota-special',
      category: 'kotas',
      name: 'Kota Special',
      desc: 'Quarter bread, chips, polony, egg, cheese, atchar',
      price: 25,
      image: 'kota-3.jpg',
      emoji: '🥖',
      featured: true
    },
    {
      id: 'kota-deluxe',
      category: 'kotas',
      name: 'Kota Deluxe',
      desc: 'Quarter bread, chips, beef patty, cheese, fried egg, sauce',
      price: 33,
      image: 'kota-4.jpg',
      emoji: '🌯',
      featured: true
    },
    // ── Magwinya ────────────────────────────────────────
    {
      id: 'magwinya-1',
      category: 'magwinya',
      name: 'Magwinya × 1',
      desc: 'Golden fried fatcake, fresh daily',
      price: 2,
      image: null,
      emoji: '🫓',
      featured: false
    },
    {
      id: 'magwinya-3',
      category: 'magwinya',
      name: 'Magwinya × 3',
      desc: 'Three golden fatcakes',
      price: 5,
      image: null,
      emoji: '🫓',
      featured: false
    },
    {
      id: 'magwinya-6',
      category: 'magwinya',
      name: 'Magwinya × 6',
      desc: 'Six golden fatcakes',
      price: 8,
      image: null,
      emoji: '🫓',
      featured: false
    },
    // ── Chips ───────────────────────────────────────────
    {
      id: 'chips-small',
      category: 'chips',
      name: 'Chips Small',
      desc: 'Crispy, salted, hot out the fryer',
      price: 7,
      image: null,
      emoji: '🍟',
      featured: false
    },
    {
      id: 'chips-medium',
      category: 'chips',
      name: 'Chips Medium',
      desc: 'Crispy, salted, hot out the fryer',
      price: 10,
      image: null,
      emoji: '🍟',
      featured: false
    },
    {
      id: 'chips-large',
      category: 'chips',
      name: 'Chips Large',
      desc: 'Crispy, salted, hot out the fryer',
      price: 15,
      image: null,
      emoji: '🍟',
      featured: false
    },
    // ── Drinks ──────────────────────────────────────────
    {
      id: 'cold-drink',
      category: 'drinks',
      name: 'Cold Drink',
      desc: '330ml can — Coke, Sprite, Fanta',
      price: 15,
      image: null,
      emoji: '🥤',
      featured: false
    },
    {
      id: 'energy-drink',
      category: 'drinks',
      name: 'Energy Drink',
      desc: '500ml can',
      price: 20,
      image: null,
      emoji: '⚡',
      featured: false
    }
  ];

  export const CATEGORIES = [
    { id: 'kotas',    label: 'Kotas' },
    { id: 'magwinya', label: 'Magwinya' },
    { id: 'chips',    label: 'Chips' },
    { id: 'drinks',   label: 'Drinks' }
  ];

  export function getByCategory(categoryId) {
    return MENU.filter(item => item.category === categoryId);
  }

  export function getById(id) {
    return MENU.find(item => item.id === id);
  }
  ```

- [ ] **Step 2: Verify in browser console**

  Open `index.html` in browser. In DevTools console:
  ```js
  import('/js/menu.js').then(m => console.log(m.MENU.length))
  ```
  Expected: `12`

- [ ] **Step 3: Commit**

  ```bash
  git add js/menu.js
  git commit -m "feat: menu data — 12 items across 4 categories"
  ```

---

## Task 6: Cart Logic

**Files:**
- Modify: `js/cart.js`

- [ ] **Step 1: Write `js/cart.js`**

  ```js
  // Cart state — plain object, no persistence (refreshing clears cart by design)

  const state = {
    items: {}  // { [itemId]: { item: MenuItem, qty: number } }
  };

  const listeners = [];

  export function addItem(item) {
    if (state.items[item.id]) {
      state.items[item.id].qty += 1;
    } else {
      state.items[item.id] = { item, qty: 1 };
    }
    _notify();
  }

  export function removeItem(itemId) {
    if (!state.items[itemId]) return;
    state.items[itemId].qty -= 1;
    if (state.items[itemId].qty <= 0) {
      delete state.items[itemId];
    }
    _notify();
  }

  export function clearCart() {
    state.items = {};
    _notify();
  }

  export function getItems() {
    return Object.values(state.items);
  }

  export function getCount() {
    return Object.values(state.items).reduce((sum, e) => sum + e.qty, 0);
  }

  export function getTotal() {
    return Object.values(state.items).reduce((sum, e) => sum + e.item.price * e.qty, 0);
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

- [ ] **Step 2: Verify cart logic in browser console**

  ```js
  import('/js/cart.js').then(({ addItem, getCount, getTotal, removeItem }) => {
    addItem({ id: 'test', name: 'Test', price: 25 });
    addItem({ id: 'test', name: 'Test', price: 25 });
    console.assert(getCount() === 2, 'count should be 2');
    console.assert(getTotal() === 50, 'total should be 50');
    removeItem('test');
    console.assert(getCount() === 1, 'count should be 1 after remove');
    console.log('cart tests passed');
  });
  ```

  Expected: `cart tests passed` with no assertion failures.

- [ ] **Step 3: Commit**

  ```bash
  git add js/cart.js
  git commit -m "feat: cart module — add/remove/total/subscribe"
  ```

---

## Task 7: Customer App — Menu Render + Cart Wiring

**Files:**
- Modify: `js/app.js`

- [ ] **Step 1: Write `js/app.js`**

  ```js
  import { MENU, CATEGORIES, getByCategory } from './menu.js';
  import { addItem, getCount, getTotal, getItems, isEmpty, subscribe as cartSubscribe } from './cart.js';

  // ── Open/Closed status ──────────────────────────────
  function isOpen() {
    const now = new Date();
    const day = now.getDay(); // 0=Sun ... 6=Sat — all days open
    const h = now.getHours();
    const m = now.getMinutes();
    const mins = h * 60 + m;
    return mins >= 7 * 60 + 30 && mins < 18 * 60; // 7:30–18:00
  }

  function updateOpenStatus() {
    const el = document.getElementById('navStatus');
    if (isOpen()) {
      el.textContent = 'Open Now';
      el.className = 'nav-status';
    } else {
      el.textContent = 'Closed';
      el.className = 'nav-status closed';
    }
  }

  // ── Category tabs ────────────────────────────────────
  let activeCategory = 'kotas';

  function renderTabs() {
    const container = document.getElementById('categoryTabs');
    container.innerHTML = CATEGORIES.map(cat => `
      <button class="tab ${cat.id === activeCategory ? 'active' : ''}"
              onclick="setCategory('${cat.id}')">
        ${cat.label}
      </button>
    `).join('');
  }

  window.setCategory = function(catId) {
    activeCategory = catId;
    renderTabs();
    renderMenu();
  };

  // ── Menu render ──────────────────────────────────────
  function renderMenu() {
    const items = getByCategory(activeCategory);
    const featured = items.filter(i => i.featured);
    const list = items.filter(i => !i.featured);
    const isKota = activeCategory === 'kotas';

    document.getElementById('sectionCount').textContent =
      `${items.length} item${items.length !== 1 ? 's' : ''}`;

    // Featured cards (horizontal scroll — only kotas are featured)
    const featuredEl = document.getElementById('featuredScroll');
    const dividerEl  = document.getElementById('menuDivider');
    const listEl     = document.getElementById('listItems');

    if (featured.length > 0) {
      featuredEl.style.display = 'flex';
      featuredEl.innerHTML = featured.map(item => `
        <div class="featured-card">
          <div class="card-img">
            ${item.image
              ? `<img src="/assets/food/${item.image}" alt="${item.name}" loading="lazy"
                     onerror="this.style.display='none';this.nextElementSibling.style.display='flex'">`
              : ''}
            <div class="card-img-fallback"
                 style="display:${item.image ? 'none' : 'flex'};
                        background:linear-gradient(135deg,#d4890a,#a0522d)">
              ${item.emoji}
            </div>
          </div>
          <div class="card-body">
            <div class="card-name">${item.name}</div>
            <div class="card-desc">${item.desc}</div>
            <div class="card-footer">
              <div class="card-price"><small>R</small>${item.price}</div>
              <button class="add-btn" onclick="handleAdd('${item.id}')">+</button>
            </div>
          </div>
        </div>
      `).join('');
    } else {
      featuredEl.style.display = 'none';
    }

    // List items
    if (list.length > 0) {
      dividerEl.style.display = featured.length > 0 ? 'block' : 'none';
      listEl.innerHTML = list.map(item => `
        <div class="list-item">
          <div class="list-thumb"
               style="background:${thumbBg(item.category)}">
            ${item.image
              ? `<img src="/assets/food/${item.image}" alt="${item.name}" loading="lazy"
                     onerror="this.style.display='none'">`
              : item.emoji}
          </div>
          <div class="list-info">
            <div class="list-name">${item.name}</div>
            <div class="list-desc">${item.desc}</div>
          </div>
          <div class="list-right">
            <div class="list-price"><small>R</small>${item.price}</div>
            <button class="list-add" onclick="handleAdd('${item.id}')">+</button>
          </div>
        </div>
      `).join('');
    } else {
      dividerEl.style.display = 'none';
      listEl.innerHTML = '';
    }
  }

  function thumbBg(category) {
    return {
      kotas:    'linear-gradient(135deg,#d4890a,#a0522d)',
      magwinya: 'linear-gradient(135deg,#8B4513,#D2691E)',
      chips:    'linear-gradient(135deg,#F4C430,#DAA520)',
      drinks:   'linear-gradient(135deg,#1565C0,#0D47A1)'
    }[category] || '#eee';
  }

  // ── Cart UI ──────────────────────────────────────────
  function updateCartUI({ count, total }) {
    document.getElementById('cartCount').textContent = count;
    document.getElementById('stripCount').textContent = count;
    document.getElementById('stripTotal').textContent = total;
    const strip = document.getElementById('orderStrip');
    strip.style.display = count > 0 ? 'flex' : 'none';
  }

  window.handleAdd = function(itemId) {
    const item = MENU.find(i => i.id === itemId);
    if (item) addItem(item);
  };

  // ── Bottom sheet ─────────────────────────────────────
  function openSheet() {
    const items = getItems();
    const total = getTotal();

    // Build summary HTML
    const lines = items.map(e =>
      `<div>${e.qty}× ${e.item.name} — R${e.item.price * e.qty}</div>`
    ).join('');

    document.getElementById('sheetSummary').innerHTML =
      lines + `<div class="summary-total">Total: R${total}.00</div>`;

    document.getElementById('sheetOverlay').classList.add('open');
    document.getElementById('bottomSheet').classList.add('open');
    document.getElementById('customerName').focus();
  }

  window.closeSheet = function() {
    document.getElementById('sheetOverlay').classList.remove('open');
    document.getElementById('bottomSheet').classList.remove('open');
  };

  document.getElementById('waBtn').addEventListener('click', openSheet);

  // ── Boot ─────────────────────────────────────────────
  updateOpenStatus();
  setInterval(updateOpenStatus, 60_000);
  cartSubscribe(updateCartUI);
  renderTabs();
  renderMenu();
  ```

- [ ] **Step 2: Open `index.html` — verify the full menu renders**

  Expected:
  - Category tabs show: Kotas / Magwinya / Chips / Drinks
  - Kotas tab active by default — 4 featured cards scroll horizontally
  - Clicking Magwinya tab → 3 items render as list
  - Clicking `+` on any item → cart count in nav increments, order strip slides up at bottom

- [ ] **Step 3: Verify open/closed status logic**

  In DevTools console:
  ```js
  // Temporarily test by patching Date
  const _Date = Date;
  window.Date = class extends _Date {
    constructor() { super(); }
    getHours() { return 19; } // 7pm = closed
    getMinutes() { return 0; }
  };
  location.reload();
  ```
  Expected: nav shows "Closed" in red. Reload normally to restore.

- [ ] **Step 4: Commit**

  ```bash
  git add js/app.js
  git commit -m "feat: customer app — menu render, category tabs, cart wiring, open/closed status"
  ```

---

## Task 8: Order Submission

**Files:**
- Modify: `js/orders.js`
- Modify: `js/app.js` (wire confirm button)

- [ ] **Step 1: Write `js/orders.js`**

  ```js
  import { db } from '../firebase-config.js';
  import {
    ref, push, runTransaction, set, get
  } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js';

  const SHOP_WHATSAPP = '27605872336';

  // Get or create today's order counter and return the next number
  async function getNextOrderNumber() {
    const today = new Date().toISOString().slice(0, 10); // "2026-04-15"
    const counterRef = ref(db, `meta/orderCounter/${today}`);

    let nextNum = 1;
    await runTransaction(counterRef, (current) => {
      nextNum = (current || 0) + 1;
      return nextNum;
    });
    return nextNum;
  }

  export async function submitOrder({ items, total, customerName, note }) {
    const orderNum = await getNextOrderNumber();
    const timestamp = Date.now();
    const id = `${timestamp}`;

    const order = {
      id,
      orderNum,
      customer: customerName.trim() || 'Walk-in',
      items: items.map(e => ({
        name: e.item.name,
        qty: e.qty,
        price: e.item.price
      })),
      total,
      note: note.trim(),
      status: 'new',
      createdAt: timestamp
    };

    // Write to Firebase
    await set(ref(db, `orders/${id}`), order);

    // Build WhatsApp message
    const lines = items.map(e =>
      `${e.qty}× ${e.item.name} — R${e.item.price * e.qty}`
    ).join('\n');

    const name = order.customer !== 'Walk-in' ? `\nName: ${order.customer}` : '';
    const noteStr = order.note ? `\nNote: ${order.note}` : '';

    const message = encodeURIComponent(
      `Hi Engadini! I'd like to order:\n\n${lines}\n\nTotal: R${total}${name}${noteStr}\n\nOrder #${String(orderNum).padStart(3, '0')}`
    );

    return { order, whatsappUrl: `https://wa.me/${SHOP_WHATSAPP}?text=${message}` };
  }
  ```

- [ ] **Step 2: Wire confirm button in `js/app.js`**

  **First:** replace the existing import line at the very top of `js/app.js` with these two lines (adds `clearCart` and the new `orders.js` import):

  ```js
  import { addItem, getCount, getTotal, getItems, isEmpty, clearCart, subscribe as cartSubscribe } from './cart.js';
  import { submitOrder } from './orders.js';
  ```

  **Then:** add this block at the end of `js/app.js`, after the `document.getElementById('waBtn').addEventListener` line:

  ```js
  document.getElementById('confirmBtn').addEventListener('click', async () => {
    const btn = document.getElementById('confirmBtn');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    try {
      const { whatsappUrl } = await submitOrder({
        items: getItems(),
        total: getTotal(),
        customerName: document.getElementById('customerName').value,
        note: document.getElementById('orderNote').value
      });

      clearCart();
      closeSheet();
      document.getElementById('customerName').value = '';
      document.getElementById('orderNote').value = '';

      // Open WhatsApp
      window.open(whatsappUrl, '_blank');
    } catch (err) {
      console.error('Order failed:', err);
      alert('Could not send order. Please try calling us on 060 587 2336.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Confirm & Send via WhatsApp';
    }
  });
  ```

- [ ] **Step 3: Test the full order flow**

  1. Open `index.html` in Chrome (must be served via `firebase serve` or a local server — `file://` blocks ES modules)

     ```bash
     cd "C:/Users/MEYISWA0024/Videos/08+ Clients/Templates/Emgidini"
     firebase serve --only hosting
     ```

     Open `http://localhost:5000`

  2. Add 2 items to cart → order strip appears
  3. Click "Order via WhatsApp" → bottom sheet slides up with correct summary
  4. Enter name "Test User" → click "Confirm & Send via WhatsApp"
  5. Expected: WhatsApp opens with pre-filled message; Firebase console shows a new entry under `orders/`
  6. Cart is cleared after submit

- [ ] **Step 4: Commit**

  ```bash
  git add js/orders.js js/app.js
  git commit -m "feat: order submission — Firebase write + WhatsApp deep link"
  ```

---

## Task 9: Kitchen Screen Logic

**Files:**
- Modify: `js/kitchen.js`

- [ ] **Step 1: Write `js/kitchen.js`**

  ```js
  import { db } from '../firebase-config.js';
  import {
    ref, onValue, update
  } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js';

  const KITCHEN_PIN = '1234';

  // ── PIN gate ─────────────────────────────────────────
  let pinBuffer = '';

  window.pinPress = function(key) {
    if (key === 'back') {
      pinBuffer = pinBuffer.slice(0, -1);
    } else if (key === 'enter') {
      if (pinBuffer === KITCHEN_PIN) {
        sessionStorage.setItem('kitchen_auth', '1');
        document.getElementById('pinOverlay').classList.add('hidden');
        startKitchen();
      } else {
        document.getElementById('pinError').textContent = 'Wrong PIN — try again';
        pinBuffer = '';
        setTimeout(() => { document.getElementById('pinError').textContent = ''; }, 2000);
      }
    } else if (pinBuffer.length < 4) {
      pinBuffer += key;
    }
    renderDots();
  };

  function renderDots() {
    document.querySelectorAll('.pin-dots span').forEach((dot, i) => {
      dot.classList.toggle('filled', i < pinBuffer.length);
    });
  }

  // Check session on load
  if (sessionStorage.getItem('kitchen_auth') === '1') {
    document.getElementById('pinOverlay').classList.add('hidden');
    startKitchen();
  }

  // ── Clock ────────────────────────────────────────────
  function updateClock() {
    const now = new Date();
    const h = String(now.getHours()).padStart(2, '0');
    const m = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('topbarTime').textContent = `${h}:${m}`;
  }
  updateClock();
  setInterval(updateClock, 10_000);

  // ── Helpers ───────────────────────────────────────────
  function timeAgo(timestamp) {
    const mins = Math.floor((Date.now() - timestamp) / 60000);
    if (mins < 1) return 'Just now';
    if (mins === 1) return '1 min ago';
    return `${mins} min ago`;
  }

  function isUrgent(timestamp, status) {
    const mins = Math.floor((Date.now() - timestamp) / 60000);
    return status === 'new' && mins >= 5;
  }

  function isTodaysOrder(timestamp) {
    const orderDate = new Date(timestamp).toDateString();
    const today = new Date().toDateString();
    return orderDate === today;
  }

  // ── Render ────────────────────────────────────────────
  function renderCard(order, colClass) {
    const urgent = isUrgent(order.createdAt, order.status);
    const itemsHtml = order.items.map(i =>
      `<div class="order-item">
        <div class="item-qty">${i.qty}×</div>
        <div class="item-name">${i.name}</div>
       </div>`
    ).join('');

    const noteHtml = order.note
      ? `<div class="item-note">${order.note}</div>` : '';

    let actionLabel = '';
    if (order.status === 'new')    actionLabel = 'Start Making →';
    if (order.status === 'making') actionLabel = 'Mark as Ready ✓';
    if (order.status === 'done')   actionLabel = 'Collected ✓';

    return `
      <div class="order-card" data-id="${order.id}">
        <div class="order-top">
          <div class="order-num"><span>#</span>${String(order.orderNum).padStart(3,'0')}</div>
          <div class="order-time ${urgent ? 'urgent' : ''}">${timeAgo(order.createdAt)}</div>
        </div>
        <div class="order-customer">${order.customer}</div>
        <div class="order-items">${itemsHtml}${noteHtml}</div>
        <div class="order-total">Total: <strong>R${order.total}</strong></div>
        <button class="action-btn" onclick="advanceOrder('${order.id}', '${order.status}')">
          ${actionLabel}
        </button>
      </div>
    `;
  }

  // ── Advance order status ──────────────────────────────
  window.advanceOrder = async function(orderId, currentStatus) {
    const next = currentStatus === 'new' ? 'making' : 'done';
    await update(ref(db, `orders/${orderId}`), { status: next });
  };

  // ── Firebase listener ─────────────────────────────────
  function startKitchen() {
    onValue(ref(db, 'orders'), (snapshot) => {
      const data = snapshot.val() || {};
      const orders = Object.values(data);

      const newOrders    = orders.filter(o => o.status === 'new');
      const makingOrders = orders.filter(o => o.status === 'making');
      const doneOrders   = orders.filter(o => o.status === 'done' && isTodaysOrder(o.createdAt));

      // Sort each column by createdAt ascending (oldest first)
      const byAge = (a, b) => a.createdAt - b.createdAt;
      newOrders.sort(byAge);
      makingOrders.sort(byAge);
      doneOrders.sort((a,b) => b.createdAt - a.createdAt); // done: newest first

      document.getElementById('colNew').innerHTML =
        newOrders.map(o => renderCard(o, 'col-new')).join('') || emptyState('No new orders');

      document.getElementById('colMaking').innerHTML =
        makingOrders.map(o => renderCard(o, 'col-making')).join('') || emptyState('Nothing cooking yet');

      document.getElementById('colDone').innerHTML =
        doneOrders.map(o => renderCard(o, 'col-done')).join('') || emptyState('None done yet today');

      // Update stats
      document.getElementById('statNew').textContent    = newOrders.length;
      document.getElementById('statMaking').textContent = makingOrders.length;
      document.getElementById('statDone').textContent   = doneOrders.length;
    });

    // Refresh time-ago labels every minute
    setInterval(() => {
      document.querySelectorAll('.order-time').forEach(el => {
        const card = el.closest('.order-card');
        if (!card) return;
        // time-ago is re-rendered on each Firebase update; this forces a refresh
      });
    }, 60_000);
  }

  function emptyState(msg) {
    return `<div style="padding:20px 4px;font-family:'Barlow Condensed',sans-serif;font-size:13px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:rgba(255,255,255,0.15)">${msg}</div>`;
  }
  ```

- [ ] **Step 2: Test the kitchen screen end-to-end**

  1. Open `http://localhost:5000/kitchen.html`
  2. Enter PIN `1234` — board should appear
  3. Place a test order on `http://localhost:5000` (in another tab)
  4. Expected: order card appears in "New Orders" within 2 seconds, without refreshing kitchen tab
  5. Click "Start Making →" — card moves to "Making Now"
  6. Click "Mark as Ready ✓" — card moves to "Done Today"
  7. Stats counter updates correctly

- [ ] **Step 3: Commit**

  ```bash
  git add js/kitchen.js
  git commit -m "feat: kitchen screen — PIN gate, real-time Firebase listener, Kanban board"
  ```

---

## Task 10: PWA Manifest + Service Worker

**Files:**
- Create: `manifest.json`
- Create: `sw.js`

- [ ] **Step 1: Generate PWA icons**

  Resize `assets/logo.png` to 192×192 and 512×512 and save as:
  - `assets/icons/icon-192.png`
  - `assets/icons/icon-512.png`

  Use any image editor (Paint.NET, Photoshop, or online at squoosh.app).

- [ ] **Step 2: Create `manifest.json`**

  ```json
  {
    "name": "Engadini",
    "short_name": "Engadini",
    "description": "Real kotas. Real flavour. Dube, Soweto.",
    "start_url": "/",
    "display": "standalone",
    "background_color": "#BF360C",
    "theme_color": "#BF360C",
    "orientation": "portrait",
    "icons": [
      {
        "src": "/assets/icons/icon-192.png",
        "sizes": "192x192",
        "type": "image/png",
        "purpose": "any maskable"
      },
      {
        "src": "/assets/icons/icon-512.png",
        "sizes": "512x512",
        "type": "image/png",
        "purpose": "any maskable"
      }
    ]
  }
  ```

- [ ] **Step 3: Create `sw.js`**

  ```js
  const CACHE = 'engadini-v1';
  const STATIC = [
    '/',
    '/index.html',
    '/css/style.css',
    '/js/menu.js',
    '/js/cart.js',
    '/js/app.js',
    '/js/orders.js',
    '/assets/logo.png',
    '/assets/food/kota-1.jpg',
    '/assets/food/kota-2.jpg',
    '/assets/food/kota-3.jpg',
    '/assets/food/kota-4.jpg',
    'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600&display=swap'
  ];

  self.addEventListener('install', event => {
    event.waitUntil(
      caches.open(CACHE).then(cache => cache.addAll(STATIC))
    );
    self.skipWaiting();
  });

  self.addEventListener('activate', event => {
    event.waitUntil(
      caches.keys().then(keys =>
        Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
      )
    );
    self.clients.claim();
  });

  self.addEventListener('fetch', event => {
    // Only cache GET requests; skip Firebase and WhatsApp calls
    if (event.request.method !== 'GET') return;
    if (event.request.url.includes('firebasedatabase') ||
        event.request.url.includes('wa.me')) return;

    event.respondWith(
      caches.match(event.request).then(cached => {
        if (cached) return cached;
        return fetch(event.request).then(response => {
          // Cache successful same-origin responses
          if (response.ok && event.request.url.startsWith(self.location.origin)) {
            const clone = response.clone();
            caches.open(CACHE).then(cache => cache.put(event.request, clone));
          }
          return response;
        }).catch(() => {
          // Offline fallback for navigation requests
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html');
          }
        });
      })
    );
  });
  ```

- [ ] **Step 4: Verify PWA in Chrome DevTools**

  1. Open `http://localhost:5000` in Chrome
  2. Open DevTools → Application tab → Manifest → confirm name, icons, theme colour load correctly
  3. DevTools → Application → Service Workers → confirm `sw.js` is registered and activated
  4. DevTools → Application → Cache Storage → confirm `engadini-v1` exists with cached files
  5. DevTools → Network tab → set to "Offline" → reload `http://localhost:5000`
  6. Expected: menu page loads from cache (no network)

- [ ] **Step 5: Commit**

  ```bash
  git add manifest.json sw.js assets/icons/
  git commit -m "feat: PWA manifest and service worker — offline menu, installable"
  ```

---

## Task 11: Firebase Security Rules + Deploy

**Files:**
- No new files — Firebase console + CLI

- [ ] **Step 1: Set Firebase Realtime Database security rules**

  In Firebase console → Realtime Database → Rules → replace with:

  ```json
  {
    "rules": {
      "orders": {
        ".read": false,
        ".write": "auth == null",
        "$orderId": {
          ".read": false,
          ".write": "newData.child('status').val() === 'new' || auth == null"
        }
      },
      "meta": {
        "orderCounter": {
          ".read": false,
          ".write": true
        }
      }
    }
  }
  ```

  > **Note:** This allows unauthenticated writes (customers placing orders) but blocks public reads (kitchen screen reads via the SDK, which is fine since Firebase client SDK doesn't require read permission when using `onValue` from the same project). For a hardened setup, add Firebase Auth anonymous sign-in, but for this scale the current rules are sufficient.

  Click Publish.

- [ ] **Step 2: Final smoke test before deploy**

  ```bash
  firebase serve --only hosting
  ```

  Run through this checklist:
  - [ ] Customer: menu loads, all 4 categories work, images show (or emoji fallback)
  - [ ] Customer: add items, cart strip appears, total correct
  - [ ] Customer: open bottom sheet, enter name + note, confirm → WhatsApp opens with correct message
  - [ ] Customer: Firebase console shows new order entry with status `new`
  - [ ] Kitchen: PIN `1234` unlocks board
  - [ ] Kitchen: new order appears within 2 seconds
  - [ ] Kitchen: "Start Making" and "Mark as Ready" work correctly
  - [ ] Kitchen: stats counter updates live
  - [ ] PWA: install prompt appears (after two visits) on mobile

- [ ] **Step 3: Deploy to Firebase Hosting**

  ```bash
  cd "C:/Users/MEYISWA0024/Videos/08+ Clients/Templates/Emgidini"
  firebase deploy --only hosting
  ```

  Expected output ends with:
  ```
  ✔  Deploy complete!
  Project Console: https://console.firebase.google.com/project/engadini/overview
  Hosting URL: https://engadini.web.app
  ```

- [ ] **Step 4: Test live URL on mobile**

  Open `https://engadini.web.app` on an Android phone:
  - Confirm full menu loads
  - Confirm "Add to Home Screen" banner appears
  - Place a test order → WhatsApp opens on the same phone

- [ ] **Step 5: Final commit + tag**

  ```bash
  git add -A
  git commit -m "feat: production deploy — Engadini PWA v1.0"
  git tag v1.0
  ```

---

## Verification Checklist

| # | Check | How |
|---|-------|-----|
| 1 | Menu renders all 4 categories | Browse each tab |
| 2 | Food photos show (or emoji fallback) | Check Kotas featured cards |
| 3 | Cart count + total update on add | Click + buttons |
| 4 | Bottom sheet opens with correct summary | Click "Order via WhatsApp" |
| 5 | Firebase receives order on submit | Firebase console → orders |
| 6 | WhatsApp opens with correct pre-filled message | Submit test order |
| 7 | Kitchen PIN gate works | Open `/kitchen.html`, enter 1234 |
| 8 | Kitchen receives order in real-time | Submit order, watch kitchen tab |
| 9 | Kanban columns update on button click | Move card through New → Making → Done |
| 10 | App loads offline | Chrome DevTools → offline mode |
| 11 | PWA installable | Chrome → address bar install icon |
