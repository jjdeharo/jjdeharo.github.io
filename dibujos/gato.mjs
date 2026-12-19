// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// El gato del tejado y de las aulas (80 × 62, los pies en y = 0 y en el centro). Son dos dibujos: sentado, de frente y con la
// cola y los ojos aparte para moverlos, y andando, de perfil hacia la derecha, con las patas por separado para que se muevan
// de dos en dos. El segundo es el que cambia de postura (ADR 15): cada pieza lleva en data-p sus cuatro formas, con los mismos
// puntos, y web.js pasa de una a otra. 0, andando; 1, sentado de perfil; 2, sentado de frente, igual que el otro dibujo
// visto en un espejo; 3, lo mismo con la cabeza y la cola hacia el otro lado, para levantarse en sentido contrario.
import { c, p, l } from './piezas.mjs';

const GATO = '#3a3240', OJO = '#ffe08a', HOCICO = '#b98088';
const num = (d) => d.replace(/-?\d*\.?\d+/g, (n) => ' ' + Number(n).toFixed(1).replace(/\.0$/, '')).replace(/ +/g, ' ');
// una elipse con cuatro curvas
const elipse = (x, y, a, b = a) => { const k = .5523; return num(`M${x + a} ${y}C${x + a} ${y + b * k} ${x + a * k} ${y + b} ${x} ${y + b}C${x - a * k} ${y + b} ${x - a} ${y + b * k} ${x - a} ${y}` +
  `C${x - a} ${y - b * k} ${x - a * k} ${y - b} ${x} ${y - b}C${x + a * k} ${y - b} ${x + a} ${y - b * k} ${x + a} ${y}z`); };
// lleva una forma a otro sitio y otro tamaño, desde el punto (ox, oy)
const lleva = (d, ox, oy, x, y, ex = 1, ey = ex) => { let i = 0; return num(d.replace(/-?\d*\.?\d+/g, (n) => ' ' + (i++ % 2 ? y + (n - oy) * ey : x + (n - ox) * ex))); };
const espejo = (d) => lleva(d, 0, 0, 0, 0, -1, 1);
const posturas = (...d) => { const f = d.map(num); if (f.length < 4) f.push(f[2]); return [f[0], `data-p="${f.join('|')}"`]; };
const pieza = (color, ...d) => { const [a, extra] = posturas(...d); return p(a, color, extra); };
const trazo = (ancho, ...d) => { const [a, extra] = posturas(...d); return l(a, GATO, ancho, extra); };
const pata = (clase, ...d) => `<g class="pata ${clase}">${trazo(4.5, ...d)}</g>`;

const COLA = 'M15-4Q32-2 30-18Q29-26 34-28', OREJA_1 = 'M-15-42L-14-56L-5-48z', OREJA_2 = 'M-2-49L8-55L8-41z';
// de perfil: la frente baja hasta un hocico corto y romo, con la barbilla debajo
const MORRO = 'M23-37C26-36 27.2-33 29.2-31.2C30.6-30.4 30.6-29 29.7-28.4C30-26 28-23.600 25-23.200C22-22.800 20-23 18-24z';

export const gato = `<svg class="gato" viewBox="-40 -62 80 62" aria-hidden="true">` +
  `<g class="sentado">` + p('M-16 0C-17-19-9-30 0-32C9-30 17-19 16 0z', GATO) + c(-4, -38, 12, GATO) + p(OREJA_1 + OREJA_2, GATO) +
  `<g class="cola">` + l(COLA, GATO, 6) + '</g>' + `<g class="ojos">` + c(-8, -39, 1.800, OJO) + c(0, -39, 1.800, OJO) + '</g></g>' +
  `<g class="andando">` +
  trazo(6, 'M-13-21Q-26-21-26-33Q-26-42-20-45', 'M-11-4Q-27-1-30-12Q-32-20-35-20', espejo(COLA), COLA) +
  pata('pa', 'M-12-15L-12-2', 'M-7-5L1-2.5', 'M-6-5L-6-3') + pata('pb', 'M-6-14L-6-2', 'M-9-5L3-2.5', 'M-4-5L-4-3') +
  pata('pb', 'M6-14L6-2', 'M7-14L8-2', 'M4-6L4-3') + pata('pa', 'M12-14L12-2', 'M10-14L11.500-2', 'M6-6L6-3') +
  // el cuerpo: del pecho al lomo, la grupa y el vientre
  pieza(GATO, 'M14-11C19-15 18-25 11-26C4-27-5-26.500-12-26C-19-25-19-15-15-11C-8-9 5-9 14-11z',
    'M12-1C16-12 17-27 9-33C2-34-7-28-12-18C-17-10-18 0-12 0C-4 0 6 0 12-1z',
    'M16 0C17-19 9-30 0-32C-4.500-31-8.600-27.800-11.600-22.800C-14.500-17.800-16.500-9.500-16 0C-8 0 8 0 16 0z') +
  // el cuello
  pieza(GATO, 'M3-25.500L12-34L23-25L16.500-15z', 'M0-30L1-39L14-34L14-22z', 'M-5-27L-2-33L9-33L6-27z', 'M-6-27L-9-33L2-33L5-27z') +
  // las orejas: la de allá y la de acá
  pieza(GATO, 'M25-34L25-44L17.500-37z', 'M15.500-44L16-55.500L7.500-48z', espejo(OREJA_1), 'M8-41L8-55L-2-49z') +
  pieza(GATO, 'M20-37L14.500-45L10.800-31z', 'M9-48L3-56L-1-42z', espejo(OREJA_2), 'M-5-48L-14-56L-15-42z') +
  pieza(GATO, elipse(19, -30, 9, 8.2), elipse(8, -40, 10.2, 9.4), elipse(4, -38, 12), elipse(-4, -38, 12)) +
  pieza(GATO, MORRO, lleva(MORRO, 19, -30, 8, -40, 1.13), lleva(MORRO, 25, -30, 6, -36, .6), lleva(MORRO, 25, -30, -6, -36, .6)) +
  pieza(HOCICO, elipse(29.7, -30.2, .9, .8), elipse(20.1, -40.2, 1, .9), elipse(8, -36, 0), elipse(-4, -36, 0)) +
  // los ojos: el que se ve de perfil y el que aparece al girarse
  pieza(OJO, elipse(23.5, -31.6, 1.6), elipse(13.1, -41.8, 1.7), elipse(0, -39, 1.8), elipse(-8, -39, 1.8)) +
  pieza(OJO, elipse(26.5, -32, 0), elipse(16.500, -41.500, 0), elipse(8, -39, 1.8), elipse(0, -39, 1.8)) +
  '</g></svg>';
