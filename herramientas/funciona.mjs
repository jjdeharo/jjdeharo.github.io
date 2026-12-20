// SPDX-License-Identifier: AGPL-3.0-or-later
// Comprobación corta, de menos de un minuto: si la página sirve. La pasa la tarea diaria antes de publicar el Diario y el blog (ADR 27):
// se abre sin errores, se entra en un aula, el buscador encuentra y se leen el número del día y el último artículo. El aspecto y lo
// demás los mira comprobar.mjs, después. Termina con error si algo no funciona.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { RAIZ, base, servidor } from './servidor.mjs';
const playwright = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const dato = (n) => JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos', n)));
const diario = dato('diario.json');
const fallos = new Set();
const b = await playwright.chromium.launch();
for (const [ancho, alto] of [[1366, 768], [390, 844]]) {
  const p = await b.newPage({ viewport: { width: ancho, height: alto }, reducedMotion: 'reduce', locale: 'es-ES' });
  p.setDefaultTimeout(10000);
  const mal = (x) => fallos.add(`${ancho} px: ${x}`);
  p.on('pageerror', (e) => mal(e.message));
  p.on('response', (r) => r.url().startsWith(base) && r.status() >= 400 && mal(`falta ${r.url().replace(base, '')}`));
  const paso = async (nombre, hacer) => { try { if (!(await hacer())) mal(nombre); } catch (e) { mal(`${nombre} (${e.message.split('\n')[0]})`); } };
  const limpia = async () => { await p.goto('about:blank'); await p.goto(base); };
  await limpia();
  await paso('no se ve el edificio con sus aulas', async () => (await p.locator('.plantas .aula').count()) > 8 && p.locator('.plantas .aula').first().isVisible());
  await paso('el aula no enseña sus recursos', async () => { await p.evaluate(() => { location.hash = 'mates'; }); await p.locator('#contenido .app').first().waitFor(); return (await p.locator('#contenido .app').count()) > 5; });
  await limpia();
  await paso('el buscador no encuentra nada', async () => { await p.evaluate(() => { location.hash = 'buscar=latex'; }); await p.locator('#contenido .app').first().waitFor(); return true; });
  await limpia();
  await paso('la prensa no lleva el número copiado', async () => (await p.locator('#quiosco time').getAttribute('datetime')) === diario.fecha);
  await paso('el Diario no se abre', async () => { await p.locator('#quiosco').click(); await p.locator('#diario .piezas a').first().waitFor(); return (await p.locator('#diario .piezas a').count()) > 0; });
  await paso('la noticia no se lee', async () => { await p.locator('#diario .piezas a').first().click(); const n = p.locator('#diario .noticia:not([hidden]) .cuerpo-noticia'); await n.waitFor(); return (await n.innerText()).length > 200; });
  await limpia();
  await paso('el último artículo del blog no se lee', async () => { await p.evaluate(() => { location.hash = 'blog'; }); await p.locator('#tablon .notas .hoja').first().click(); await p.waitForFunction(() => document.querySelector('#tablon .cuerpo-articulo')?.textContent.length > 300); return true; });
  await p.close();
}
await b.close();
servidor.close();
if (fallos.size) { console.error([...fallos].join('\n')); process.exit(1); }
console.log('La página funciona');
