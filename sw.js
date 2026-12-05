// Offline cache: app files (network-first) + CDN / Poly Haven assets (cache-first).
const CACHE = 'bahay3d-v4';
const CORE = ['./', './index.html', './app.js', './assets.js', './furniture.js', './i18n.js', './styles.js', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  const put = r => { if (r.ok || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(ca => ca.put(e.request, c)); } return r; };
  if (u.origin === location.origin) e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(put).catch(() => caches.match(e.request)));
  else if (/unpkg\.com|polyhaven\.(org|com)|fonts\.(googleapis|gstatic)\.com/.test(u.host)) e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(put)));
});
