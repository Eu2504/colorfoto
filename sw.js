const CACHE = 'colorfoto-v12';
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
  './core/adultExtras.js',
  './core/teaMode.js',
  './activities/coloring.js',
  './activities/freeTrace.js',
  './activities/alphabet.js',
  './activities/wordOrder.js',
  './activities/bubbles.js',
  './activities/vocabulary.js',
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

function isHtmlRequest(req){
  if(req.mode === 'navigate') return true;
  const accept = req.headers.get('accept') || '';
  return accept.includes('text/html');
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if(req.method !== 'GET') return;

  e.respondWith(
    caches.match(req).then(cached => {
      if(cached) return cached;

      return fetch(req).then(res => {
        // Solo cachear respuestas válidas y del mismo origen
        if(res && res.ok && res.type === 'basic'){
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => {
        // Fallback de navegación → index.html (solo para HTML)
        if(isHtmlRequest(req)){
          return caches.match('./index.html').then(r => r || new Response('', { status: 504 }));
        }
        // Para JS / CSS / imágenes: NO devolver index.html (rompe el parser)
        return new Response('', { status: 504, statusText: 'Offline' });
      });
    })
  );
});