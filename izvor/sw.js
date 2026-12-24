/* Drži celu aplikaciju na uređaju, pa se otvara i bez interneta. VERZIJA i FAJLOVI upisuje napravi.py. */
const CACHE = 'scriptmachine-VERZIJA', FILES = FAJLOVI;
/* Python je velik, pa se preuzima tek kad zatreba i ostaje sačuvan i posle nove verzije aplikacije. */
const PY = 'sm-python-PYVER';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('scriptmachine-') && n !== CACHE || n.startsWith('sm-python-') && n !== PY).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('message', e => { if (e.data === 'preuzmi') self.skipWaiting() });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (new URL(e.request.url).pathname.includes('/py/')) return e.respondWith(caches.open(PY).then(async c => { const m = await c.match(e.request, { ignoreSearch: true }); if (m) return m; const r = await fetch(e.request); if (r.ok) e.waitUntil(c.put(e.request, r.clone()).catch(() => {})); return r }));
  e.respondWith(caches.open(CACHE).then(async c => (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && await c.match('./')) || fetch(e.request)));
});
