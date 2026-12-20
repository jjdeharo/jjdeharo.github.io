// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// La caja de cartón del vestíbulo, donde vive el gato (ADR 28). Va en dos piezas, y entre ellas, el gato: la de detrás (el interior y
// las solapas de los lados) y la de delante, con su nombre escrito a mano. Está a la escala del gato (1 unidad = 1 de gato.mjs),
// con el suelo en y = 0 y el centro en x = 0.
import { p, r, l, g } from './piezas.mjs';

// Cada letra, en un hueco de 6 × 9, a trazos, como con un rotulador; ninguna queda del todo recta
const LETRAS = {
  S: 'M5.500 1.200Q3-.8 1 1.500Q.2 3.600 3 4.300Q6 5 5.300 7.300Q3.600 9.800.3 8', C: 'M5.600 1.500Q2.500-1 .8 3.200Q0 8.200 3 8.900Q4.700 9 5.700 7.600', H: 'M.6.2L.8 9M5.300 0L5.500 8.900M.7 4.700L5.400 4.300',
  R: 'M.8 9L.6.300Q5.600-.6 5.300 2.500Q5 4.700.8 4.800L5.700 9', O: 'M3 .2Q-.2.6.2 4.800Q.7 9.200 3.200 9Q6.200 8.600 5.800 4.300Q5.400 0 3 .2', D: 'M.7.2L.8 8.900Q6 8.800 5.700 4.200Q5.200.1.7.2', I: 'M1.600 0L1.700 9',
  N: 'M.6 9L.7.200L5.300 8.800L5.500 0', G: 'M5.500 1.600Q2.600-1 .8 3Q-.2 8 2.700 8.900Q5.500 9 5.600 5.400L3.500 5.300', E: 'M5.300.1L.8.300L.7 8.900L5.600 8.600M.8 4.500L4.600 4.300',
};
const ANCHO = { I: 3.400 }, GIRO = [-3, 2, -1, 3, -2, 2, 0, -2, 3, -1, 2], SUBE = [0, .6, -.3, .3, .5, -.4, .2, -.2, .5, 0, .4];
let x = 0;
const letras = [...'SCHRODINGER'].map((n, i) => { const t = g(`translate(${x.toFixed(1)} ${SUBE[i]}) rotate(${GIRO[i]})`, l(LETRAS[n] + (i === 4 ? 'M1.700-2.400L1.800-2.300M4.300-2.600L4.400-2.500' : ''), '#4a2f1b', 1.500)); x += (ANCHO[n] || 6) + 1.700; return t; }).join('');
const nombre = g(`translate(${(-(x - 1.7) / 2).toFixed(1)} -20) rotate(-1.500)`, letras);

export const cajaDetras = p('M-45-40L-39-47H39L45-40z', '#8f6436') + p('M-45-40L-39-47L-51-56L-60-47z', '#d9ae74') + p('M45-40L39-47L51-56L60-47z', '#d9ae74') + p('M-45-40L-60-47L-59-45L-45-37z', '#a8763f') + p('M45-40L60-47L59-45L45-37z', '#a8763f');
export const cajaDelante = r(-45, -40, 90, 40, '#c8975a') + r(-45, -3, 90, 3, 'rgba(0,0,0,.12)') +
  // la solapa de delante, doblada hacia fuera, con su sombra
  p('M-45-40H45L47-28H-47z', 'rgba(0,0,0,.16)') + p('M-45-40H45L47-30H-47z', '#e0b880') + nombre;
