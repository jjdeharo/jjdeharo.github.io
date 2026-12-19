// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// La conserjería (400 × 250), donde salen los resultados del buscador: el tablero con la llave de cada aula, el casillero,
// el fichero y el conserje en su mostrador, con una llave en la mano.
import { r, c, e, p, l, g, TINTA, PIEL, PELO, sala, lampara, persona } from './piezas.mjs';

// Una llave colgada de su gancho, con la etiqueta del color de su aula
const llave = (x, y, color, giro) => c(x, y, 1.8, '#8c5a34') +
  g(`translate(${x} ${y}) rotate(${giro})`, c(0, 5, 3.2, 'none', 'stroke="#8a8f9e" stroke-width="1.900"') + l('M0 8V17M0 13H3.500M0 16.500H3', '#8a8f9e', 1.900) + r(-8, 5, 6, 10, color, 1.500));
const COLORES = ['#e09a1f', '#4b3f83', '#3f9d76', '#e2683f', '#3f7fd0', '#6da33a', '#d9637c', '#555bb5', '#a8476e', '#8f7bd6', '#2f6d7a', '#2f9ba3', '#8c5733', '#c98a4a', '#c4472f'];
const GIROS = [3, -4, 0, 5, -2, -5, 2, 4, -3, 0, 4, -2, 5, -4, 1];
const tablero = g('translate(-16 -6)', r(98, 30, 112, 94, '#8c5a34', 4) + r(104, 36, 100, 82, '#d9a865', 2) +
  COLORES.map((col, i) => (i === 7 ? c(116 + (i % 5) * 19, 44 + Math.floor(i / 5) * 26, 1.8, '#8c5a34') : llave(116 + (i % 5) * 19, 44 + Math.floor(i / 5) * 26, col, GIROS[i]))).join(''));

// El casillero del correo, con sobres y papeles en casi todos los huecos
const casilla = (x, y, que) => r(x, y, 29, 20, '#6d4630') + ({
  sobre: g(`translate(${x + 4} ${y + 7})`, r(0, 0, 21, 13, '#fffdf4', 1) + l('M1 1L10.500 7.500L20 1', '#c3cad6', 1.300)),
  papeles: r(x + 3, y + 16, 22, 4, '#fffdf4') + r(x + 5, y + 12.5, 20, 3.5, '#bfe4f6') + r(x + 3, y + 9.5, 21, 3, '#ffe08a'),
  carpeta: r(x + 4, y + 5, 5, 15, '#e2574c', 1) + r(x + 10, y + 3, 6, 17, '#3f7fd0', 1) + r(x + 17, y + 6, 5, 14, '#3fa66b', 1),
  azul: g(`translate(${x + 4} ${y + 8})`, r(0, 0, 21, 12, '#a9cdf2', 1) + l('M1 1L10.500 7L20 1', '#5d8fc9', 1.300)),
}[que] || '');
const HUECOS = ['sobre', 'carpeta', '', 'papeles', '', 'azul', 'papeles', 'sobre', 'carpeta'];
const casillero = r(284, 30, 104, 78, '#8c5a34', 3) + HUECOS.map((que, i) => casilla(289 + (i % 3) * 32.5, 35 + Math.floor(i / 3) * 24, que)).join('');

// El fichero, con un cajón abierto
const cajon = (y) => r(328, y, 56, 24, '#c99659', 2) + r(346, y + 5, 20, 7, '#fffdf4', 1) + r(349, y + 15, 14, 3.5, '#6d4630', 1.700);
const fichero = r(322, 128, 68, 98, '#94602f', 3) + cajon(133) + cajon(193) +
  r(328, 162, 56, 26, '#4f3220', 2) + [['#4c9f70', 334], ['#e2574c', 350], ['#3f7fd0', 365]].map(([col, x]) => r(x, 157, 13, 7, col, 1.500)).join('') + r(332, 162, 48, 10, '#fffdf4', 1) +
  r(324, 168, 64, 25, '#d9a865', 2) + r(345, 173, 22, 7, '#fffdf4', 1) + r(348, 184, 16, 4, '#6d4630', 2);

const mostrador = r(86, 176, 218, 50, '#a8663a') + [94, 148, 202, 256].map((x, i) => r(x, 185, [46, 46, 46, 40][i], 33, '#bd7a49', 2)).join('') +
  r(78, 168, 234, 10, '#e7b777', 3) + r(86, 178, 218, 4, 'rgba(0,0,0,.14)');
// El timbre de llamar, el libro de registro con su bolígrafo y el teléfono
const encima = g('translate(116 168)', p('M-13-3A13 12 0 0 1 13-3z', '#f2b632') + r(-15, -4, 30, 4, '#5b6273', 1.500) + r(-1.500, -18, 3, 4, '#5b6273') + e(0, -18, 4, 2, '#5b6273') + l('M-7-8Q-5-12-1-12.500', '#fff3c4', 1.800)) +
  g('translate(166 168)', p('M0-2Q-10-8-25-5V-1H25V-5Q10-8 0-2z', '#fffdf4') + l('M-20-4.500Q-10-6.500-4-3M20-4.500Q10-6.500 4-3', '#aeb8cc', 1.200) + l('M14-8L24-12', '#e2574c', 2.200)) +
  g('translate(280 168)', p('M-15 0L-11-12H11L15 0z', TINTA) + r(-18, -18, 36, 7, TINTA, 3.500) + [0, 1, 2].map((i) => [0, 1].map((k) => r(-6 + i * 5, -9 + k * 4, 3, 2.500, '#bfe4f6', .5)).join('')).join(''));

export const conserjeria = () =>
  sala('#ecd9ae', '#a9c9b4', '#b07f52') + lampara(246, 2) + tablero + casillero + fichero +
  persona({ x: 243, y: 222, esc: 1.17, piel: PIEL.clara, pelo: PELO.cano, peinado: 'corto', ropa: '#3b5b92', mira: -1, gafas: true,
    bi: [-34, -78, -32, -104], bd: [28, -64, 16, -57],
    // la corbata, el bolsillo y la llave que acaba de descolgar, con la etiqueta del aula que falta en el tablero
    sobre: p('M-4-88H4L0-82z', '#fffdf4') + p('M-2-83H2L3-66L0-62L-3-66z', '#e2574c') + r(6, -76, 8, 7, '#2f4a7d', 1) +
      g('translate(-32 -110)', c(0, -4, 5, 'none', 'stroke="#6f7585" stroke-width="2.800"') + l('M0-9V-25M0-24H-6M0-18H-5', '#6f7585', 2.800) + r(4, -6, 9, 14, '#555bb5', 2)) }) +
  mostrador + encima;
