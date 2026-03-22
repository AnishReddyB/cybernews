/* Service Worker for CyberNews PWA
   Enables offline support and asset caching */

const CACHE_NAME = 'cybernews-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/threat-feed.html',
  '/cve.html',
  '/reports.html',
  '/about.html',
  '/contact.html',
  '/assets/css/styles.css',
  '/assets/js/main.js',
  '/assets/js/bg.js',
  '/assets/js/news.js',
  '/assets/js/chatbot.js',
  '/assets/js/cve.js',
  '/assets/js/reports.js',
  '/assets/data/sample_news.json',
  'https://fonts.googleapis.com/css2?family=Orbitron:wght@400;700;900&family=Share+Tech+Mono&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css'
];

// Install event - cache assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE).catch(err => {
        console.log('Partial cache success - some assets unavailable');
      });
    }).then(() => self.skipWaiting())
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const {request} = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Strategy: Cache first for assets, Network first for API/dynamic content
  if (request.url.includes('/assets/') || request.url.endsWith('.html')) {
    // Cache-first strategy
    event.respondWith(
      caches.match(request).then((response) => {
        return response || fetch(request).then((res) => {
          if (!res || res.status !== 200 || res.type === 'error') {
            return res;
          }
          const responseClone = res.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
          return res;
        }).catch(() => {
          // Return offline fallback if available
          return caches.match(request) || new Response('Offline - Content unavailable');
        });
      })
    );
  } else {
    // Network-first strategy for API calls
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (!response || response.status !== 200) {
            return response;
          }
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(request, responseClone);
          });
          return response;
        })
        .catch(() => {
          return caches.match(request) || new Response('Network error - please try again');
        })
    );
  }
});

// Background sync for form submissions
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-messages') {
    event.waitUntil(
      // Implement sync logic for messages/forms
      Promise.resolve()
    );
  }
});
