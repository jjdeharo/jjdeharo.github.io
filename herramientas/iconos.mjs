// SPDX-License-Identifier: AGPL-3.0-or-later
// Rehace los iconos de la aplicación, recursos/iconos/icono-*.png, del dibujo recursos/iconos/icono.svg (ADR 22): la fachada de la
// portada, con sus quince salas. El de la pestaña y la cabecera, recursos/favicon.svg, es el mismo con menos salas, porque se ve muy
// pequeño: si cambia uno, se cambia el otro, y después las imágenes para redes (imagen-aulas.mjs), que también lo llevan.
// Uso: node herramientas/iconos.mjs   (PLAYWRIGHT: ruta de Playwright, si no está instalado aquí)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const ruta = (f) => fileURLToPath(new URL('../recursos/iconos/' + f, import.meta.url));
const escuela = fs.readFileSync(ruta('icono.svg'), 'utf8').trim(), dentro = escuela.replace(/^<svg[^>]*>|<\/svg>$/g, '');
// Con el cielo y el césped de la portada. k: lo grande que es la escuela; suelo: dónde pisa (sus pies están en y = 58). El adaptable la
// lleva más pequeña, porque Android recorta el icono en círculo y solo asegura el centro
const conFondo = (k, suelo) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="cielo" x2="0" y2="1"><stop stop-color="#8fd0ef"/><stop offset="1" stop-color="#e8f6fc"/></linearGradient></defs>
  <path d="M0 0h512v512H0z" fill="url(#cielo)"/><path d="M0 ${suelo}h512v${512 - suelo}H0z" fill="#6db35f"/><path d="M0 ${suelo}h512v7H0z" fill="#8cc97c"/>
  <g transform="translate(${256 - 32 * k} ${suelo - 58 * k}) scale(${k})">${dentro}</g></svg>`;
const b = await chromium.launch(), p = await b.newPage();
for (const [archivo, lado, dibujo] of [['icono-180', 180, conFondo(7, 430)], ['icono-192', 192, escuela], ['icono-512', 512, escuela], ['icono-adaptable-512', 512, conFondo(5.2, 390)]]) {
  await p.setViewportSize({ width: lado, height: lado });
  await p.setContent(`<style>body{margin:0}svg{display:block;width:${lado}px;height:${lado}px}</style>${dibujo}`);
  await p.screenshot({ path: ruta(archivo + '.png'), omitBackground: true });
  console.log(archivo);
}
await b.close();
