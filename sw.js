// Service Worker — Cuaderno DAM2 (PWA instalable + lectura offline Network-First)
const CACHE_NAME = 'dam2-offline-v1';

const CORE_ASSETS = [
  './',
  './index.html',
  './asignatura.html',
  './about.html',
  './asignaturas-data.js',
  './actividades.json',
  './dam2-cmdk.js',
  './dam2-pwa.js',
  './radio-dock.js',
  './firebase-config.js',
  './favicon.svg',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './temas/dam2-neobrutal.css',
  './temas/dam2-neobrutal.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.all(
        CORE_ASSETS.map((url) =>
          cache.add(new Request(url, { cache: 'reload' })).catch(() => {})
        )
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((k) => k.startsWith('dam2-offline-') && k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      ))
      .then(() => self.clients.claim())
  );
});

function offlineFallbackResponse() {
  const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sin conexión — Cuaderno DAM2</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 1.5rem; background: #14171c; color: #e6edf3; font-family: system-ui, sans-serif; }
    .box { max-width: 460px; background: #1c2128; border: 2px solid #58a6ff; padding: 1.5rem; }
    h1 { margin: 0 0 0.6rem; font-size: 1.35rem; }
    p { margin: 0 0 1rem; color: #9198a1; line-height: 1.5; }
    a { display: inline-block; background: #58a6ff; color: #0d1117; text-decoration: none; font-weight: 700; padding: 0.55rem 0.9rem; font-family: monospace; }
  </style>
</head>
<body>
  <div class="box">
    <h1>MODO SIN CONEXIÓN · CUADERNO DAM2</h1>
    <p>Esta página concreta aún no estaba guardada en tu caché offline. Vuelve al inicio para abrir los temas guardados o conéctate a internet para descargar todo el temario.</p>
    <a href="./index.html">← VOLVER AL INICIO</a>
  </div>
</body>
</html>`;
  return new Response(html, {
    status: 503,
    headers: { 'Content-Type': 'text/html; charset=utf-8' }
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try { url = new URL(req.url); } catch { return; }

  // Solo gestionamos mismo origen y nunca interceptamos endpoints dinámicos /api/*
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  event.respondWith(
    fetch(req)
      .then((networkRes) => {
        if (networkRes && networkRes.ok && (networkRes.type === 'basic' || networkRes.type === 'default')) {
          const clone = networkRes.clone();
          caches.open(CACHE_NAME).then((cache) => {
            // Para páginas HTML con query (?view=m1, ?id=ad), guardamos por ruta limpia
            // para que cualquier ?view=... funcione offline sin duplicar entradas
            const isHtml = url.pathname === '/' || /\.html$/i.test(url.pathname);
            const cacheKey = isHtml ? new Request(url.origin + url.pathname) : req;
            cache.put(cacheKey, clone).catch(() => {});
          }).catch(() => {});
        }
        return networkRes;
      })
      .catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const exact = await cache.match(req);
        if (exact) return exact;
        const clean = await cache.match(req, { ignoreSearch: true });
        if (clean) return clean;
        if (req.mode === 'navigate') {
          const home = await cache.match('./index.html');
          return home || offlineFallbackResponse();
        }
        return new Response('Offline', { status: 503, statusText: 'Offline' });
      })
  );
});
