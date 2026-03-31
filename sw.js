const CACHE_NAME = 'npc-v1';
// Lista de arquivos para funcionar offline
const ASSETS = [
  './',
  './index.html',
  './login.html',
  './style.css',
  './script.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js',
  'https://i.postimg.cc/Wz5R0cdL/LOGONPC.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', e => {
  e.respondWith(
    caches.match(e.request).then(res => res || fetch(e.request))
  );
});