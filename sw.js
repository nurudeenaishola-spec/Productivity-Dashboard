const CACHE_NAME = 'apex-space-v1';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.json',
  './assets/icon.svg',
  './js/auth.js',
  './js/app.js',
  './js/tasks.js',
  './js/habits.js',
  './js/streak.js',
  './js/theme.js',
  './js/motivation.js',
  './js/settings.js',
  './js/weather.js',
  './js/calendar.js',
  './js/cgpa.js',
  './js/quicknotes.js',
  './js/schedule.js',
  './js/health.js',
  './js/clock.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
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
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
