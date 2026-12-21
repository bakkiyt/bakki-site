const CACHE = 'bakki-v24';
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
  './nova.html',
  './404.html',
  './admin.html',
  './assets/css/style.css',
  './assets/js/data.js',
  './assets/js/content.js',
  './assets/js/api.js',
  './assets/js/app.js',
  './assets/js/pages.js',
  './assets/js/admin.js',
  './assets/js/ui.js',
  './assets/js/store.js',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/img/hero-bg.jpg',
  './manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => Promise.all(FILES.map(url => c.add(url).catch(() => {}))))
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

  const url = new URL(e.request.url);
  const isAsset = /\.(css|js|png|jpg|svg|woff2?)$/.test(url.pathname);

  if(isAsset){
    e.respondWith(
      caches.match(e.request).then(r => r || fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(()=>{});
        return res;
      }))
    );
  } else {
    e.respondWith(
      fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(()=>{});
        return res;
      }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
    );
  }
});