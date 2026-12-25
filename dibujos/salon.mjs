// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// El salón de actos (ADR 37), donde se ven los vídeos: el aula (400 × 250), la misma sala a lo ancho para el sótano de la fachada
// (1000 × 100) y, por dentro, el público que mira la pantalla (1600 × 110).
import { r, c, e, p, l, g, deEspaldas, oscuro, PELO } from './piezas.mjs';

const PARED = '#7c1f38', ORO = '#e0ad45', TELON = '#b3283f', BUTACA = '#c8553d';

// Lo que se proyecta: una célula, en un cuadro de 100 × 100 (los vídeos son cuadrados)
const celula = r(0, 0, 100, 100, '#101533') + [[12, 14], [86, 20], [22, 84], [90, 78], [70, 8], [8, 52]].map(([x, y], i) => c(x, y, i % 2 ? .8 : 1.2, '#8f9be0')).join('') +
  p('M50 12C74 8 92 28 90 52C89 76 70 92 47 88C24 86 9 68 12 46C14 26 30 14 50 12z', '#5b4fb0') + p('M50 16C71 12 88 30 86 52C85 73 68 88 48 84C27 82 13 66 16 47C18 29 32 18 50 16z', '#4a4097') +
  c(46, 48, 15, '#7fb2f0') + c(46, 48, 12, '#5d8fe0') + c(42, 45, 4, '#2b3f8c') +
  [[70, 34, 30], [68, 66, -30], [30, 72, 15], [27, 28, -40]].map(([x, y, a]) => g(`translate(${x} ${y}) rotate(${a})`, e(0, 0, 9, 4.600, '#f0913f') + l('M-6 0l2-2.500l2.500 5l2.500-5l2.500 5l2.500-2.500', '#a34a1c', 1.200))).join('') +
  [[56, 74], [78, 50], [24, 52], [52, 24], [60, 58]].map(([x, y]) => c(x, y, 2.200, '#6fd3a4')).join('');

// El telón, recogido a un lado: cuatro pliegues que caen de arriba a la barra, con su alzapaño. dir: 1, a la izquierda; -1, a la derecha
const telon = (x, y, ancho, alto, dir) => g(`translate(${x} ${y}) scale(${dir} 1)`,
  p(`M0 0H${ancho}Q${ancho * .92} ${alto * .5} ${ancho * .45} ${alto * .66}Q${ancho * .62} ${alto * .84} ${ancho * .66} ${alto}H0z`, TELON) +
  [.18, .42, .66].map((f, i) => p(`M${ancho * f} 0H${ancho * (f + .1)}Q${ancho * (f * .8 + .08)} ${alto * .5} ${ancho * (f * .42 + .04)} ${alto * .66}Q${ancho * (f * .6 + .05)} ${alto * .84} ${ancho * (f * .62 + .07)} ${alto}H${ancho * f * .62}Q${ancho * f * .55} ${alto * .84} ${ancho * f * .36} ${alto * .66}Q${ancho * f * .8} ${alto * .5} ${ancho * f} 0z`, i % 2 ? '#cc3b50' : '#8f1c31')).join('') +
  r(0, alto * .64, ancho * .47, Math.max(3, alto * .035), ORO, 1.500));
// La bambalina, con sus ondas y el fleco dorado
const bambalina = (x, y, ancho, alto, ondas) => {
  const w = ancho / ondas; let d = `M${x} ${y}H${x + ancho}V${y + alto * .6}`, f = `M${x + ancho} ${y + alto * .6}`;
  for (let i = ondas - 1; i >= 0; i--) { const s = `Q${(x + (i + .5) * w).toFixed(1)} ${(y + alto * 1.4).toFixed(1)} ${(x + i * w).toFixed(1)} ${y + alto * .6}`; d += s; f += s; }
  return p(d + 'z', '#cc3b50') + l(f, ORO, 2);
};
// Un aplique de pared, encendido
const aplique = (x, y, s = 1) => g(`translate(${x} ${y}) scale(${s})`, p('M-22 12L-9-26H9L22 12Q0 20-22 12z', '#ffd98a', 'opacity=".28"') + p('M-8 0H8L5 12H-5z', ORO) + e(0, 0, 8, 2.600, '#fff3c4'));
// El respaldo de una butaca, vista desde detrás
const butaca = (x, y, s, col = BUTACA) => g(`translate(${x} ${y}) scale(${s})`, p('M-24 60V8Q-24-6-10-6H10Q24-6 24 8V60z', col) + p('M-18 60V10Q-18 0-8 0H8Q18 0 18 10V60z', oscuro(col, .88)) + r(-29, 24, 7, 36, '#5a1a26', 3) + r(22, 24, 7, 36, '#5a1a26', 3));

