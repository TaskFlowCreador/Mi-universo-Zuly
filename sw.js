/* Modo sin internet: guarda una copia de la página y de las cartitas, letras y datos que ya abriste.
   - Con internet: SIEMPRE pide la versión más nueva (así tus actualizaciones se ven al instante).
   - Sin internet: usa la última copia guardada.
   - La música (mp3) nunca se guarda aquí: el audio va directo a la red. */
const CACHE = 'zuly-v1';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;                       // fuentes y otros sitios: tal cual
  if (req.headers.has('range') || /\.(mp3|m4a|ogg|wav|aac)$/i.test(url.pathname)) return;   // audio: directo
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req).then((hit) => hit || (req.mode === 'navigate' ? caches.match('index.html') : undefined)))
  );
});
