// SPDX-License-Identifier: AGPL-3.0-or-later
// Rehace recursos/og.png, la imagen que muestran las redes al compartir la página.
// Telegram guarda la imagen por su dirección y no la renueva si no cambia: por eso la plantilla la pide con ?v= y su huella.
// Después, construir.mjs, publicar y mandar la dirección de la página a @WebpageBot.
// Uso: node herramientas/imagen-redes.mjs   (PLAYWRIGHT: ruta de Playwright, si no está instalado aquí)
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const ruta = (f) => fileURLToPath(new URL('../' + f, import.meta.url));
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
await p.goto('file://' + ruta('index.html'));
await p.addStyleTag({ content: `
  header, footer { display: none !important; }
  body { height: 630px; overflow: hidden; }
  #portada { --an: 157px !important; padding-top: 100px !important; overflow: visible !important; }
  .losa { font-size: 11px !important; height: 30px !important; padding: 0 7px !important; gap: 2px !important; white-space: nowrap; }
  /* El periódico del quiosco, sin la fecha ni el titular del día, para que la imagen no se quede atrasada */
  .periodico time, .periodico strong { display: none !important; }
  /* Y el cartel luminoso, con un rótulo fijo en lugar de los títulos del día */
  .letrero .cinta { visibility: hidden; }
  .letrero .luminoso::before { content: 'Últimos artículos'; position: absolute; left: 0; right: 0; text-align: center; }
  .grupos .lema { bottom: calc(100% + 5px) !important; }
  /* La valla, con un texto fijo en lugar del aviso o la novedad del día */
  .valla .avisos li { display: none !important; }
  .valla .avisos::before { content: 'Lo último de la escuela'; display: grid; place-items: center; height: 100%; padding: 8px; text-align: center; font-weight: 700; font-size: 13px; }
  .cesped { height: 96px !important; display: flex; align-items: center; justify-content: space-between; padding: 0 44px; color: #12301c; }
  .cesped::before { content: 'Escuela Bilateria'; font-size: 46px; font-weight: 700; letter-spacing: -.025em; }
  .cesped::after { content: '@jjdeharo · CC BY-SA 4.0'; font-size: 20px; }` });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(400);
await p.screenshot({ path: ruta('recursos/og.png') });
await b.close();
const v = createHash('sha256').update(fs.readFileSync(ruta('recursos/og.png'))).digest('hex').slice(0, 8);
const plantilla = ruta('herramientas/plantilla.html');
fs.writeFileSync(plantilla, fs.readFileSync(plantilla, 'utf8').replace(/recursos\/og\.png(\?v=[0-9a-f]+)?"/, `recursos/og.png?v=${v}"`));
