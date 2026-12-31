const CACHE = 'lembar-hari-v4';
const FONT = 'https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Kalam:wght@300;400&family=Nunito:wght@400;700&display=swap';
const FILE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILE.map(f => new Request(f, {cache: 'reload'})));
  try {
    const res = await fetch(FONT);
    const css = await res.clone().text();
    await c.put(FONT, res);
    await c.addAll([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]));
  } catch {}
  self.skipWaiting();
})()));

// hapus semua simpanan versi lama
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim())
));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const simpanan = () => c.match(e.request, {ignoreVary: true});
    // font: ambil dari simpanan dulu
    if (new URL(e.request.url).origin !== location.origin) return (await simpanan()) || fetch(e.request);
    // file aplikasi: ambil yang terbaru, kalau offline pakai simpanan
    try {
      const res = await fetch(e.request, {cache: 'no-cache'});
      if (res.ok) c.put(e.request, res.clone());
      return res;
    } catch {
      return (await simpanan()) || Response.error();
    }
  })());
});
