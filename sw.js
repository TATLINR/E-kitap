const CACHE_NAME = 'raf-ekitap-v9';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/style.css',
  './js/books-data.js',
  './js/db.js',
  './js/audio.js',
  './js/importer.js',
  './js/app.js',
  './assets/icons/icon.svg',
  './assets/vendor/pdf.min.mjs',
  './assets/vendor/pdf.worker.min.mjs',
  './assets/covers/nutuk.jpg',
  './assets/covers/omer-seyfettin.jpg',
  './assets/covers/beyaz-geceler.jpg',
  './assets/covers/dede-korkut.jpg',
  './assets/covers/donusum.jpg',
  './assets/covers/mesnevi.jpg',
  './assets/covers/gokyuzu.jpg',
  './assets/books/book-nutuk.json',
  './assets/books/book-anadolu-oykuleri.json',
  './assets/books/book-beyaz-geceler.json',
  './assets/books/book-dede-korkut.json',
  './assets/books/book-donusum.json',
  './assets/books/book-mesnevi.json',
  './assets/books/book-gokyuzu-notlari.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  if (url.origin === self.location.origin) {
    const isCodeOrDoc =
      request.mode === 'navigate' ||
      url.pathname.endsWith('.html') ||
      url.pathname.endsWith('.js') ||
      url.pathname.endsWith('.css') ||
      url.pathname.endsWith('/');

    // Network-first for HTML/JS/CSS so online updates arrive immediately; offline falls back to cache
    if (isCodeOrDoc) {
      event.respondWith(
        fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const clone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return response;
          })
          .catch(() => caches.match(request).then((c) => c || caches.match('./index.html')))
      );
      return;
    }

    // Cache-first for covers, vendor PDF.js, and full-text book JSONs
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (response && response.ok) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        }).catch(() => caches.match('./index.html'));
      })
    );
    return;
  }

  // Stale-while-revalidate for Google Fonts so typography works offline too
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.match(request).then((cached) => {
        const networkFetch = fetch(request)
          .then((response) => {
            if (response && response.ok) {
              const clone = response.clone();
              caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
            }
            return response;
          })
          .catch(() => cached);
        return cached || networkFetch;
      })
    );
  }
});
