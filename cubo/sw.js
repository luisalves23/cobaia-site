// Service worker do app do cubo: funciona offline depois da primeira visita.
// Ao mudar qualquer arquivo do app, suba a versão abaixo.
const V = 'cubo-v1';
const THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const CORE = ['./', 'cube.js', 'solve.js', 'solver-worker.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(CORE);
    try { await c.add(new Request(THREE_URL, { mode: 'cors' })); } catch (err) {}
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('cubo-') && k !== V) await caches.delete(k);
    await self.clients.claim();
  })());
});

const fromCache = async (req) => (await caches.open(V)).match(req, { ignoreSearch: true });
const save = async (req, res) => { if (res && (res.ok || res.type === 'opaque')) (await caches.open(V)).put(req, res.clone()); return res; };

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const mine = url.origin === location.origin && url.pathname.startsWith(new URL('./', location).pathname);
  const lib = url.href === THREE_URL || url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!mine && !lib) return;
  if (req.mode === 'navigate') {
    // página: rede primeiro (pega atualização), cache se estiver offline
    e.respondWith(fetch(req).then((res) => save(new Request('./'), res)).catch(async () => (await fromCache(new Request('./'))) || Response.error()));
    return;
  }
  // resto: cache primeiro, atualiza em segundo plano
  e.respondWith((async () => {
    const hit = await fromCache(req);
    const net = fetch(req).then((res) => save(req, res)).catch(() => null);
    if (hit) { e.waitUntil(net); return hit; }
    return (await net) || Response.error();
  })());
});
