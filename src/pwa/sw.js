const scope = self.registration.scope;
const cachePrefix = 'algoritma-ve-akis:' + scope + ':';
const cacheKey = cachePrefix + '__BUILD_VERSION__';
const appEntry = new URL('index.html', scope).href;
const files = [
  'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
].map(file => new URL(file, scope).href);
const offlineAssets = new Set(files.slice(1));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheKey).then(cache => cache.addAll(files)));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(cachePrefix) && key !== cacheKey) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

async function navigation(request) {
  try {
    const response = await fetch(request);
    if (response.ok) return response;
  } catch {}
  const cache = await caches.open(cacheKey);
  return (await cache.match(appEntry)) ?? fetch(request);
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  url.search = '';
  url.hash = '';
  if (request.mode === 'navigate' && (url.href === scope || url.href === appEntry)) {
    event.respondWith(navigation(request));
  } else if (offlineAssets.has(url.href)) {
    event.respondWith(caches.open(cacheKey).then(async cache => (await cache.match(url.href)) ?? fetch(request)));
  }
});
