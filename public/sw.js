/* Offline support. Grades never pass through here: the app has no server and
   this only caches the app's own files and its fonts. */
const CACHE = 'cgpa-analyzer-v1';
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(['./'])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const remember = async (request, response) => {
  if (response.ok || response.type === 'opaque') {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const own = url.origin === self.location.origin;
  if (!own && !FONT_HOSTS.includes(url.hostname)) return;

  // pages: newest when online, so an update reaches students straight away
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => remember('./', res))
        .catch(() => caches.match('./')),
    );
    return;
  }
  // built files have a hash in their name, so a cached copy is always right
  event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((res) => remember(request, res))));
});
