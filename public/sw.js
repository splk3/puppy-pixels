const CACHE_PREFIX = 'puppy-pixels-' + encodeURIComponent(self.registration.scope) + '-';
const CACHE_NAME = CACHE_PREFIX + (/* BUILD_VERSION */ 'dev');

const BUILD_ASSETS = /* BUILD_ASSETS */ [];

const APP_SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  ...BUILD_ASSETS,
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) =>
              key !== CACHE_NAME &&
              key.startsWith(CACHE_PREFIX) &&
              /^[a-f0-9]{64}$/.test(key.slice(CACHE_PREFIX.length)),
            )
            .map((key) => caches.delete(key)),
        )
        .then(() => self.clients.claim()),
      ),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') {
    return;
  }

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) {
    return;
  }

  // Network-first for HTML navigations so online users always get fresh builds,
  // with offline fallback to cached app shell.
  if (request.mode === 'navigate') {
    const networkFetch = fetch(request).then((response) => ({
      response,
      copy: response.ok ? response.clone() : null,
    }));
    event.waitUntil(
      networkFetch
        .then(async ({ copy }) => {
          if (copy) {
            const cache = await caches.open(CACHE_NAME);
            await cache.put('./index.html', copy);
          }
        })
        .catch(() => {}),
    );
    event.respondWith(
      networkFetch.then(({ response }) => response).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        return (await cache.match('./index.html')) || (await cache.match('./'));
      }),
    );
    return;
  }

  // Stale-while-revalidate for same-origin static assets (JS, CSS, icons, manifest)
  const cachePromise = caches.open(CACHE_NAME);
  const networkFetch = cachePromise.then(() => fetch(request)).then((response) => ({
    response,
    copy: response.ok && response.type === 'basic' ? response.clone() : null,
  }));
  const networkResult = networkFetch.then(({ response }) => response).catch(() => undefined);
  event.waitUntil(
    Promise.all([cachePromise, networkFetch])
      .then(async ([cache, { copy }]) => {
        if (copy) {
          await cache.put(request, copy);
        }
      })
      .catch(() => {}),
  );
  event.respondWith(
    cachePromise.then(async (cache) => {
      const cached = await cache.match(request);
      return cached || networkResult;
    }),
  );
});
