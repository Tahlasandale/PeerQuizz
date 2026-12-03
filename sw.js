/* PeerQuizz — service worker (app shell + runtime cache) */
const VERSION = 'v4';
const APP_CACHE = `peerquizz-app-${VERSION}`;
const RUNTIME_CACHE = `peerquizz-runtime-${VERSION}`;

const SCOPE = self.registration.scope;
const START_URL = new URL('./', SCOPE).href;
const INDEX_URL = new URL('./index.html', SCOPE).href;

const APP_SHELL = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './vendor/peerjs.min.js',
  './vendor/qrcode.min.js',
  './vendor/jsQR.min.js',
  './vendor/pako.min.js',
  './vendor/fonts/inter.css',
  './vendor/fonts/inter-latin.woff2',
  './vendor/fonts/inter-latin-ext.woff2'
].map(path => new URL(path, SCOPE).href);

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP_CACHE);
    await Promise.all(
      APP_SHELL.map(url => cache.add(url).catch(err => {
        console.warn('[PeerQuizz SW] Asset non mis en cache:', url, err);
      }))
    );
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key.startsWith('peerquizz-') && key !== APP_CACHE && key !== RUNTIME_CACHE)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Le navigateur gère lui-même les mises à jour du service worker.
  if (url.pathname.endsWith('/sw.js')) return;

  // Ne jamais mettre en cache les appels aux raccourcisseurs d'URL.
  if (url.hostname === 'is.gd' || url.hostname === 'da.gd') return;

  if (request.mode === 'navigate') {
    event.respondWith(handleNavigation(request));
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith(handleSameOriginAsset(request));
    return;
  }

  event.respondWith(handleRemoteAsset(request));
});

async function handleNavigation(request) {
  try {
    const response = await fetch(request);
    if (response && response.ok) {
      const cache = await caches.open(APP_CACHE);
      await cache.put(INDEX_URL, response.clone());
    }
    return response;
  } catch (_) {
    return (await caches.match(INDEX_URL)) ||
      (await caches.match(START_URL)) ||
      new Response('PeerQuizz est hors ligne et aucun cache n’est disponible.', {
        status: 503,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
  }
}

async function handleSameOriginAsset(request) {
  const cache = await caches.open(APP_CACHE);
  const cached = await cache.match(request);

  const network = fetch(request).then((response) => {
    if (response && response.ok) cache.put(request, response.clone());
    return response;
  }).catch(() => null);

  return cached || (await network) || new Response('', { status: 504 });
}

async function handleRemoteAsset(request) {
  const cache = await caches.open(RUNTIME_CACHE);
  const cached = await cache.match(request);

  const revalidate = fetch(request).then((response) => {
    if (response && (response.ok || response.type === 'opaque')) {
      cache.put(request, response.clone());
    }
    return response;
  }).catch(() => null);

  if (cached) return cached;

  return (await revalidate) || new Response('', { status: 504 });
}
