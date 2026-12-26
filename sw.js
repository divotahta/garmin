/* Menyimpan halaman Cekrek di HP. Versi terbaru diambil bila ada internet,
   salinan tersimpan dipakai bila tidak ada atau terlalu lambat. */
const CACHE = 'cekrek-v1';
const PAGE = 'index.html';

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.add(new Request(PAGE, {cache: 'reload'}))));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', e => {
  if (e.request.mode !== 'navigate') return;
  const fresh = fetch(PAGE, {cache: 'no-cache'}).then(async r => {
    if (!r.ok) throw new Error('status ' + r.status);
    await (await caches.open(CACHE)).put(PAGE, r.clone());
    return r;
  });
  const slow = new Promise((_, no) => setTimeout(() => no(new Error('timeout')), 3000));
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(Promise.race([fresh, slow]).catch(async () => (await caches.match(PAGE)) || fresh));
});
