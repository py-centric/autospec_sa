// AutoSpec SA zero-CDN offline service worker.
//
// Strategy:
//   - Navigation requests: network first, cached shell only as an offline fallback.
//     This is what prevents the classic "stale index.html points at a deleted
//     hashed bundle" white screen after a redeploy.
//   - Same-origin static assets: stale-while-revalidate.
//   - The cache name carries a build id injected by vite.config.ts, so every
//     deploy activates a new cache generation and the old one is purged.
//
// The build id and the precache asset list are injected at build time by
// vite.config.ts. Do not hardcode a date or an asset list here.

const BUILD_ID = '__AUTOSPEC_BUILD_ID__';
const SHELL_CACHE = `autospec-shell-${BUILD_ID}`;
const ASSET_CACHE = `autospec-assets-${BUILD_ID}`;

// Emitted hashed bundles, injected by vite.config.ts. Precaching them is what
// makes the very first offline load work: the first page visit is not yet
// controlled by this worker, so those requests never pass through the fetch
// handler and would otherwise never be cached.
const PRECACHE_ASSETS = __AUTOSPEC_PRECACHE__;

const SHELL_ASSETS = [
  './index.html',
  './manifest.webmanifest',
  './icon.svg',
  ...PRECACHE_ASSETS,
];
const OFFLINE_FALLBACK = './index.html';
const NAVIGATION_TIMEOUT_MS = 4000;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      // Individual adds, not addAll: one 404 must not discard the whole shell.
      .then((cache) =>
        Promise.all(SHELL_ASSETS.map((asset) => cache.add(asset).catch(() => undefined))),
      )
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
            .filter((key) => key !== SHELL_CACHE && key !== ASSET_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

function fetchWithTimeout(request, timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('navigation timeout')), timeoutMs);
    fetch(request).then(
      (response) => {
        clearTimeout(timer);
        resolve(response);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function handleNavigation(request) {
  const cache = await caches.open(SHELL_CACHE);
  const cached = await cache.match(OFFLINE_FALLBACK);

  try {
    const response = await fetchWithTimeout(request, NAVIGATION_TIMEOUT_MS);
    if (response && response.status === 200 && response.type === 'basic') {
      await cache.put(OFFLINE_FALLBACK, response.clone());
      return response;
    }
    // A captive portal, a proxy error page, or an opaque network failure still
    // resolves rather than rejects in some engines. Fall back to the shell.
    if (cached) return cached;
    return response;
  } catch {
    if (cached) return cached;
    return new Response('Offline', { status: 503, statusText: 'Offline' });
  }
}

async function handleAsset(request) {
  const cache = await caches.open(ASSET_CACHE);
  const cached = await cache.match(request);

  const network = fetch(request)
    .then((response) => {
      if (response && response.status === 200 && response.type === 'basic') {
        cache.put(request, response.clone()).catch(() => undefined);
      }
      return response;
    })
    .catch(() => undefined);

  if (cached) return cached;
  const fresh = await network;
  return fresh || new Response('Offline', { status: 503, statusText: 'Offline' });
}

self.addEventListener('fetch', (event) => {
  const { request } = event;

  if (request.method !== 'GET') return;
  if (!request.url.startsWith(self.location.origin)) return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }

  event.respondWith(handleAsset(request));
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
