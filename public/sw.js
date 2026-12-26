/* The two lines below are written by tools/stamp.mjs. Do not edit them by hand. */
const VERSION = 'bfe4b237e0';
const FILES = ["/","/app.css","/app.js","/content.js","/fonts/bowlby-one-latin-400-normal.woff2","/fonts/figtree-latin-wght-normal.woff2","/fonts/peso.woff2","/gabay.html","/icons/apple-180.png","/icons/icon-192.png","/icons/icon-512.png","/icons/maskable-512.png","/manifest.webmanifest","/privacy.html"];

const CACHE = 'modus-' + VERSION;

self.addEventListener('install', e =>
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

self.addEventListener('activate', e =>
  e.waitUntil(caches.keys().then(ks =>
    Promise.all(ks.filter(k => k.startsWith('modus-') && k !== CACHE).map(k => caches.delete(k))))));

// Everything is served from one versioned cache, so HTML, code and stories always match.
// ignoreSearch: links opened from Messenger arrive with ?fbclid=... added.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(e.request, { ignoreSearch: true }))
    .then(hit => hit || fetch(e.request)));
});
