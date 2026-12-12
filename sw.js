// オフライン対応の Service Worker
// ・アプリ本体（index.html）はネット優先、つながらなければ保存した版を使う
// ・バージョン付きのファイル、同梱ライブラリ、アイコンは保存した版を優先する
importScripts('js/app-files.js');

const CACHE_PREFIX = 'kakeibo-app-';
const CACHE_NAME = CACHE_PREFIX + self.APP_VERSION;

const PRECACHE = ['./', 'index.html']
  .concat(self.APP_VERSIONED_FILES.map(p => `${p}?v=${self.APP_VERSION}`))
  .concat(self.APP_FIXED_FILES);

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys
        .filter(k => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME)
        .map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // 画面そのもの：ネット優先。オフラインなら保存した index.html（?share= や ?add_expense= 付きでも）
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then(c => c.put('index.html', copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => caches.match('index.html', { cacheName: CACHE_NAME })
          .then(r => r || caches.match('index.html')))
    );
    return;
  }

  // それ以外：保存した版を優先し、なければネットから取って保存する
  event.respondWith(
    caches.match(req, { cacheName: CACHE_NAME }).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res.ok && (url.search.includes('v=') || /\/(vendor|icons)\//.test(url.pathname))) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      });
    })
  );
});
