# 🌯 Engadini Kota Shop

A Progressive Web App for ordering at Engadini Kota Shop. Customers browse the menu, build an order, and submit — kitchen sees it live on a separate view.

🔗 Live: _(link once deployed)_

---

## Stack

| Layer | Tech |
| :--- | :--- |
| Frontend | Vanilla HTML / CSS / JS |
| Backend | Firebase (Firestore + Auth) |
| PWA | Service worker + manifest (installable on Android homescreen) |

---

## Features

- Installable PWA — add to homescreen, works offline-first for menu browsing
- Live kitchen view (`kitchen.html`) — new orders appear in real-time via Firestore listeners
- Mobile-optimised for low-data connections
- WhatsApp fallback for confirmations

---

## Local development

```bash
git clone https://github.com/ChumaMike/engadini.git
cd engadini
# Set up Firebase config in firebase-config.js
python -m http.server 8000
```

See [`DEPLOY.md`](DEPLOY.md) for Firebase hosting deployment.

---

## License

All rights reserved — built by [Chuma Meyiswa](https://github.com/ChumaMike) / Skhokho Labs for Engadini Kota Shop.
