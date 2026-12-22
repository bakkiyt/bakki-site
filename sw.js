const CACHE = 'bakki-v55';
const FILES = [
  './',
  './index.html',
  './channel.html',
  './media.html',
  './videos.html',
  './shorts.html',
  './top.html',
  './about.html',
  './news.html',
  './schedule.html',
  './support.html',
  './collab.html',
  './community.html',
  './suggest.html',
  './tags.html',
  './profile.html',
  './settings.html',
  './about-site.html',
  './contacts.html',
  './rules.html',
  './thanks.html',
  './wheel.html',
  './guess.html',
  './streams.html',
  './blog.html',
  './quiz.html',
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
  './assets/js/i18n.js',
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
/* ===== YOUTUBE API CACHE ===== */
const API_CACHE = 'bakki-api-v1';
const API_TTL = 2 * 60 * 60 * 1000;

async function handleApiRequest(request) {
  const cache = await caches.open(API_CACHE);
  const cached = await cache.match(request);
  const now = Date.now();
  if (cached) {
    const dateHeader = cached.headers.get('sw-cache-date');
    if (dateHeader && now - Number(dateHeader) < API_TTL) return cached;
  }
  try {
    const fresh = await fetch(request);
    if (fresh.ok) {
      const cloned = fresh.clone();
      const headers = new Headers(cloned.headers);
      headers.set('sw-cache-date', String(now));
      const body = await cloned.blob();
      const newResp = new Response(body, { status: cloned.status, statusText: cloned.statusText, headers });
      cache.put(request, newResp);
    }
    return fresh;
  } catch (e) {
    if (cached) return cached;
    return new Response(JSON.stringify({ error: 'offline' }), {
      status: 503, headers: { 'Content-Type': 'application/json' }
    });
  }
}
/* ===== YOUTUBE API CACHE ===== */
const API_CACHE = 'bakki-api-v1';
const API_TTL = 2 * 60 * 60 * 1000;

async function handleApiRequest(request) {
  const cache = await caches.open(API_CACHE);
  const cached = await cache.match(request);
  const now = Date.now();
  if (cached) {
    const dateHeader = cached.headers.get('sw-cache-date');
    if (dateHeader && now - Number(dateHeader) < API_TTL) return cached;
  }
  try {
    const fresh = await fetch(request);
    if (fresh.ok) {
      const cloned = fresh.clone();
      const headers = new Headers(cloned.headers);
      headers.set('sw-cache-date', String(now));
      const body = await cloned.blob();
      const newResp = new Response(body, { status: cloned.status, statusText: cloned.statusText, headers });
      cache.put(request, newResp);
    }
    return fresh;
  } catch (e) {
    if (cached) return cached;
    return new Response(JSON.stringify({ error: 'offline' }), {
      status: 503, headers: { 'Content-Type': 'application/json' }
    });
  }
}
/* ===== NOVA NEWS CACHE ===== */
const NEWS_CACHE = 'bakki-news-v1';
const NEWS_TTL = 60 * 60 * 1000; // 1 час

async function handleNewsRequest(request) {
  const cache = await caches.open(NEWS_CACHE);
  const cached = await cache.match(request);
  const now = Date.now();
  if (cached) {
    const dateHeader = cached.headers.get('sw-cache-date');
    if (dateHeader && now - Number(dateHeader) < NEWS_TTL) return cached;
  }
  try {
    const fresh = await fetch(request);
    if (fresh.ok) {
      const cloned = fresh.clone();
      const headers = new Headers(cloned.headers);
      headers.set('sw-cache-date', String(now));
      const body = await cloned.blob();
      cache.put(request, new Response(body, { status: cloned.status, statusText: cloned.statusText, headers }));
    }
    return fresh;
  } catch (e) {
    if (cached) return cached;
    return new Response(JSON.stringify([]), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
}