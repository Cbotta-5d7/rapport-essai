/* Rapport d'essai BM : rend l'appli installable et l'ouvre même sans réseau.
   Page : toujours la dernière version en ligne, la copie gardée ne sert que hors réseau.
   Rien d'autre n'est intercepté (GitHub, photos : directement en ligne). */
const CACHE = 'rapport-essai-v3';
const FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'essais-bm-192.png', 'essais-bm-512.png'];
self.addEventListener('install', ev => { ev.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).catch(() => {})); self.skipWaiting(); });
self.addEventListener('activate', ev => { ev.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', ev => {
  const r = ev.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;
  if (r.mode === 'navigate') {
    ev.respondWith(fetch(r, { cache: 'no-store' }).then(rep => { const c = rep.clone(); caches.open(CACHE).then(k => k.put('index.html', c)); return rep; }).catch(() => caches.match('index.html')));
    return;
  }
  ev.respondWith(caches.match(r).then(m => m || fetch(r)));
});