const GENTE = [[PELO.castano, '#3fa66b', 'melena'], [PELO.negro, '#f2b632', 'rizado'], [PELO.rubio, '#3f7fd0', 'mono'], [PELO.pelirrojo, '#8a5cc2', 'corto'], [PELO.negro, '#e8e2d0', 'corto'], [PELO.cano, '#2f9ba3', 'corto'], [PELO.castano, '#e2683f', 'rizado'], [PELO.rubio, '#555bb5', 'melena'], [PELO.negro, '#d9637c', 'melena'], [PELO.castano, '#6da33a', 'corto'], [PELO.pelirrojo, '#3b5b92', 'mono']];
// Una fila: en cada sitio, la butaca, y si está ocupada, quien se sienta en ella (delante se ve solo la cabeza y los hombros)
const fila = (n, x0, paso, y, s, vacias, desde = 0) => Array.from({ length: n }, (_, i) => {
  const x = x0 + i * paso, [pelo, ropa, pei] = GENTE[(i * 4 + desde) % GENTE.length], alza = [0, -3, 2, -1, 3][(i * 3 + desde) % 5] * s;
  return (vacias.includes(i) ? '' : deEspaldas(x, y + alza - 2 * s, s * .84, pelo, ropa, pei)) + butaca(x, y + 9 * s, s);
}).join('');

export const salon = () => r(0, 0, 400, 250, PARED) + [0, 1, 2, 3].map((i) => r([10, 52, 312, 354][i], 26, 36, 140, '#6a1830', 2)).join('') + r(0, 172, 400, 78, '#3c0f1d') +
  // el escenario, con la pantalla en medio
  r(92, 6, 216, 166, '#2a0a15') + g('translate(133 22) scale(1.340)', r(-3, -3, 106, 106, '#fffdf4', 1) + celula) +
  telon(92, 10, 46, 162, 1) + telon(308, 10, 46, 162, -1) + bambalina(88, 4, 224, 17, 8) + r(84, 2, 232, 5, ORO, 2) + r(84, 4, 6, 168, ORO, 1) + r(310, 4, 6, 168, ORO, 1) +
  r(70, 168, 260, 16, '#b98549', 2) + r(70, 168, 260, 4, '#d9a865', 2) + [104, 138, 172, 206, 240, 274, 308].map((x) => r(x - 10, 178, 1.500, 6, '#8c5a34')).join('') +
  aplique(28, 74) + aplique(372, 74) +
  fila(8, 11, 54, 200, .72, [2, 6], 3) + fila(7, 30, 57, 228, .92, [1, 5], 0);

// A lo ancho, para el sótano: el escenario en el centro y las butacas de lado a lado
export const salonAncho = () => r(0, 0, 1000, 100, PARED) + Array.from({ length: 16 }, (_, i) => i).filter((i) => i < 6 || i > 9).map((i) => r(8 + i * 62, 12, 50, 54, '#6a1830', 2)).join('') + r(0, 72, 1000, 28, '#3c0f1d') +
  r(424, 0, 152, 72, '#2a0a15') + g('translate(468 5) scale(.640)', r(-3, -3, 106, 106, '#fffdf4', 1) + celula) +
  telon(424, 2, 38, 70, 1) + telon(576, 2, 38, 70, -1) + bambalina(422, 0, 156, 7, 9) + r(418, 0, 5, 72, ORO, 1) + r(577, 0, 5, 72, ORO, 1) +
  r(408, 70, 184, 7, '#b98549', 1) + r(408, 70, 184, 2, '#d9a865', 1) +
  [95, 219, 343, 657, 781, 905].map((x) => aplique(x, 36, .8)).join('') +
  fila(31, 6, 33, 92, .42, [2, 5, 9, 13, 18, 22, 25, 29], 2);

// La escalera que baja desde la hierba, a la izquierda de la escuela, hasta el salón (128 × 151): la barandilla asoma 25 por encima del suelo
export const escalera = () => { const n = 8, x0 = 6, y0 = 27, w = 110 / n, h = 112 / n; let d = `M${x0} ${y0}`; for (let i = 0; i < n; i++) d += `H${(x0 + (i + 1) * w).toFixed(1)}V${(y0 + (i + 1) * h).toFixed(1)}`;
  return p(`M${x0} 27H50L128 88V144H116z`, '#2a1a12') + p(d + `H128V151H${x0 + 96}L${x0 - 2} 40z`, '#8f9096') + l(d + 'H128', '#d2d3d6', 2.500) +
    p('M118 98H128V139H118z', '#ffd98a') +
    l('M5 27V6H20L104 92', '#e0ad45', 3) + l('M20 6V38M48 35V66M76 63V94M104 92V122', '#e0ad45', 2.200); };

export const publico = () => fila(24, 20, 68, 48, .82, [1, 6, 10, 17, 21], 5) + fila(20, 46, 80, 82, 1.020, [0, 4, 9, 13, 18], 1);
