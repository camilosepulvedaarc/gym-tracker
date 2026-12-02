// Offline cache so the app opens with no signal at the gym. Bump VERSION after any change.
const VERSION = 'gym-v1';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-512.png',
  'img/today.webp', 'img/push.webp', 'img/pull.webp', 'img/legs.webp', 'img/splash.webp'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  // only clear this app's old caches: every GitHub Pages app on this account shares one origin
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('gym-') && k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// Network first so updates show up; cached copy when offline. Also keeps the Google font files.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
