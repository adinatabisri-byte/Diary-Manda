const CACHE = 'lembar-hari-v3';
const FONT = 'https://fonts.googleapis.com/css2?family=Caveat:wght@700&family=Kalam:wght@300;400&family=Nunito:wght@400;700&display=swap';
const FILE = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  await c.addAll(FILE);
  try {
    const res = await fetch(FONT);
    const css = await res.clone().text();
    await c.put(FONT, res);
    await c.addAll([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]));
  } catch {}
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, {ignoreSearch: false, ignoreVary: true}).then(r => r || fetch(e.request)));
});
