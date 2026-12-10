
const CACHE_NAME = 'expenses-tracker-v6';

const REQUIRED_ASSETS = [
  './',
  './index.html'
];

const OPTIONAL_ASSETS = [
  './icon.jpg',
  './icon.png'
];

// Installation du Service Worker
self.addEventListener('install', event => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      await cache.addAll(REQUIRED_ASSETS);

      // Les icônes sont facultatives
      for (const asset of OPTIONAL_ASSETS) {
        try {
          await cache.add(asset);
        } catch (error) {
          console.log('Icône non trouvée :', asset);
        }
      }

      await self.skipWaiting();
    })()
  );
});

// Activation et suppression des anciens caches
self.addEventListener('activate', event => {
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();

      await Promise.all(
        cacheNames
          .filter(name =>
            name.startsWith('expenses-tracker-') &&
            name !== CACHE_NAME
          )
          .map(name => caches.delete(name))
      );

      await self.clients.claim();
    })()
  );
});

// Gestion des requêtes
self.addEventListener('fetch', event => {
  const request = event.request;

  if (request.method !== 'GET') return;

  event.respondWith(
    (async () => {
      try {
        const cachedResponse = await caches.match(request);

        if (cachedResponse) {
          return cachedResponse;
        }

        const networkResponse = await fetch(request);

        if (networkResponse && networkResponse.ok) {
          const cache = await caches.open(CACHE_NAME);
          cache.put(request, networkResponse.clone());
        }

        return networkResponse;

      } catch (error) {
        // En cas de panne réseau, afficher la page principale
        if (request.mode === 'navigate') {
          const cache = await caches.open(CACHE_NAME);
          const fallback = await cache.match('./index.html');

          if (fallback) return fallback;
        }

        return new Response('Vous êtes hors ligne.', {
          status: 503,
          headers: {
            'Content-Type': 'text/plain; charset=utf-8'
          }
        });
      }
    })()
  );
});
