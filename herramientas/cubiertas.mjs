// SPDX-License-Identifier: AGPL-3.0-or-later
// Hace la imagen de los libros y los documentos: su cubierta (o su primera hoja) entera, sobre papel, en vertical, para el
// lector o el portapapeles donde sale (ADR 20). Es dibujos/cubiertas/ID.webp o, si no tiene, una encuadernación de aquí (TELA).
// Uso: node herramientas/cubiertas.mjs [id…]   (PLAYWRIGHT: ruta de Playwright, si no está instalado aquí)
import fs from 'node:fs';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const RAIZ = new URL('..', import.meta.url);
const datos = (f) => fs.readFileSync(new URL(f, RAIZ)).toString('base64');

// [color de la tela, título, dibujo de 100 × 100]
const linea = 'fill="none" stroke="#ffe9a8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"';
const letra = (x, y, tam, s) => `<text x="${x}" y="${y}" font-size="${tam}" fill="#ffe9a8" text-anchor="middle" font-weight="600">${s}</text>`;
const TELA = {
  'redes-sociales': ['#2f4a7d', 'Redes sociales para la educación', `<path ${linea} d="M50 50L20 24M50 50L82 30M50 50L26 80M50 50L78 78M20 24L26 80M82 30L78 78"/>` + [[50, 50, 12], [20, 24, 9], [82, 30, 9], [26, 80, 9], [78, 78, 9]].map(([x, y, n]) => `<circle cx="${x}" cy="${y}" r="${n}" fill="#ffe9a8"/>`).join('')],
  'formulas-latex': ['#7a3b4e', 'Fórmulas matemáticas con LaTeX', `<path ${linea} d="M8 58L18 54L30 82L44 18H94"/>` + letra(70, 76, 44, 'x²')],
};
const estilo = `@font-face{font-family:Lexend;font-weight:100 900;src:url(data:font/woff2;base64,${datos('recursos/fuentes/lexend-latin.woff2')})}
*{box-sizing:border-box}body{margin:0;width:390px;height:520px;display:grid;place-items:center;overflow:hidden;background:#f1ede2;font-family:Lexend}
body.documento{background:#fff}img{display:block;max-width:390px;max-height:520px}
.tela{position:relative;width:390px;height:520px;padding:42px 28px 34px 44px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;color:#ffe9a8;text-align:center;font:600 36px/1.2 Lexend;text-wrap:balance}
.tela::before{content:'';position:absolute;inset:16px 16px 16px 32px;border:3px solid #ffe9a8aa;border-radius:6px}.tela svg{width:200px}`;

const catalogo = JSON.parse(fs.readFileSync(new URL('datos/catalogo.json', RAIZ)));
const ids = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 520 } });
for (const { id, tipo } of catalogo) {
  const suya = `dibujos/cubiertas/${id}.webp`, hay = fs.existsSync(new URL(suya, RAIZ));
  if ((!hay && !TELA[id]) || (ids.length && !ids.includes(id))) continue;
  const [color, titulo, dibujo] = TELA[id] || [];
  await p.setContent(`<style>${estilo}</style><body class="${tipo}">${hay ? `<img src="data:image/webp;base64,${datos(suya)}">` : `<div class="tela" style="background:${color}">${titulo}<svg viewBox="0 0 100 100">${dibujo}</svg></div>`}`);
  await p.evaluate(async () => { await document.fonts.load('600 20px Lexend'); await Promise.all([...document.images].map((x) => x.decode())); });
  const png = (await p.screenshot()).toString('base64');
  const web = await p.evaluate(async (s) => { const i = new Image(); i.src = s; await i.decode(); const k = document.createElement('canvas'); k.width = 390; k.height = 520; k.getContext('2d').drawImage(i, 0, 0); return k.toDataURL('image/webp', 0.86); }, 'data:image/png;base64,' + png);
  fs.writeFileSync(new URL(`capturas/${id}.webp`, RAIZ), Buffer.from(web.split(',')[1], 'base64'));
  console.log(`Cubierta: ${id}`);
}
await b.close();
