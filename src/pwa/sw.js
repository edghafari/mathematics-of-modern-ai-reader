/* Offline-Capable Service Worker for The Mathematics of Modern AI */
const CACHE_NAME = 'math-ai-reader-v2027-02';
const CORE_ASSETS = [
  './',
  './index.html',
  './visualizers.html',
  './auditor.html',
  './exam.html',
  './flashcards.html',
  './map.html',
  './pdf-builder.html',
  './assets/reader.css',
  './assets/reader.js',
  './assets/tools.js',
  './assets/visualizers.js',
  './assets/search-index.js',
  './assets/exam-bank.js',
  './assets/flashcards-data.js',
  './assets/icon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin)) return;
  if (req.url.endsWith('.pdf') || req.url.endsWith('.zip')) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || caches.match('./index.html')))
  );
});
