// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// Hace la imagen de los asistentes del aula «Asistentes de IA», que no admiten captura porque Gemini Notebook pide una
// cuenta: cada asistente, dibujado con las mismas piezas que las personas de las aulas, señalando una pizarra con lo suyo.
// Los que no tienen nombre de persona son un portátil con cara. El fondo es el del apartado.
// Uso: node herramientas/retratos.mjs [id…]   (PLAYWRIGHT: ruta de Playwright, si no está instalado aquí)
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { r, c, e, p, l, t, g, sala, persona, portatilConCara, PIEL, PELO } from '../dibujos/piezas.mjs';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright');
const RAIZ = new URL('..', import.meta.url);

const B = '#fffdf4', A = '#ffd24d'; // tiza blanca y amarilla
const tiza = (d, color = B, ancho = 4) => l(d, color, ancho);
const letra = (x, y, s, tam = 22, color = B) => t(x, y, s, tam, color, 'text-anchor="middle" font-weight="700" font-family="Lexend"');
// Lo que hay en la pizarra de cada uno, en un cuadro de 100 × 100
const ICONO = {
  ursula: r(10, 18, 80, 52, 'none', 10, `stroke="${B}" stroke-width="4"`) + tiza('M30 70L24 86L44 70') + tiza('M24 36l10 8-10 8M42 52H62', A),
  maria: [[50, 22], [24, 66], [76, 66]].map(([x, y]) => c(x, y, 11, 'none', `stroke="${B}" stroke-width="4"`)).join('') + tiza('M40 32L30 56M60 32L70 56M36 72H64', A),
  victor: r(26, 26, 48, 48, 'none', 6, `stroke="${B}" stroke-width="4"`) + tiza('M36 26V14M50 26V14M64 26V14M36 86V74M50 86V74M64 86V74M26 36H14M26 50H14M26 64H14M86 36H74M86 50H74M86 64H74') + letra(50, 58, 'IA', 20, A),
  carla: p('M10 30H40L46 38H90V82H10z', 'none', `stroke="${B}" stroke-width="4" stroke-linejoin="round"`) + c(56, 58, 13, 'none', `stroke="${A}" stroke-width="4"`) + tiza('M66 68L80 82', A, 5),
  sonia: [[38, 8], [10, 58], [62, 58]].map(([x, y]) => r(x, y, 28, 20, 'none', 4, `stroke="${B}" stroke-width="4"`)).join('') + r(36, 80, 28, 16, 'none', 4, `stroke="${A}" stroke-width="4"`) + tiza('M52 28V40M24 58V46H76V58M50 78V68', A, 3.4),
  elena: [0, 1, 2].map((f) => [0, 1, 2].map((k) => letra(22 + k * 28, 30 + f * 28, 'AEOLMSRTN'[f * 3 + k], 20, f === 1 ? A : B)).join('')).join('') + r(8, 37, 84, 26, 'none', 12, `stroke="${A}" stroke-width="3"`),
  ferran: letra(34, 78, '?', 74) + c(72, 40, 15, 'none', `stroke="${A}" stroke-width="4"`) + tiza('M66 56H78M67 62H77M72 14V8M92 40h6M88 24l4-4M56 24l-4-4', A),
  luis: p('M28 12L44 40H12z', '#e2574c') + p('M72 10L88 26L72 42L56 26z', '#3f7fd0') + c(28, 72, 15, '#f2b632') + r(58, 58, 28, 28, '#3fa66b', 3),
  manuel: c(36, 40, 22, 'none', `stroke="${B}" stroke-width="4"`) + c(64, 40, 22, 'none', `stroke="${A}" stroke-width="4"`) + c(50, 64, 22, 'none', `stroke="${B}" stroke-width="4"`),
  bruno: tiza('M50 12V86M30 86H70M16 30H84') + tiza('M16 30L6 58H26zM84 30L74 58H94z', A, 3.4) + c(50, 12, 4, B),
  anna: p('M22 8H64L80 24V92H22z', 'none', `stroke="${B}" stroke-width="4" stroke-linejoin="round"`) + letra(50, 64, '§', 40, A) + tiza('M64 8V24H80'),
  isabel: [[12, 52, 'A', '#e2574c'], [44, 52, 'B', '#3f7fd0'], [28, 18, 'C', '#3fa66b']].map(([x, y, s, k]) => r(x, y, 32, 32, k, 3) + letra(x + 16, y + 24, s, 22, B)).join(''),
  daniel: r(10, 60, 30, 30, '#f2b632', 3) + r(42, 60, 30, 30, '#e2574c', 3) + r(26, 28, 30, 30, '#3f7fd0', 3) + c(82, 78, 12, '#3fa66b') + p('M76 78a6 6 0 0 1 12 0', B),
  hector: r(14, 18, 46, 64, 'none', 3, `stroke="${B}" stroke-width="4"`) + tiza('M24 34H50M24 46H50M24 58H44') + p('M70 14L82 14L82 88L70 88z', 'none', `stroke="${A}" stroke-width="3.4"`) + tiza('M70 26h6M70 38h8M70 50h6M70 62h8M70 74h6', A, 2.4),
  eva: p('M50 16L94 36L50 56L6 36z', B) + p('M26 46V66Q50 80 74 66V46L50 56z', B) + tiza('M88 39V64', A, 3) + c(88, 68, 5, A),
  natalia: c(36, 62, 18, 'none', `stroke="${B}" stroke-width="5" stroke-dasharray="7 5"`) + c(36, 62, 7, B) + tiza('M60 18L88 46M60 18a12 12 0 1 0 14 14', A, 6),
  eoi: r(6, 14, 54, 34, 'none', 9, `stroke="${B}" stroke-width="4"`) + letra(33, 38, 'Hi!', 17) + r(40, 54, 54, 34, 'none', 9, `stroke="${A}" stroke-width="4"`) + letra(67, 78, 'Hola', 15, A),
  felix: p('M30 10H52M36 10V38L14 84Q12 90 18 90H66Q72 90 70 84L48 38V10', 'none', `stroke="${B}" stroke-width="4" stroke-linejoin="round"`) + p('M24 66H60L68 84H16z', '#3fa66b', 'opacity=".85"') + e(78, 30, 16, 6, 'none', `stroke="${A}" stroke-width="3"`) + e(78, 30, 6, 16, 'none', `stroke="${A}" stroke-width="3"`) + c(78, 30, 3, A),
  nicolau: tiza('M10 90H92M10 90V8') + [[18, 50], [36, 30], [54, 44], [72, 18]].map(([x, h], i) => r(x, 90 - (90 - h) * .7, 12, (90 - h) * .7, i % 2 ? A : B, 2)).join(''),
  pau: tiza('M8 60H94M30 92V8') + tiza('M10 86Q30 -2 50 54T92 20', A, 4) + letra(76, 88, 'f(x)', 16),
  'asistente-miae': [0, 1, 2, 3, 4].map((i) => r(8 + i * 18, 80 - i * 16, 16, 12 + i * 16, i === 4 ? A : B, 2)).join(''),
  'etica-ia': p('M50 8L86 22V48Q86 76 50 92Q14 76 14 48V22z', 'none', `stroke="${B}" stroke-width="4" stroke-linejoin="round"`) + r(36, 48, 28, 22, A, 3) + tiza('M41 48V40a9 9 0 0 1 18 0V48', A, 4),
  cdd: r(10, 14, 80, 54, 'none', 5, `stroke="${B}" stroke-width="4"`) + tiza('M38 86H62M50 68V86') + tiza('M32 42l12 12 24-24', A, 6),
  'adaptativos-asistente': tiza('M6 86H94') + tiza('M8 84Q34 84 42 46T50 14T58 46T92 84', A, 4) + c(50, 14, 6, B) + tiza('M22 64l-10 10M78 64l10 10', B, 3),
  darwin: tiza('M50 92V58M50 58L28 34M50 58L72 30M28 34L16 14M28 34L38 12M72 30L62 10M72 30L88 16') + [[16, 14], [38, 12], [62, 10], [88, 16]].map(([x, y]) => c(x, y, 5, A)).join(''),
  'gabriel-vega': p('M50 30Q30 18 8 24V84Q30 78 50 88Q70 78 92 84V24Q70 18 50 30z', 'none', `stroke="${B}" stroke-width="4" stroke-linejoin="round"`) + tiza('M50 30V88') + tiza('M66 46V30l16-4V42M66 46a5 4 0 1 1-1-1M82 42a5 4 0 1 1-1-1', A, 3),
  olivia: c(50, 30, 16, 'none', `stroke="${B}" stroke-width="4"`) + c(50, 30, 6, A) + e(50, 70, 30, 18, 'none', `stroke="${B}" stroke-width="4"`) + c(38, 66, 4, A) + c(58, 74, 5, A) + c(64, 62, 3, B),
};
// Quién es cada uno: los rasgos de persona() o, si no tiene nombre de persona, el color de su portátil
const QUIEN = {
  ursula: { piel: PIEL.clara, pelo: PELO.pelirrojo, peinado: 'melena', ropa: '#8a5cc2' },
  maria: { piel: PIEL.media, pelo: PELO.castano, peinado: 'coleta', ropa: '#3fa66b' },
  victor: { piel: PIEL.clara, pelo: PELO.negro, peinado: 'corto', ropa: '#3f7fd0', gafas: true },
  carla: { piel: PIEL.morena, pelo: PELO.negro, peinado: 'rizado', ropa: '#e2574c' },
  sonia: { piel: PIEL.clara, pelo: PELO.rubio, peinado: 'mono', ropa: '#3f7fd0' },
  elena: { piel: PIEL.oscura, pelo: PELO.negro, peinado: 'rizado', ropa: '#f2b632' },
  ferran: { piel: PIEL.media, pelo: PELO.castano, peinado: 'flequillo', ropa: '#23304f', barba: true },
  luis: { piel: PIEL.morena, pelo: PELO.negro, peinado: 'corto', ropa: '#e2574c' },
  manuel: { piel: PIEL.clara, pelo: PELO.cano, peinado: 'corto', ropa: '#3fa66b', gafas: true },
  bruno: { piel: PIEL.clara, pelo: PELO.castano, peinado: 'corto', ropa: '#2f4a7d', gafas: true },
  anna: { piel: PIEL.clara, pelo: PELO.castano, peinado: 'melena', ropa: '#d9885c' },
  isabel: { piel: PIEL.media, pelo: PELO.negro, peinado: 'coleta', ropa: '#9fdcc0' },
  daniel: { piel: PIEL.oscura, pelo: PELO.negro, peinado: 'calvo', ropa: '#f2b632', barba: true },
  hector: { piel: PIEL.media, pelo: PELO.negro, peinado: 'rizado', ropa: '#8a5cc2' },
  eva: { piel: PIEL.clara, pelo: PELO.rubio, peinado: 'melena', ropa: '#3f7fd0', gafas: true },
  natalia: { piel: PIEL.morena, pelo: PELO.castano, peinado: 'mono', ropa: '#e2574c' },
  eoi: { piel: PIEL.media, pelo: PELO.negro, peinado: 'velo', ropa: '#3fa66b' },
  felix: { piel: PIEL.clara, pelo: PELO.pelirrojo, peinado: 'corto', ropa: '#eef2f6', bata: true },
  nicolau: { piel: PIEL.clara, pelo: PELO.cano, peinado: 'calvo', ropa: '#2f4a7d', gafas: true, barba: true },
  olivia: { piel: PIEL.morena, pelo: PELO.negro, peinado: 'melena', ropa: '#eef2f6', bata: true },
  pau: { piel: PIEL.clara, pelo: PELO.castano, peinado: 'flequillo', ropa: '#f2b632' },
  darwin: { piel: PIEL.clara, pelo: PELO.cano, peinado: 'calvo', ropa: '#3a3240', barba: true, boca: 'seria' },
  'gabriel-vega': { piel: PIEL.media, pelo: PELO.castano, peinado: 'corto', ropa: '#6a3f26', gafas: true },
  'asistente-miae': '#3f7fd0', 'etica-ia': '#3fa66b', cdd: '#8a5cc2', 'adaptativos-asistente': '#e2574c',
};
// El fondo de cada apartado del aula: pared, zócalo y suelo
const FONDO = { docencia: ['#f6cfdd', '#eab3c8', '#b98549'], normativa: ['#d3e2f4', '#b9cfea', '#8a97ab'], materias: ['#d9ecc6', '#c1dea6', '#a8754a'], consulta: ['#f6e3b4', '#ecd08e', '#b98549'] };

