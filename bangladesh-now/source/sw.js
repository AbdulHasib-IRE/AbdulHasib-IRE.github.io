/* Bangladesh Now: keeps the page itself so it opens without a connection.
   Online, the network always wins, so a published update is never held back. */
const CACHE = 'bangladesh-now-shell-v1';
const SHELL = ['./', 'version.json', 'upazilas.json', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), base = new URL('./', self.location).pathname;
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(base)) return;
  const rest = u.pathname.slice(base.length);
  if (rest.includes('/')) return;                                   // only the page's own top-level files
  const key = rest === '' || rest === 'index.html' ? './' : rest;   // the same file whatever ?v= or ?t= says
  e.respondWith(
    fetch(u.href, { cache: 'no-store' })
      .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(key, copy)); } return r; })
      .catch(() => caches.open(CACHE).then(c => c.match(key)).then(r => r || Response.error()))
  );
});
