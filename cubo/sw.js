// Service worker do app do cubo: funciona offline depois da primeira visita.
// Ao mudar qualquer arquivo do app, suba a versão abaixo.
const V = 'cubo-v2';
const CORE = [
  './', 'css/app.css',
  'vendor/three.min.js', 'js/modelo.js', 'js/professor.js', 'js/cubo3d.js', 'js/camera.js', 'js/licoes.js', 'js/app.js',
  'cube.js', 'solve.js', 'solver-worker.js', 'manifest.webmanifest',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png', 'icons/favicon.png',
  '../assets/fonts/archivo-var.woff', '../assets/fonts/jetbrains-mono-latin-400-normal.woff2', '../assets/fonts/jetbrains-mono-latin-700-normal.woff2',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(V);
    await c.addAll(CORE);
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
const save = async (req, res) => { if (res && res.ok) (await caches.open(V)).put(req, res.clone()); return res; };

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const base = new URL('./', location).pathname;
  const mine = url.pathname.startsWith(base) || url.pathname.startsWith('/assets/fonts/');
  if (!mine) return;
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
