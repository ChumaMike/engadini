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
