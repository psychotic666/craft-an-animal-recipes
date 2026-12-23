const root = self.registration.scope;
const store = 'craft-an-animal-pages-1';
self.addEventListener('install', event => {
  event.waitUntil(caches.open(store).then(cache => cache.add(root)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.mode !== 'navigate' || !request.url.startsWith(root)) return;
  event.respondWith((async () => {
    const cache = await caches.open(store);
    try {
      const response = await fetch(request, {signal: AbortSignal.timeout(6000)});
      if (response.ok && !response.redirected) {
        await cache.put(root, response.clone()).catch(() => {});
        return response;
      }
      return (await cache.match(root)) || response;
    } catch {
      return (await cache.match(root)) || Response.error();
    }
  })());
});
