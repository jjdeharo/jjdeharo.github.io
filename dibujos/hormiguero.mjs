// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// El hormiguero de la tierra, junto a la escuela, en pantallas anchas (150 × 160). Cada hormiga recorre un camino cerrado por el centro de las
// galerías: va, da la vuelta en una cámara o fuera, en el montículo, y vuelve. Las mueve estilos.css; sin movimiento, se quedan repartidas.
import { p, c, e, g } from './piezas.mjs';

// Es Messor barbarus, la de la ficha que se abre al pulsarlo (ADR 41): negra, así que las galerías son de tierra clara, para que se vea
const HUECO = '#d3a878', BOCA = '#2b1a10', HORMIGA = '#17110f';
// Tramos, de ida (I) y de vuelta (V). La boca está en 60 7; los cruces, en 66 76 y 64 102; las cámaras: A, a la derecha; B, la de las larvas; C, abajo, el granero
const IDA = 'Q57 21 60 48Q56 66 66 76', VUELTA = 'Q56 66 60 48Q57 21 60 7';
const aA = 'Q88 78 100 91C116 88 122 95 114 100C104 104 94 99 100 91Q88 78 66 76';
const baja = 'Q70 90 64 102', sube = 'Q70 90 66 76';
const aB = 'Q46 106 36 119C46 122 46 130 32 130C16 130 14 120 36 119Q46 106 64 102', aC = 'Q78 112 80 134C68 138 70 147 84 147C100 147 102 136 80 134Q78 112 64 102';
// Fuera: por la ladera del montículo hasta la hierba, media vuelta abierta, y de regreso a la boca
const fueraD = 'C62 0 68 0 73 4Q78 9 86 10C93 11 94 16 88 16C80 16 76 10 70 7Q64 4 60 7Z', fueraI = 'C58 0 52 0 47 4Q42 9 34 10C27 11 26 16 32 16C40 16 44 10 50 7Q56 4 60 7Z';
// Camino, segundos que tarda y por dónde va al empezar (%), que es también donde se queda sin movimiento
const HORMIGAS = [
  ['M60 7' + IDA + aA + VUELTA + fueraD, 34, 30], ['M60 7' + IDA + aA + VUELTA + fueraD, 34, 78],
  ['M60 7' + IDA + baja + aB + sube + VUELTA + fueraI, 42, 12], ['M60 7' + IDA + baja + aB + sube + VUELTA + fueraI, 42, 50],
  ['M64 102' + aC + aB + 'Z', 30, 22], ['M64 102' + aC + aB + 'Z', 30, 66],
  ['M66 76' + aA + baja + aC + sube + 'Z', 38, 58], ['M66 76' + aA + baja + aC + sube + 'Z', 38, 8],
];
// Los tramos se unen en esquina, y la hormiga, que mira hacia donde va, giraría de golpe en la boca, en los cruces y en las cámaras. Por eso el
// camino se recorre en puntos, cada uno se promedia con sus vecinos (dos veces) y se vuelve a unir con curvas: gira poco a poco
const PASO = .25, VECINOS = 12;
function puntos(d) {
  const t = d.match(/[MLQCZ]|-?[\d.]+/g), s = []; let i = 0, x = 0, y = 0, orden = '', inicio;
  while (i < t.length) {
    if (/[A-Z]/.test(t[i])) orden = t[i++];
    if (orden === 'M') { x = +t[i++]; y = +t[i++]; inicio = [x, y]; s.push(inicio); continue; }
    const control = [[x, y]];
    if (orden === 'Z') control.push(inicio); else for (let k = 0; k < { L: 1, Q: 2, C: 3 }[orden]; k++) control.push([+t[i++], +t[i++]]);
    for (let k = 1; k <= 200; k++) { let q = control; while (q.length > 1) q = q.slice(1).map((b, j) => b.map((v, m) => q[j][m] + (v - q[j][m]) * k / 200)); s.push(q[0]); }
    [x, y] = control.at(-1);
  }
  // Los mismos puntos, a distancias iguales
  const iguales = [s[0]]; let falta = PASO;
  for (let k = 1; k < s.length; k++) {
    const a = s[k - 1], b = s[k], largo = Math.hypot(b[0] - a[0], b[1] - a[1]); let va = 0;
    while (largo - va >= falta) { va += falta; iguales.push(a.map((v, m) => v + (b[m] - v) * va / largo)); falta = PASO; }
    falta -= largo - va;
  }
  iguales.pop(); return iguales;
}
const media = (s) => s.map((_, i) => [0, 1].map((m) => { let suma = 0; for (let k = -VECINOS; k <= VECINOS; k++) suma += s[(i + k + s.length) % s.length][m]; return suma / (2 * VECINOS + 1); }));
function suave(d) {
  const m = media(media(puntos(d))), n = Math.round(m.length / 10), s = Array.from({ length: n }, (_, i) => m[Math.round(i * m.length / n)]), f = (v) => +v.toFixed(1), medio = (a, b) => `${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
  return `M${medio(s.at(-1), s[0])}Q` + s.map((a, i) => `${f(a[0])} ${f(a[1])} ${medio(a, s[(i + 1) % s.length])}`).join(' ') + 'Z';
}
// Vista desde arriba, con patas a los dos lados, para que no parezca boca abajo al volver
const hormiga = ([camino, dura, donde]) => `<g class="hormiga" style="offset-path:path('${suave(camino)}');--d:${dura}s;--en:${donde}%;--ya:-${(dura * donde / 100).toFixed(1)}s">` +
  e(-4, 0, 3, 2, HORMIGA) + c(0, 0, 1.4, HORMIGA) + c(3.3, 0, 1.8, HORMIGA) + '<path d="M-1 0l-2.500 3.600M0 0v3.800M1 0l2.500 3.500M-1 0l-2.500-3.600M0 0v-3.800M1 0l2.500-3.500M4.500 .8l2.500 1.400M4.500-.8l2.500-1.400"/></g>';

export const hormiguero = () => `<svg class="hormiguero" viewBox="0 0 150 160" width="105" height="112" aria-hidden="true">` +
  g('translate(0 4)',
    p('M34 12q10-3 15-9 4-3 11-3t11 3q5 6 15 9z', '#805a3b') + c(46, 9, 1.4, '#5b3b22') + c(72, 8, 1.5, '#5b3b22') + c(79, 11, 1.2, '#5b3b22')) +
  `<path d="M60 7Q57 21 60 48Q56 66 66 76Q70 90 64 102M66 76Q88 78 100 91M64 102Q46 106 36 119M64 102Q78 112 80 134" fill="none" stroke="${HUECO}" stroke-width="7" stroke-linecap="round"/>` +
  e(60, 3, 6, 2.2, BOCA) + e(106, 96, 19, 9.5, HUECO) + e(32, 124, 21, 10.5, HUECO) + e(84, 142, 22, 10.5, HUECO) +
  [[26, 126], [33, 128], [39, 125]].map(([x, y]) => e(x, y, 4, 2.5, '#fffaf0', 'stroke="#a87f55" stroke-width=".6"')).join('') +
  [[72, 146], [77, 148.500], [82, 146.500], [87, 149], [92, 146.500], [97, 147], [80, 144], [89, 144.500]].map(([x, y], i) => e(x, y, 2.6, 1.5, i % 2 ? '#8a5a1e' : '#a8742a', `transform="rotate(${i * 47 % 180} ${x} ${y})"`)).join('') +
  `<g fill="none" stroke="${HORMIGA}" stroke-width=".7" stroke-linecap="round">${HORMIGAS.map(hormiga).join('')}</g></svg>`;
