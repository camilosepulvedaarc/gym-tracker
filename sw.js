// Offline cache so the app opens with no signal at the gym. Bump VERSION after any change.
const VERSION = 'gym-v11';
const FILES = ['./', 'index.html', 'manifest.json', 'icon-512.png',
  'img/today.webp', 'img/push.webp', 'img/pull.webp', 'img/legs.webp', 'img/splash.webp',
  'img/bg-progress.webp', 'img/bg-history.webp', 'img/bg-profile.webp'];

self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  // only clear this app's old caches: every GitHub Pages app on this account shares one origin
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('gym-') && k !== VERSION).map((k) => caches.delete(k)))));
  self.clients.claim();
});
// Network first so updates show up; cached copy when offline, or after 3 s of weak gym signal.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const cached = () => caches.match(e.request, { ignoreSearch: true });
  const net = fetch(e.request, { cache: 'no-cache' }).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
    return r;
  });
  const slow = new Promise((res) => setTimeout(res, 3000));
  e.respondWith(Promise.race([net, slow])
    .then((r) => r || cached().then((c) => c || net))
    .catch(() => cached()));
});
