/* Opens from the phone every time, with or without a connection.
   When there is one, a newer version is fetched quietly and shows the next time the app opens. */
const CACHE = 'workouts-1';
const FILES = ['./', 'manifest.webmanifest', 'rethink-sans.woff2', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('workouts-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const key = e.request.mode === 'navigate' ? './' : e.request;
  const fresh = fetch(e.request.mode === 'navigate' ? './' : e.request, { cache: 'no-cache' }).then(async res => {
    if (res.ok && !res.redirected) await (await caches.open(CACHE)).put(key, res.clone());
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.match(key, { ignoreSearch: true }).then(hit => hit || fresh));
});
