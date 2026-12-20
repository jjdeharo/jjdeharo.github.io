// SPDX-License-Identifier: AGPL-3.0-or-later
// La escuela instalada como aplicación, también sin conexión (ADR 22). Va siempre antes a la red: la copia guardada solo se
// usa si no responde. Su ámbito es /index.html y no toda la dirección, que comparten las otras webs de jjdeharo.github.io.
const CACHE = 'escuela-v1';
const PAGINA = '/index.html';
const MAX = 800; // archivos guardados; se quitan primero los más antiguos
const SUYO = /^\/(index\.html$|recursos\/|capturas\/)/;
const clave = (u) => { const x = new URL(u, location.origin); return x.origin + x.pathname; }; // sin «?v=» ni «?lang=»

self.addEventListener('install', (e) => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  const traer = async (u) => { const r = await fetch(u); if (!r.ok) throw new Error(u); await c.put(clave(u), r.clone()); return r.text(); };
  // La página con sus estilos, su programa y su letra; las imágenes se guardan según se ven
  const html = await traer(PAGINA);
  const piezas = [...html.matchAll(/(?:href|src)="(recursos\/[^"?]+\.(?:css|js|svg|woff2))(?:\?[^"]*)?"/g)].map((m) => '/' + m[1]);
  await Promise.all([...new Set(piezas)].map(traer));
  await self.skipWaiting();
})()));

self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k.startsWith('escuela-') && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));

self.addEventListener('fetch', (e) => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || !SUYO.test(u.pathname) || r.headers.has('range')) return;
  e.respondWith((async () => {
    try {
      const resp = await fetch(r);
      if (resp.type === 'error') throw new TypeError('sin red'); // Firefox, a veces, sin conexión
      if (resp.ok && resp.type === 'basic') {
        const copia = resp.clone();
        e.waitUntil((async () => {
          const c = await caches.open(CACHE);
          await c.put(clave(r.url), copia);
          const ks = await c.keys();
          for (const k of ks.filter((x) => !/\.(html|css|m?js|woff2)$/.test(x.url)).slice(0, Math.max(0, ks.length - MAX))) await c.delete(k);
        })().catch(() => {}));
      }
      return resp;
    } catch (error) {
      const guardada = await (await caches.open(CACHE)).match(clave(r.url));
      if (guardada) return guardada;
      throw error;
    }
  })());
});
