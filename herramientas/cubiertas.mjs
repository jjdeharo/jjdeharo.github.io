// SPDX-License-Identifier: AGPL-3.0-or-later
// Hace la imagen de los textos de la Biblioteca: su cubierta, de pie en una estantería, entera. La cubierta es
// dibujos/cubiertas/ID.webp o, si el texto no tiene, una encuadernación dibujada aquí (TELA).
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
  'roles-cooperativo': ['#2f6d7a', 'Los roles en el trabajo cooperativo', [[50, 20], [80, 50], [50, 80], [20, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y - 8}" r="7" fill="#ffe9a8"/><path fill="#ffe9a8" d="M${x - 13} ${y + 14}q0-13 13-13t13 13z"/>`).join('')],
  'tipografias-accesibles': ['#8a4a1f', 'Tipografías accesibles e inclusivas', letra(50, 78, 76, 'Aa')],
  'examenes-latex': ['#3d3a6e', 'Exámenes con LaTeX', [0, 1, 2].map((i) => `<rect x="12" y="${10 + i * 30}" width="20" height="20" rx="3" ${linea}/><path ${linea} d="M46 ${20 + i * 30}H${[90, 78, 86][i]}"/>`).join('') + `<path ${linea} d="M16 49l6 6 14-18"/>`],
  python: ['#24633d', 'Programació en Python', `<rect x="6" y="14" width="88" height="72" rx="7" ${linea}/><path ${linea} d="M22 36l14 14-14 14M46 66H70"/>`],
  programacions: ['#6b5217', 'Programacions i situacions d’aprenentatge', `<path ${linea} d="M18 84C18 60 50 66 50 46S82 34 82 16" stroke-dasharray="1 11"/><circle cx="18" cy="84" r="8" fill="#ffe9a8"/><path fill="#ffe9a8" d="M82 34C70 18 72 4 82 4S94 18 82 34z"/>`],
};
// Los libros de al lado, distintos en cada ficha
const COLOR = ['#e2574c', '#2f4a7d', '#f2b632', '#3fa66b', '#8a5cc2', '#f4f1e8', '#3f7fd0', '#d9885c', '#23304f', '#9fdcc0'];
const vecinos = (id, hueco) => {
  let k = [...id].reduce((s, x) => (s * 31 + x.charCodeAt(0)) % 1009, 7);
  const azar = () => (k = (k * 73 + 41) % 1009) / 1009;
  let s = '';
  for (const lado of ['left', 'right']) for (let x = 0; x < hueco - 20;) {
    const w = Math.round(22 + azar() * 22), h = Math.round(190 + azar() * 110), c = COLOR[Math.floor(azar() * 10)];
    if (x + w > hueco) break;
    s += `<i style="${lado}:${x}px;width:${w}px;height:${h}px;background:linear-gradient(#0000 30px,#fff6 30px 38px,#0000 38px),${c}"></i>`;
    x += w + 2;
  }
  return s;
};
const estilo = `@font-face{font-family:Lexend;font-weight:100 900;src:url(data:font/woff2;base64,${datos('recursos/fuentes/lexend-latin.woff2')})}
*{box-sizing:border-box}body{margin:0;width:640px;height:400px;position:relative;overflow:hidden;background:linear-gradient(#5f3a1fcc,#5f3a1f00 60px),#9a6239;font-family:Lexend}
body::after{content:'';position:absolute;inset:372px 0 0;background:linear-gradient(#c98b4a 8px,#8c5733 8px)}
i{position:absolute;bottom:28px;border-radius:2px 2px 0 0;filter:brightness(.74)}
#l{position:absolute;bottom:28px;left:50%;transform:translateX(-50%);border-radius:2px 4px 4px 2px;overflow:hidden;box-shadow:0 0 0 1px #0005,12px 0 22px #0008,-8px 0 18px #0006}
#l::after{content:'';position:absolute;inset:0;background:linear-gradient(90deg,#fff4 0 2px,#0003 4px 9px,#fff2 11px,#0000 18px)}
#l img{display:block;max-width:520px;max-height:332px}
.tela{width:236px;height:332px;padding:26px 18px 20px 28px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;color:#ffe9a8;text-align:center;font:600 23px/1.2 Lexend;text-wrap:balance}
.tela::before{content:'';position:absolute;inset:10px 10px 10px 20px;border:2px solid #ffe9a8aa;border-radius:4px}.tela svg{width:128px}`;

const catalogo = JSON.parse(fs.readFileSync(new URL('datos/catalogo.json', RAIZ)));
const ids = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 640, height: 400 } });
for (const { id } of catalogo) {
  const suya = `dibujos/cubiertas/${id}.webp`, hay = fs.existsSync(new URL(suya, RAIZ));
  if ((!hay && !TELA[id]) || (ids.length && !ids.includes(id))) continue;
  const [color, titulo, dibujo] = TELA[id] || [];
  await p.setContent(`<style>${estilo}</style><div id="l">${hay ? `<img src="data:image/webp;base64,${datos(suya)}">` : `<div class="tela" style="background:${color}">${titulo}<svg viewBox="0 0 100 100">${dibujo}</svg></div>`}</div>`);
  await p.evaluate(async () => { await document.fonts.load('600 20px Lexend'); await Promise.all([...document.images].map((x) => x.decode())); });
  const ancho = await p.evaluate(() => document.querySelector('#l').offsetWidth);
  await p.evaluate((h) => document.body.insertAdjacentHTML('afterbegin', h), vecinos(id, (640 - ancho) / 2 - 26));
  const png = (await p.screenshot()).toString('base64');
  const web = await p.evaluate(async (s) => { const i = new Image(); i.src = s; await i.decode(); const k = document.createElement('canvas'); k.width = 640; k.height = 400; k.getContext('2d').drawImage(i, 0, 0); return k.toDataURL('image/webp', 0.82); }, 'data:image/png;base64,' + png);
  fs.writeFileSync(new URL(`capturas/${id}.webp`, RAIZ), Buffer.from(web.split(',')[1], 'base64'));
  console.log(`Cubierta: ${id}`);
}
await b.close();
