// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// El vestíbulo (400 × 250), adonde se entra por la puerta verde de la fachada y donde está todo: el banco, la vitrina de los
// trofeos, el directorio con una flecha para cada planta y la escalera que sube a las aulas. La puerta, vista desde dentro, está en web.js con la de las aulas.
import { r, c, e, p, l, g, TINTA, PIEL, PELO, persona } from './piezas.mjs';

const COLORES = ['#e2574c', '#f2b632', '#3f7fd0', '#3fa66b', '#8a5cc2', '#ff9d7e'];
// La guirnalda, de lado a lado sobre la vitrina
const guirnalda = l('M62 12Q164 46 266 12', '#8a7a5c', 1.600) +
  Array.from({ length: 11 }, (_, i) => { const t = (i + .5) / 11, x = 62 + 204 * t, y = 12 + 68 * t * (1 - t); return g(`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${((.5 - t) * 34).toFixed(0)})`, p(`M-7 0H7L0 ${[15, 17, 14, 16][i % 4]}z`, COLORES[i % 6])); }).join('');

const copa = (x, y, s, col = '#f2b632') => g(`translate(${x} ${y}) scale(${s})`, l('M-9-25Q-17-25-15-17T-6-12M9-25Q17-25 15-17T6-12', col, 2.600) + p('M-10-28H10Q10-11 0-9Q-10-11-10-28z', col) + r(-1.800, -10, 3.600, 6, col) + r(-8, -5, 16, 5, '#6d4630', 1) + l('M-5-24Q-5-16-2-14', '#fff3c4', 1.800));
const vitrina = r(160, 78, 100, 148, '#8c5a34', 3) + r(166, 84, 88, 112, '#d3ebf3') + r(166, 119, 88, 4, '#b98549') + r(166, 157, 88, 4, '#b98549') +
  copa(187, 119, 1.1) + copa(232, 119, .9, '#c3cad6') +
  // medallas, un balón y una foto del equipo
  g('translate(178 124)', p('M0 0L5 13L10 0z', '#e2574c') + c(5, 18, 6, '#f2b632') + c(5, 18, 3.500, '#fff3c4')) + g('translate(194 124)', p('M0 0L5 11L10 0z', '#3f7fd0') + c(5, 16, 6, '#c3cad6') + c(5, 16, 3.500, '#eef2f6')) +
  g('translate(232 146)', c(0, 0, 11, '#e8823a') + l('M-11 0H11M0-11V11M-8-8Q-2 0-8 8M8-8Q2 0 8 8', '#8a4520', 1.300)) +
  g('translate(169.500 167) scale(.9)', r(0, 0, 40, 28, '#6d4630', 1) + r(3, 3, 34, 22, '#bfe4f6') + r(3, 18, 34, 7, '#6fb35c') + [['#b97a52', 9], ['#f6cfae', 17], ['#7c4d35', 25], ['#e3ab80', 32]].map(([col, x]) => c(x, 11, 2.800, col) + r(x - 3.200, 14, 6.400, 7, '#e2574c', 1.500)).join('')) +
  copa(232, 193, .95) + l('M210 84V196', '#8c5a34', 3) + p('M172 84H186L170 112V88z', '#fff', 'opacity=".45"') + p('M226 84H234L212 122V108z', '#fff', 'opacity=".35"') +
  r(166, 200, 42.500, 21, '#a8663a', 1) + r(211.500, 200, 42.500, 21, '#a8663a', 1) + c(204.500, 210, 1.800, '#f2b632') + c(215.500, 210, 1.800, '#f2b632');

// El directorio: una fila por planta, con los colores de sus aulas y la flecha hacia la escalera
const directorio = r(272, 50, 52, 64, TINTA, 3) + r(276, 56, 44, 54, '#fffdf4', 1) +
  [['#ffd27a', '#4b3f83', '#9fdcc0'], ['#a9cdf2', '#c5e3a1', '#555bb5'], ['#c9bdf0', '#2f6d7a', '#8c5733']].map((f, i) => f.map((col, k) => r(280 + k * 8.500, 61 + i * 16, 6.500, 9, col, 1)).join('') + l(`M308 ${65.5 + i * 16}h8m-3.500-3.500l3.500 3.500l-3.500 3.500`, TINTA, 1.800)).join('');

// La escalera: siete peldaños hasta el borde, con su zanca, la alfombra y el pasamanos
const PASO = 18, ALTO = 14, X0 = 274;
const peldanos = Array.from({ length: 7 }, (_, i) => [X0 + i * PASO, 226 - (i + 1) * ALTO]);
const escalera = p(`M${X0} 226${peldanos.map(([x, y]) => `L${x} ${y}H${x + PASO}`).join('')}V226z`, '#d8b98c') + p(`M${X0 + 22} 226L400 128V226z`, '#c3a070') +
  peldanos.map(([x, y]) => r(x - 2, y, PASO + 2, 4, '#f4e6cb', 1) + r(x, y + 4, 2, ALTO - 4, 'rgba(0,0,0,.1)')).join('');
const barandilla = peldanos.map(([x, y]) => l(`M${x + 9} ${y}V${y - 34}`, '#6d4630', 2.200)).join('') + l(`M${X0 + 3} 178L${X0 + 9} 176L400 ${176 - 98}`, '#8c5a34', 5) + r(X0 - 3, 174, 7, 52, '#8c5a34', 1) + c(X0 + .5, 171, 5.500, '#b98549');

// Las mochilas
const mochila = (x, y, col) => g(`translate(${x} ${y})`, r(-9, -14, 19, 28, col, 7) + r(-7, 0, 12, 10, 'rgba(0,0,0,.16)', 3));

const banco = r(76, 160, 70, 8, '#b98549', 2) + r(76, 174, 70, 8, '#b98549', 2) + r(80, 160, 5, 66, '#6d4630') + r(137, 160, 5, 66, '#6d4630') + r(72, 190, 78, 8, '#d39a5c', 2);

export const vestibulo = () =>
  // pared crema, zócalo de azulejo y suelo de barro
  r(0, 0, 400, 250, '#f4ead2') + r(0, 160, 400, 66, '#6fae86') + r(0, 157, 400, 5, '#2f7f4f') + r(0, 226, 400, 24, '#c77f58') + r(0, 226, 400, 3, 'rgba(0,0,0,.14)') +
  guirnalda + vitrina + directorio +
  // el reloj, encima del banco
  c(112, 76, 22, TINTA) + c(112, 76, 18, '#fff') + l('M112 76V64M112 76L103 80', TINTA, 2.800) + c(112, 76, 2.200, '#e2574c') +
  banco +
  persona({ x: 100, y: 226, esc: .98, piel: PIEL.oscura, pelo: PELO.negro, peinado: 'rizado', ropa: '#f2b632', pantalon: '#2f4a7d', sentada: 'frente', bi: [-24, -64, -8, -58], bd: [24, -64, 8, -58],
    sobre: p('M0-52Q-8-57-17-54V-70Q-8-73 0-68z', '#3f7fd0') + p('M0-52Q8-57 17-54V-70Q8-73 0-68z', '#5b95dc') + l('M0-68V-52', '#2f4a7d', 1.400) }) +
  mochila(134, 178, '#e2574c') +
  escalera + mochila(361, 74, '#3fa66b') +
  persona({ x: 374, y: 142, esc: .98, piel: PIEL.clara, pelo: PELO.pelirrojo, peinado: 'coleta', ropa: '#8a5cc2', pantalon: '#33415f', mira: 1, bi: [-20, -62, -12, -50], bd: [28, -74, 36, -58] }) +
  barandilla;
