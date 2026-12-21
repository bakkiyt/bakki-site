const CACHE = 'bakki-v7';
const FILES = [
  './',
  './index.html',
  './videos.html',
  './shorts.html',
  './top.html',
  './about.html',
  './news.html',
  './schedule.html',
  './support.html',
  './collab.html',
  './community.html',
  './404.html',
  './admin.html',
  './assets/css/style.css',
  './assets/js/data.js',
  './assets/js/content.js',
  './assets/js/api.js',
  './assets/js/app.js',
  './assets/js/pages.js',
  './assets/js/admin.js',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './manifest.json',
  './feed.xml'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => {
      return Promise.all(
        FILES.map(url => c.add(url).catch(() => console.warn('SW: не удалось закэшировать', url)))
      );
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});