// SPDX-License-Identifier: AGPL-3.0-or-later
// Saca la captura de las aplicaciones que no la tienen (datos/sin-captura.json, que escribe construir.mjs).
// Uso: node herramientas/capturar.mjs [id…]   (con identificadores, rehace esas)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT || 'playwright');
const RAIZ = new URL('..', import.meta.url);
const ids = process.argv.slice(2);
let lista = JSON.parse(fs.readFileSync(new URL('datos/sin-captura.json', RAIZ)));
if (ids.length) {
  const vce = new Map(JSON.parse(fs.readFileSync(new URL('datos/vce.json', RAIZ))).map((x) => [x.fecha, x.url]));
  lista = JSON.parse(fs.readFileSync(new URL('datos/catalogo.json', RAIZ))).filter((a) => ids.includes(a.id)).map((a) => ({ id: a.id, url: a.url || vce.get(a.vce) }));
}
const b = await chromium.launch();
for (const { id, url } of lista) {
  // Las páginas sencillas, más de cerca, para que no salga casi todo en blanco
  const ancho = /bilateria\.org|utilidades\/|\/app\/|\/labia\/|\/bayes-|voronoi/.test(url) ? 880 : 1280;
  const c = await b.newContext({ viewport: { width: ancho, height: ancho * 0.625 }, locale: 'es-ES', colorScheme: 'light' });
  const p = await c.newPage();
  try {
    const r = await p.goto(url, { waitUntil: 'load', timeout: 40000 });
    if (r && r.status() >= 400) throw new Error(`responde ${r.status()}`);
    if (/accounts\.google|gemini\.google/.test(p.url())) throw new Error('pide una cuenta: se queda con el dibujo de su tema');
    await p.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(1500);
    const q = await c.newPage();
    const reducir = async () => q.evaluate(async (s) => { const i = new Image(); i.src = s; await i.decode(); const k = document.createElement('canvas'); k.width = 640; k.height = 400; const x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 640, 400);
      // Cuántas de las 40 casillas de la captura tienen algo dentro
      const d = x.getImageData(0, 0, 640, 400).data; let llenas = 0;
      for (let f = 0; f < 5; f++) for (let n = 0; n < 8; n++) {
        let min = 255, max = 0;
        for (let y = f * 80; y < f * 80 + 80; y += 2) for (let z = n * 80; z < n * 80 + 80; z += 2) { const v = d[(y * 640 + z) * 4 + 1]; if (v < min) min = v; if (v > max) max = v; }
        if (max - min > 40) llenas++;
      }
      return { web: k.toDataURL('image/webp', 0.8), llenas };
    }, 'data:image/png;base64,' + (await p.screenshot()).toString('base64'));
    let { web, llenas } = await reducir();
    if (llenas < 10) { // casi vacía: otra vez, con más espera y más de cerca
      await p.setViewportSize({ width: 600, height: 375 });
      await p.waitForTimeout(4000);
      ({ web, llenas } = await reducir());
      if (llenas < 10) console.warn(`Casi vacía, conviene hacerla a mano: ${id}`);
    }
    fs.writeFileSync(new URL(`capturas/${id}.webp`, RAIZ), Buffer.from(web.split(',')[1], 'base64'));
    console.log(`Captura: ${id}`);
  } catch (e) { console.warn(`Sin captura, ${id}: ${e.message.split('\n')[0]}`); }
  await c.close();
}
await b.close();
