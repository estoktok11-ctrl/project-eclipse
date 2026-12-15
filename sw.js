/**
 * ECLIPSE - Offline-First Service Worker (PWA)
 * Menyimpan seluruh aset inti game (HTML, CSS, Bundle, Phaser lokal, Manifest, Ikon)
 * ke dalam Cache API sehingga game dapat dimainkan 100% OFFLINE tanpa internet.
 */
const CACHE_NAME = 'eclipse-offline-v7';

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './bundle.js',
  './lib/phaser.min.js',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((oldKey) => caches.delete(oldKey))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  // Hanya tangani request satu origin agar tidak mengganggu request eksternal
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkResponse;
        })
        .catch(() => {
          // Jika offline & navigasi halaman, fallback ke index.html dari cache
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html', { ignoreSearch: true });
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        });
    })
  );
});
