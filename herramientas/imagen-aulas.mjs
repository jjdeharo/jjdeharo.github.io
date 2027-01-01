// SPDX-License-Identifier: AGPL-3.0-or-later
// Hace recursos/aulas/ID.jpg y, en los otros idiomas, ID-ca.jpg, ID-gl.jpg, ID-eu.jpg e ID-en.jpg, las imágenes que muestran las redes
// al compartir un aula (ADR 21): la sala tal como se ve en la
// portada, con su nombre y el de la escuela en una franja. Se rehace cuando cambia el dibujo o el nombre de un aula; un aula
// nueva la necesita (construir.mjs avisa si falta).
// Uso: node herramientas/imagen-aulas.mjs [id…]   (sin identificadores, todas; PLAYWRIGHT: ruta de Playwright, si no está instalado aquí)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const ruta = (f) => fileURLToPath(new URL('../' + f, import.meta.url));
const temas = JSON.parse(fs.readFileSync(ruta('datos/temas.json'))).map((t) => t.id);
const ids = process.argv.slice(2).length ? process.argv.slice(2) : temas;
for (const id of ids) if (!temas.includes(id)) throw new Error(`No hay ningún aula «${id}»`);
fs.mkdirSync(ruta('recursos/aulas'), { recursive: true });
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light', locale: 'es-ES', reducedMotion: 'reduce' });
for (const l of ['es', 'ca', 'gl', 'eu', 'en']) {
await p.goto(`file://${ruta('index.html')}?lang=${l}`);
await p.evaluate(() => document.fonts.ready);
for (const id of ids) {
  // Encima de todo, la sala tal como está en la portada, a lo ancho, y debajo una franja como su losa, con el nombre del aula
  // y el de la escuela (sin el número de recursos, que cambia)
  await p.evaluate((id) => {
    document.getElementById('tarjeta')?.remove();
    const aula = document.getElementById('aula-' + id), estilo = getComputedStyle(aula);
    const pared = estilo.getPropertyValue('--pared').trim(), letra = estilo.getPropertyValue('--letra').trim();
    const dibujo = aula.querySelector('svg').cloneNode(true);
    if (id === 'salon') { dibujo.setAttribute('viewBox', '0 0 400 250'); dibujo.querySelector('use').setAttribute('href', '#d-salon'); } // en la fachada está a lo ancho
    // Entera, como en la portada (400 × 250), en el centro y con el canto de las paredes de la escuela alrededor
    dibujo.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    dibujo.style.cssText = '--ser-dibujado:visible;display:block;width:806px;height:504px;margin:15px auto 15px;filter:none;outline:9px solid #fffdf4;box-shadow:0 6px 22px #0004';
    const escudo = document.querySelector('header h1 .escudo').cloneNode(true);
    escudo.style.cssText = 'display:block;width:46px;height:46px;flex:none';
    const t = document.createElement('div');
    t.id = 'tarjeta';
    t.style.cssText = `position:fixed;inset:0;z-index:99999;background:${pared};font-family:inherit`;
    t.innerHTML = `<div style="display:flex;align-items:center;justify-content:space-between;gap:24px;height:96px;padding:0 44px;box-sizing:border-box;border-top:6px solid #0003;color:${letra}">
      <b style="font-size:46px;letter-spacing:-.02em;white-space:nowrap;min-width:0">${aula.querySelector('.losa b').textContent}</b>
      <span class="marca" style="display:flex;align-items:center;gap:14px;font-size:32px;font-weight:700;white-space:nowrap">Escuela Bilateria</span></div>`;
    t.prepend(dibujo);
    t.querySelector('.marca').prepend(escudo);
    document.body.append(t);
    // un nombre largo, con la letra más pequeña
    const b = t.querySelector('b'); for (let n = 46; b.scrollWidth > b.clientWidth + 1 && n > 28; n--) b.style.fontSize = n + 'px';
    if (b.scrollWidth > b.clientWidth + 1) throw new Error(`No cabe «${b.textContent}»`);
  }, id);
  await p.waitForTimeout(300);
  const f = `recursos/aulas/${id}${l === 'es' ? '' : '-' + l}.jpg`;
  await p.screenshot({ path: ruta(f), type: 'jpeg', quality: 85 });
  console.log(f);
}
}
await b.close();