const escena = (id, apartado) => {
  const [pared, zocalo, suelo] = FONDO[apartado], quien = QUIEN[id];
  // La persona a la izquierda y la pizarra a la derecha: arriba a la derecha va el botón de compartir de la ficha
  const pizarra = r(198, 34, 168, 128, '#8c5a34', 6) + r(205, 41, 154, 114, '#2f5d50', 3) + r(234, 162, 96, 5, '#8c5a34', 2) + g('translate(232 48) scale(1)', ICONO[id]);
  const figura = typeof quien === 'string'
    ? portatilConCara(108, 196, .26, quien) + r(32, 196, 152, 10, '#b98549', 3) + r(44, 206, 8, 20, '#8c5a34') + r(164, 206, 8, 20, '#8c5a34')
    : persona({ x: 108, y: 250, esc: 1.62, mira: 1, bi: [-22, -66, -22, -46], bd: [24, -70, 40, -96], ...quien });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 250" width="640" height="400">${sala(pared, zocalo, suelo)}${pizarra}${figura}</svg>`;
};

const catalogo = JSON.parse(fs.readFileSync(new URL('datos/catalogo.json', RAIZ)));
const ids = process.argv.slice(2);
const fuente = fs.readFileSync(new URL('recursos/fuentes/lexend-latin.woff2', RAIZ)).toString('base64');
const b = await chromium.launch();
const pag = await b.newPage({ viewport: { width: 640, height: 400 } });
for (const a of catalogo.filter((x) => x.cuaderno && (!ids.length || ids.includes(x.id)))) {
  if (!ICONO[a.id] || !QUIEN[a.id]) { console.warn(`Sin retrato: ${a.id}`); continue; }
  const apartado = a.temas.find((x) => x.startsWith('asistentes:')).split(':')[1];
  await pag.setContent(`<style>@font-face{font-family:Lexend;font-weight:100 900;src:url(data:font/woff2;base64,${fuente})}body{margin:0}svg{display:block}</style>${escena(a.id, apartado)}`);
  await pag.evaluate(() => document.fonts.load('700 20px Lexend'));
  const png = (await pag.screenshot()).toString('base64');
  const web = await pag.evaluate(async (s) => { const i = new Image(); i.src = s; await i.decode(); const k = document.createElement('canvas'); k.width = 640; k.height = 400; k.getContext('2d').drawImage(i, 0, 0); return k.toDataURL('image/webp', 0.82); }, 'data:image/png;base64,' + png);
  fs.writeFileSync(new URL(`capturas/${a.id}.webp`, RAIZ), Buffer.from(web.split(',')[1], 'base64'));
  console.log(`Retrato: ${a.id}`);
}
await b.close();
