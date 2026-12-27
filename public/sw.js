/* The two lines below are written by tools/stamp.mjs. Do not edit them by hand. */
const VERSION = '2aa70659ab';
const FILES = ["/","/alerts.json","/app.css","/fonts/bowlby-one-latin-400-normal.woff2","/fonts/figtree-latin-wght-normal.woff2","/fonts/peso.woff2","/gabay.html","/game.css","/game.js","/icons/apple-180.png","/icons/icon-192.png","/icons/icon-512.png","/icons/maskable-512.png","/img/A.webp","/img/K.webp","/img/bell.webp","/img/box.jpg","/img/cards.jpg","/img/coin.webp","/img/d_asul.webp","/img/d_berde.webp","/img/d_dilaw.webp","/img/d_pula.webp","/img/d_puti.webp","/img/d_rosas.webp","/img/emerald.webp","/img/hero.jpg","/img/hook.jpg","/img/hub.jpg","/img/kid.jpg","/img/mango.webp","/img/p_ayuda.jpg","/img/p_doble.jpg","/img/p_task.jpg","/img/parol.webp","/img/ron.jpg","/img/ruby.webp","/img/shot.jpg","/img/wall.jpg","/manifest.webmanifest","/privacy.html"];

const CACHE = 'modus-' + VERSION;

self.addEventListener('install', e =>
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

// An open app, or one Android kept in memory, would go on showing the old version. Pages from the first
// Modus (the chat quiz, known by /content.js) are reloaded here; the game reloads itself, see game.js.
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => k.startsWith('modus-') && k !== CACHE);
  const quiz = (await Promise.all(old.map(async k => (await caches.open(k)).match('/content.js')))).some(Boolean);
  await Promise.all(old.map(k => caches.delete(k)));
  await self.clients.claim();
  if (quiz) for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));

// Everything is served from one versioned cache, so HTML, code and stories always match.
// ignoreSearch: links opened from Messenger arrive with ?fbclid=... added.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  // Alerts are the one file that must be fresh. Offline, the last copy is used.
  if (url.pathname === '/alerts.json') return e.respondWith(caches.open(CACHE).then(c =>
    fetch(url.pathname, { cache: 'no-cache', signal: AbortSignal.timeout(6000) }).then(r => { if (!r.ok) throw 0; c.put('/alerts.json', r.clone()); return r; })
      .catch(() => c.match('/alerts.json'))));
  e.respondWith(caches.open(CACHE)
    .then(c => c.match(e.request, { ignoreSearch: true }))
    .then(hit => hit || fetch(e.request)));
});
