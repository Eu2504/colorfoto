const CACHE = 'colorfoto-v10';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './icon.svg',
  './core/storage.js',
  './core/settings.js',
  './core/audio.js',
  './core/ui.js',
  './core/registry.js',
  './core/pointer.js',
  './core/adult.js',
  './activities/coloring.js',
  './activities/freeTrace.js',
  './activities/alphabet.js',
  './activities/wordOrder.js',
  './activities/bubbles.js',
  './activities/vocabulary.js',
  './core/adultExtras.js',
  './core/teaMode.js',
  './app.js'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => Promise.all(ASSETS.map(u => c.add(u).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(r => {
      if(r) return r;
      return fetch(e.request).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
        return res;
      }).catch(() => caches.match('./index.html'));
    })
  );
});