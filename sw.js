/* Lamma service worker — instant repeat visits and offline use.
   - Pages (HTML): network first with a 3 s timeout, then the saved copy (never stuck on an old version).
   - Versioned files (app.js?v=N, app.css?v=N, data.js?v=N): cache first — the URL changes with every
     release, so a cached copy is always correct; old versions are pruned.
   - Images and icons: shown from cache at once, refreshed in the background (stale-while-revalidate).
   - Other origins and non-GET requests (future API, WhatsApp links) are not touched.
   Raise V when this file changes. */
const V = 'v1', STATIC = 'lamma-static-' + V, PAGES = 'lamma-pages-' + V;
const SHELL = ['./', 'manifest.json', 'img/logo.webp', 'img/favicon.png', 'img/icon-192.png'];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(PAGES);
  try {
    const res = await fetch('./', { cache: 'no-cache' });
    if (res.ok) {
      const html = await res.clone().text();
      await c.put('./', res);
      const assets = [...new Set(html.match(/assets\/[\w-]+\.(?:js|css)\?v=\w+/g) || [])];
      const s = await caches.open(STATIC);
      await Promise.all([...assets, ...SHELL.slice(1)].map(u => s.add(u).catch(() => {})));
    }
  } catch (_) {}
  self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== STATIC && k !== PAGES).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

const put = (name, req, res) => caches.open(name).then(c => c.put(req, res)).catch(() => {});

async function page(req) {
  const c = await caches.open(PAGES), key = new URL('./', self.registration.scope).href;
  const net = fetch(req).then(r => { if (r.ok) put(PAGES, key, r.clone()); return r; });
  const timeout = new Promise(r => setTimeout(r, 3000));
  try {
    const r = await Promise.race([net, timeout]);
    if (r) return r;
    return (await c.match(key)) || await net;
  } catch (_) {
    return (await c.match(key)) || new Response('<h1 dir="rtl">لا يوجد اتصال بالإنترنت</h1>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}

async function versioned(req) {
  const c = await caches.open(STATIC), hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok) {
    // drop older versions of the same file
    const base = req.url.split('?')[0];
    (await c.keys()).filter(k => k.url.split('?')[0] === base && k.url !== req.url).forEach(k => c.delete(k));
    c.put(req, res.clone());
  }
  return res;
}

async function swr(req) {
  const c = await caches.open(STATIC), hit = await c.match(req);
  const net = fetch(req).then(r => { if (r.ok) c.put(req, r.clone()); return r; }).catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (req.mode === 'navigate') return e.respondWith(page(req));
  if (url.pathname.includes('/assets/') && url.searchParams.has('v')) return e.respondWith(versioned(req));
  if (/\.(png|webp|jpg|jpeg|svg|ico|json)$/.test(url.pathname)) return e.respondWith(swr(req));
});
