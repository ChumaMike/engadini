# Engadini — Going Live Checklist

## Step 1: Firebase Project Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → name it `engadini` → disable Google Analytics → Create project
3. Go to **Build → Realtime Database** → Create database → choose region **europe-west1** → Start in **test mode**
4. Go to **Project Settings** (gear icon) → **Your apps** → click **Add app** → Web (`</>`)
5. Register app as `engadini-web` → copy the config object
6. Open `firebase-config.js` and replace all `PASTE_YOUR_*_HERE` values with your real config

## Step 2: Firebase Security Rules

In Firebase console → Realtime Database → **Rules** tab, replace the rules with:

```json
{
  "rules": {
    "orders": {
      ".read": false,
      ".write": "auth == null"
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

Click **Publish**.

## Step 3: Install Firebase CLI

```bash
npm install -g firebase-tools
firebase login
```

## Step 4: Final Smoke Test

Start the local dev server:

```bash
cd "C:/Users/MEYISWA0024/Videos/08+ Clients/Templates/Emgidini"
firebase serve --only hosting
```

Open http://localhost:5000 and verify:

- [ ] Menu loads — all 4 categories work, kota photos show
- [ ] Add items → cart strip appears, total correct
- [ ] "Order via WhatsApp" → bottom sheet opens with correct summary
- [ ] Enter name + note → "Confirm & Send" → WhatsApp opens with pre-filled order message
- [ ] Firebase console shows new entry under `orders/`
- [ ] Open http://localhost:5000/kitchen.html → PIN overlay shows
- [ ] Enter PIN `1234` → Kanban board appears
- [ ] New order card appears in "New Orders" column within 2 seconds
- [ ] "Start Making →" moves card to "Making Now"
- [ ] "Mark as Ready ✓" moves card to "Done Today"
- [ ] Open DevTools → Application → Manifest → icons and theme colour load correctly
- [ ] DevTools → Application → Service Workers → sw.js registered and active
- [ ] DevTools → Network → Offline → reload → menu still loads from cache

## Step 5: Deploy

```bash
firebase deploy --only hosting
```

Expected output:
```
✔  Deploy complete!
Hosting URL: https://engadini.web.app
```

## Step 6: Test on Mobile

Open `https://engadini.web.app` on Android:
- Confirm full menu loads
- Place a test order → WhatsApp opens
- Look for "Add to Home Screen" banner (appears after second visit)

## Kitchen Screen URL

Share this URL with kitchen staff:
`https://engadini.web.app/kitchen.html`

PIN: `1234` (change in `js/kitchen.js` line 6 before deploying to production)
