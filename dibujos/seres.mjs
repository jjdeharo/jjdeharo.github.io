// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// Un animal en cada aula (ADR 43). Cada dibujo está en su sitio del aula (400 × 250) y lleva su caja, que dentro del aula se
// puede pulsar para abrir su ficha: web.js la lee de data-caja y pone encima el mismo dibujo, en un enlace.
import { r, c, e, p, l, g } from './piezas.mjs';

const n = (v) => +v.toFixed(2);
// Lo que se mueve dentro del aula (en la fachada está quieto): cada pieza lleva su clase, y su movimiento está en estilos.css. Gira y se
// estira alrededor de su punto 0,0; `eje` pone ese punto donde haga falta (la base de una cola o de un ala)
const vive = (clase, dentro, estilo = '') => `<g class="ser-${clase}"${estilo ? ` style="${estilo}"` : ''}>${dentro}</g>`;
const eje = (clase, x, y, dentro) => g(`translate(${x} ${y})`, vive(clase, g(`translate(${-x} ${-y})`, dentro)));
const oculto = (clase, dentro) => `<g class="ser-${clase}" opacity="0">${dentro}</g>`; // solo se ve en algún momento del movimiento
const lados = (dibuja) => dibuja(1) + dibuja(-1); // lo que se repite a los dos lados del cuerpo

// Procesionaria: la fila anda por el canto de la pizarra, cada una con la cabeza pegada a la de delante
const oruga = (x, i) => g(`translate(${x} 24.400) scale(1.36)`, vive('ondula',
  l('M-6 2v1.8M-3 2.300v1.700M0 2.300v1.700M3 2.300v1.700M6 2v1.800', '#2b2430', .9) +
  l('M-7-1l-1.500-2.600M-4.500-2l-1-2.800M-1.500-2.400l-.6-2.800M1.500-2.400l.4-2.800M4.500-2l1-2.700M-6 1.500l-1.600 1.800M6.500 1l1.400 1.900', '#f4ead6', .55) +
  p('M-8.600 .4Q-8.600-2.600-5.600-2.600H5.800Q8.200-2.600 8.200 .3T5.800 2.900H-5.600Q-8.600 2.900-8.600 .4z', '#574b45') + p('M-8.200 1.500H7.900Q7 2.900 5.800 2.900H-5.600Q-7.600 2.900-8.200 1.500z', '#b9a894') +
  [-6, -3.500, -1, 1.500, 4, 6.300].map((k) => e(k, -1.500, 1, 1.100, '#d9772b')).join('') + c(9, .2, 2.500, '#1f1a1c') + c(9.900, -.4, .5, '#fff'), `--r:${n(1 - i * .09)}s`));
// Al andar, la primera se va por la derecha y entra otra por detrás: la fila no se acaba
const procesionaria = vive('fila', oculto('llega', oruga(68.700, 0)) + [1, 2, 3, 4].map((i) => oruga(n(68.700 + i * 25.300), i)).join('') + vive('sale', oruga(195.200, 5)));

// Cigarra: de espaldas, con las alas transparentes cerradas en tejado, agarrada al marco de la pantalla
const cigarra = g('translate(305 104) rotate(4) scale(.56)', oculto('sonido', [-1, 1].map((s) => l(`M${s * 28} 2Q${s * 34} 12 ${s * 28} 22M${s * 35}-4Q${s * 44} 12 ${s * 35} 28`, '#f2b632', 2.600)).join('')) + vive('vibra',
  l('M-9-12L-17-19L-16-25M9-12L17-19L16-25M-9-2L-19-3L-22 4M9-2L19-3L22 4M-7 6L-16 12L-17 20M7 6L16 12L17 20', '#4d443c', 2) +
  p('M-9-8Q-12 14-4 30Q0 36 4 30Q12 14 9-8z', '#7d6f5f') + l('M-7 6H7M-7 12H7M-6 18H6M-5 24H5', '#4d443c', 1.400) +
  lados((s) => p(`M${s * 7}-9Q${s * 19}-6 ${s * 18} 14Q${s * 16} 36 ${s * 7} 44Q${s * 1} 30 ${s * 2} 2z`, '#e9f0ee', 'opacity=".72"') +
    l(`M${s * 7}-9Q${s * 19}-6 ${s * 18} 14Q${s * 16} 36 ${s * 7} 44Q${s * 1} 30 ${s * 2} 2M${s * 7}-7Q${s * 11} 12 ${s * 7} 42M${s * 9} 4L${s * 17} 10M${s * 9.500} 14L${s * 17} 22M${s * 9} 24L${s * 14} 33M${s * 8} 16L${s * 3} 22`, '#5b5046', 1.100) +
    [[13.500, 9], [14, 19], [11.500, 29], [15, 13]].map(([x, y]) => c(s * x, y, 1.300, '#3a322c')).join('')) +
  p('M-11-20Q0-26 11-20L10-6Q0 2-10-6z', '#a39280') + p('M-6-20L-4-9L0-13L4-9L6-20z', '#5b5046') + p('M-13-21Q-12-28 0-29Q12-28 13-21Q0-17-13-21z', '#8c7d6c') +
  c(-13, -23.500, 3.600, '#33292a') + c(13, -23.500, 3.600, '#33292a') + c(-14, -24.500, 1, '#fff') + c(12, -24.500, 1, '#fff') + c(0, -25, .9, '#e2574c') + c(-2.600, -23.500, .9, '#e2574c') + c(2.600, -23.500, .9, '#e2574c') + l('M-6-28L-9-33M6-28L9-33', '#33292a', 1)));

// Chinches rojas: el grupo, sobre la mesa del equipo
const chinche = (x, y, a, s = .5, d = 18, t = 9, r0 = 1) => g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, vive('anda',
  vive('patas', l('M-5-6L-12-11M5-6L12-11M-6 0L-14 0M6 0L14 0M-6 5L-12 12M6 5L12 12', '#1f1a1c', 1.700)) + l('M-2-13L-6-20L-5-24M2-13L6-20L5-24', '#1f1a1c', 1.700) +
  p('M0-13Q8-10 8.500 3Q8 14 0 17Q-8 14-8.500 3Q-8-10 0-13z', '#e8482f') + e(0, -13, 3.400, 3, '#1f1a1c') + r(-4.600, -9.600, 9.200, 3.200, '#1f1a1c', 1) + p('M-4.500-4.500H4.500L0 3z', '#1f1a1c') +
  c(-4.300, 4.600, 2.500, '#1f1a1c') + c(4.300, 4.600, 2.500, '#1f1a1c') + c(-5.500, -2, .9, '#1f1a1c') + c(5.500, -2, .9, '#1f1a1c') + p('M0 6L6 11Q4 16 0 17Q-4 16-6 11z', '#1f1a1c'), `--d:${-d}px;--t:${t}s;--r:${r0}s`));
const chinches = chinche(254, 200, 62, .46, 10, 9, 1) + chinche(265.500, 190.500, -24, .5, 9, 11, 2.200) + chinche(278, 200.500, 76, .46, 7, 10, 1.500) + chinche(283, 187.500, 42, .46, 10, 12, 3) + chinche(267, 206, 80, .3, 14, 8, 2.600) + chinche(297, 195, -66, .38, 14, 9.500, 4);

// Avispa alfarera, con las celdas de barro de su nido pegadas a la pared
const celda = (x, y, a) => g(`translate(${x} ${y}) rotate(${a})`, p('M-5-9Q0-13 5-9Q8 0 5 9Q0 13-5 9Q-8 0-5-9z', '#a5794f') + p('M1-11.500Q4-11 5-9Q8 0 5 9Q3 11.500 0 11.800Q5 0 1-11.500z', '#8a6240') + l('M-5.800-5Q0-2.500 5.800-5M-6.500 0Q0 2.500 6.500 0M-5.800 5Q0 7.500 5.800 5', '#7a5436', 1));
const avispa = celda(170, 34, 8) + celda(182, 38, -10) + celda(175, 53, 82) + e(170.500, 24.500, 3, 1.900, '#3d2a1e', 'transform="rotate(8 170.500 24.500)"') +
  g('translate(180 72) rotate(-12) scale(.62)', vive('al-nido',
    l('M-2 4L-8 12L-14 13M2 4L4 13L0 18M6 3L14 10L15 17M-4 3L-13 6L-18 13', '#b4512c', 1.700) + l('M-15-3Q-23-8-27 0M-15-2Q-22-4-24 5', '#1f1a1c', 1.300) +
    e(-13, 0, 4.200, 4.800, '#1f1a1c') + c(-14.500, -1, 1.200, '#8a97ab') + p('M-10-4Q-2-8 6-4Q9 1 4 5Q-4 7-9 4z', '#1f1a1c') + l('M-8-3.500L-7 3M5-3.500L6-.5', '#f2c23a', 1.900) +
    l('M6 1Q12-2.500 18.500-.500', '#1f1a1c', 1.900) + l('M8-.200Q10-1 12-1.200', '#f2c23a', 1.500) + p('M17-2Q24-8 32-3Q36 1 36 3Q28 7 21 4Q17 2 17-2z', '#1f1a1c') + l('M22-4.800Q21 0 23.500 4.500M27-5.300Q26 0 28 5M31.500-3.200Q31 1 32 4', '#d9572b', 1.700) +
    vive('ala-quieta', p('M-3-5Q10-19 29-19Q26-11 3-4z', '#c98f3f', 'opacity=".85"') + l('M-1-6Q12-16 27-18', '#8a5a24', .9)) +
    oculto('ala-vuela', eje('aletea', 0, -5, p('M-3-4Q-4-26 8-33Q18-20 4-4z', '#c98f3f', 'opacity=".8"') + p('M1-4Q8-24 22-27Q24-14 6-4z', '#dba75a', 'opacity=".7"')))));

// Caracol común, por el marco de la pizarra. La concha es una espiral: cada vuelta crece en la misma proporción
const espiral = (() => { let d = ''; for (let i = 0; i <= 60; i++) { const t = i / 60 * Math.PI * 5, R = 1.050 * Math.exp(t * .148); d += `${i ? 'L' : 'M'}${n(R * Math.cos(t + .4))} ${n(R * Math.sin(t + .4))}`; } return d; })();
// Al llegar al final de su paseo baja por detrás de la pizarra y vuelve a subir más atrás: el recuadro es lo que se ve por encima de ella
const caracol = `<svg x="90" y="-12" width="170" height="34" viewBox="90 -12 170 34">${g('translate(196 21.800) scale(-.88 .88)', vive('pasea',
  p('M-19 0Q-12-4.500-4-4H8Q13-5 13.500-10Q14-14 18-13.500Q21.500-13 21-8Q20 0 12 0z', '#c9b08c') + p('M-19 0Q-12-2 0-1.500Q12-1 19.500-4Q17 0 12 0z', '#a88f6c') + l('M20.500-8L23.500-7', '#a88f6c', 1.300) + eje('cuernos', 18, -11, l('M17-13L16.500-20M20-12L22.500-18.500', '#a88f6c', 1.300) + c(16.500, -20.500, 1.100, '#2b2430') + c(22.700, -19, 1.100, '#2b2430')) +
  g('translate(-2.500 -12.200)', c(0, 0, 11, '#a4703c') + p('M4 10.200Q11 8 11 0Q13 6 10.500 10.500Q7 11.500 4 10.200z', '#8a5a2e') + l(espiral, '#5f3a1c', 1.500) + l('M-8.600-3L-6.400-2.300M-6-6.900L-4.500-5.200M-1-9.100L-.8-6.800M4.400-8L3.300-6M8.300-3.600L6.300-2.800M-8.700 2.500L-6.500 2M-6 6.800L-4.500 5.200', '#e0b981', 1.100))))}</svg>`;

// Moscas del vinagre, en su frasco de cría
const mosca = (x, y, a, s, vuelo) => vive('revolotea', g(`translate(${x} ${y}) rotate(${a}) scale(${s})`,
  l('M-3-2L-8-5M3-2L8-5M-3 1L-8 3M3 1L8 3M-2 4L-6 9M2 4L6 9', '#7a5436', 1.100) + e(0, 6, 3.200, 5, '#d9a35c') + l('M-2.800 4.500H2.800M-3 7H3', '#6b4427', 1.100) + p('M-2.600 9Q0 12.500 2.600 9z', '#3d2a1e') +
  e(-3.400, 6, 2.500, 8, '#fff', 'opacity=".75" transform="rotate(14 -3.400 6)"') + e(3.400, 6, 2.500, 8, '#fff', 'opacity=".75" transform="rotate(-14 3.400 6)"') + e(0, -1, 3.400, 3.600, '#c98b4a') + c(0, -5.500, 2.700, '#d9a35c') + e(-2.500, -5.800, 1.700, 2.100, '#d8261c') + e(2.500, -5.800, 1.700, 2.100, '#d8261c')), vuelo);
const moscas = g('translate(281 176)', p('M-7-40H7V-31Q14-27 14-19V-3Q14 0 11 0H-11Q-14 0-14-3V-19Q-14-27-7-31z', '#fff', 'opacity=".72"') + p('M-14-9H14V-3Q14 0 11 0H-11Q-14 0-14-3z', '#e3b45e') + e(0, -9, 14, 1.600, '#f0cb82') +
  p('M-7.500-38Q-9-46-3-46Q0-49 4-46Q9-45 7.500-38z', '#fff') + l('M-4-43Q-1-41 0-44M2-42Q5-41 5-44', '#cdd5e2', 1)) + mosca(275, 155, 24, .5, '--x:5px;--y:6px;--t:7s;--r:1s') + mosca(287, 161, -58, .46, '--x:-5px;--y:5px;--t:9s;--r:2.500s') + mosca(281, 141, 170, .42, '--x:3px;--y:-6px;--t:8s;--r:4s') + l('M270.500 150V166', '#fff', 1.600);

// Urraca, encima del tablero, mirando la estrella
const urraca = g('translate(211 22) scale(.84)', vive('salta',
  l('M-1-6L-2 0M3-6L4 0M-4 0H0M2 0H7', '#1f1a1c', 1.400) + eje('cola', -5, -9, p('M-6-12L-33-3.500Q-36-2-33-1.500L-28-2L-4-7z', '#1b3f4a') + p('M-8-12L-30-4.800L-4-9z', '#2f6d6a')) +
  p('M-9-11Q-6-18 3-19Q11-20 12-13Q11-5 1-4.500Q-6-5-9-11z', '#fdfdfb') + p('M2-19Q5-25 11-24.500Q17-24 17.500-19.500Q17-14 12-12Q7-10 4-14z', '#17171f') + p('M16.500-21.500L25-17.500Q21-15.500 16.500-17z', '#2b2b33') + c(13.500, -20.500, 1, '#fff') + c(13.700, -20.400, .55, '#17171f') +
  p('M4-17Q-4-19-10-13Q-16-9-19-7.500Q-9-6-1-9Q4-12 4-17z', '#1d3b7a') + p('M4-17Q0-18.500-4-17Q-2-13 3-13.500z', '#fdfdfb') + l('M-16-8Q-8-8-2-11', '#3f7fd0', 1)));

// Abejas, en un cuadro de colmena colgado de la pared
const abeja = (x, y, a, s = .5, clase = 'tiembla', r0 = 1) => g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, vive(clase,
  l('M-4-2L-9-5M4-2L9-5M-4 1L-10 2M4 1L10 2M-3 4L-8 9M3 4L8 9M-1.500-9L-4-13M1.500-9L4-13', '#3d2a1e', 1.200) + p('M-4.200 3Q-5.500 10 0 15Q5.500 10 4.200 3z', '#e0982b') + l('M-4.500 6H4.500M-4.300 9H4.300M-2.800 12H2.800', '#3d2a1e', 1.700) +
  e(-6, 6, 2.900, 7.500, '#fff', 'opacity=".78" transform="rotate(24 -6 6)"') + e(6, 6, 2.900, 7.500, '#fff', 'opacity=".78" transform="rotate(-24 6 6)"') + e(0, 0, 4.600, 4.400, '#8a5a24') + e(0, -.6, 3, 2.700, '#b98549') + e(0, -6.500, 3.400, 2.800, '#3d2a1e'), `--r:${r0}s`));
const hexagono = (x, y, R) => `M${[0, 1, 2, 3, 4, 5].map((k) => `${n(x + R * Math.sin(k * Math.PI / 3))} ${n(y - R * Math.cos(k * Math.PI / 3))}`).join('L')}z`;
const abejas = l('M157 98L169 88L181 98', '#2b2430', 1.200) + c(169, 88, 1.500, '#2b2430') + r(148, 97, 42, 4.500, '#b98549', 1) + r(151, 97, 36, 39, '#8c5a34', 1.500) + r(154, 101, 30, 32, '#e3a32f') +
  p([0, 1, 2, 3, 4, 5].flatMap((f) => [0, 1, 2, 3, 4].map((k) => hexagono(157 + k * 6 + (f % 2 ? 3 : 0), 104 + f * 5.200, 2.700)).filter((_, k) => !(f % 2 && k === 4))).join(''), '#ffd667') +
  abeja(163, 109, 40) + abeja(175, 113, -50, .5, 'tiembla', 1.600) + abeja(161, 124, 150, .5, 'tiembla', 2.300) + abeja(174, 125, 80, .5, 'tiembla', 3) + abeja(169, 116, 5, .46, 'baila'); // la del centro hace el baile en ocho

// Cotorra argentina, encima de la estantería
const cotorra = g('translate(54 44)',
  p('M-7-12L-15 14Q-15 18-12.500 16L-1-6z', '#3f8f3c') + p('M-8-9L-13.500 13L-6-7z', '#2f63b0') + p('M-10-20Q-9-31 2-31Q11-30 11-19Q11-4 1-2Q-9-3-10-20z', '#6bbf46') +
  p('M3-29Q12-27 11.500-17Q10-6 3-4Q5-16 3-29z', '#c9cfc6') + l('M6.500-22Q9-21 11-22M6-18Q8.500-17 11.300-18M5.500-14Q8-13 10.500-14', '#a7afa6', .9) + p('M-10-21Q-3-24 1-16Q1-7-8-1Q-12-9-10-21z', '#4fa23c') + p('M-9.500-10Q-4-8-1-10Q-3-4-8.500 1z', '#2f63b0') +
  eje('cabecea', 3, -27, p('M-3-28Q-3-38 5-38.500Q13-38 13.500-31Q12-25 5-25Q-1-25-3-28z', '#6bbf46') + p('M7-38Q13.500-37 13.500-31Q12-26 6-25.500Q9-31 7-38z', '#d5dad1') + eje('pico', 12, -30, p('M11-31L14.800-30Q15-27 12.400-26.800Q11-28 11-31z', '#c97f4e')) + p('M12-34.500Q18-34 17.500-28Q15-27 14.500-29.500L11.500-29.500z', '#e8a06a') + c(8, -33, 1.700, '#fff') + c(8.200, -33, 1.100, '#1f1a1c')) +
  l('M-1-3V0M4-3V0M-3 0H1M2 0H7', '#8a97ab', 1.700));

// Chinche rayada, en el papel del tablón
const rayada = g('translate(284 84) rotate(24) scale(.6)', vive('anda',
  vive('patas', l('M-9-7L-16-13L-17-18M9-7L16-13L17-18M-10 0L-18 0L-21 5M10 0L18 0L21 5M-8 7L-15 13L-15 19M8 7L15 13L15 19', '#1f1a1c', 1.900)) + l('M-2-17L-6-25M2-17L6-25', '#1f1a1c', 1.900) +
  p('M-3.500-18H3.500L6-13Q12-10 12-6L10.500-3Q13 5 8 12Q4 18 0 18Q-4 18-8 12Q-13 5-10.500-3L-12-6Q-12-10-6-13z', '#ea5a2a') +
  p('M-1.700-18H1.700L1.900 17.500Q0 18.500-1.900 17.500z', '#1f1a1c') + lados((s) => p(`M${s * 4}-14L${s * 6.300}-13L${s * 6.300}-3L${s * 5.300} 14.500L${s * 3.700} 16.500L${s * 4.300}-2z`, '#1f1a1c') + p(`M${s * 8}-10.200L${s * 9.700}-8.700L${s * 8.700}-2.500Q${s * 9.900} 5 ${s * 6.500} 12L${s * 7.200} 2z`, '#1f1a1c')), '--d:-18px;--t:10s'));

// Mirlo macho, cantando en el brazo del micrófono
const nota = l('M31-30V-37L36-38.500V-32', '#bfe6dc', 1.300) + e(29.700, -29.600, 1.800, 1.300, '#bfe6dc') + e(34.700, -31.600, 1.800, 1.300, '#bfe6dc');
const mirlo = g('translate(249 113.500)', l('M-2-5L-1 .5M3-5L4 2', '#c98b4a', 1.600) + p('M-6-11L-25 1Q-27 3-23 3L-4-4z', '#0e0e14') + p('M-11-9Q-7-18 3-19Q12-19 12-12Q10-3 0-3Q-8-3-11-9z', '#1c1c26') + p('M3-18Q3-27 11-27Q17-26.500 17-21.500Q16-15 11-12z', '#1c1c26') +
  p('M16-25L25-28.500L17.500-22.500z', '#f2a51f') + eje('pico-canta', 16, -21.500, p('M16-23L23.500-21L16-19.800z', '#f2a51f')) + c(12.500, -23, 1.900, '#f2a51f') + c(12.500, -23, 1.200, '#0e0e14') + p('M4-16Q-5-18-10-10Q-16-6-18-3Q-8-4-1-7Q5-10 4-16z', '#33333f') + l('M-14-5Q-6-6 1-11', '#4c4c5b', .9) +
  vive('nota', nota) + oculto('nota ser-nota-2', nota));

// Mariquitas asiáticas: una sola especie con varios diseños
const mariquita = (x, y, a, fondo, puntos, s = .62, estilo = '', alas = '') => g(`translate(${x} ${y}) rotate(${a}) scale(${s})`, vive(alas ? 'quieta' : 'anda',
  vive('patas', l('M-9-6L-15-10M9-6L15-10M-11 1L-17 1M11 1L17 1M-9 8L-14 13M9 8L14 13', '#2b2430', 1.600)) + l('M-3-15L-6-19M3-15L6-19', '#2b2430', 1.600) + e(0, -13, 4, 3, '#2b2430') + p('M-8-5.500Q-8.500-13.500 0-14T8-5.500z', '#fbf3df') + p('M-4.200-7L-3-12.500L0-9.800L3-12.500L4.200-7z', '#2b2430') +
  (alas || p('M0-9Q12-9 12 2Q11 14 0 15Q-11 14-12 2Q-12-9 0-9z', fondo) + puntos + l('M0-9V15', fondo === '#24222c' ? '#4c4c5b' : '#8f3a12', .9) + l('M-8.500-1Q-7-5.500-3.500-6.500', '#fff', 1.500, 'opacity=".6"')), estilo));
// La roja abre los élitros y asoman las alas de volar
const alasRojas = e(0, 3, 8.500, 11, '#2b2430') + oculto('membrana', lados((s) => p(`M${s}-6Q${s * 21} 2 ${s * 18} 27Q${s * 6} 24 ${s} 4z`, '#d8c7a6', 'opacity=".9"') + l(`M${s * 2}-3Q${s * 13} 6 ${s * 15} 23`, '#8a7350', .9))) +
  lados((s) => eje(s > 0 ? 'elitro' : 'elitro ser-izquierdo', 0, -9, p(`M0-9Q${s * 12}-9 ${s * 12} 2Q${s * 11} 14 0 15z`, '#d9382a') + l('M0-9V15', '#8f3a12', .9) + (s < 0 ? l('M-8.500-1Q-7-5.500-3.500-6.500', '#fff', 1.500, 'opacity=".6"') : '')));
const pares = (lista, color) => lista.map(([x, y, R]) => c(x, y, R, color) + c(-x, y, R, color)).join('');
const mariquitas = mariquita(233, 137, -28, '#f08a24', pares([[3.500, -5, 1.500], [8, -3, 1.500], [3.300, 1, 1.700], [8.700, 3, 1.700], [3.500, 7, 1.700], [7.500, 8.500, 1.400]], '#2b2430'), .62, '--d:-12px;--t:10s;--r:1s') +
  mariquita(261, 146, 34, '#24222c', pares([[5.500, 0, 3.700]], '#e2482a'), .62, '--d:-9px;--t:12s;--r:4s') + mariquita(240, 166, 160, '', '', .58, '', alasRojas) + mariquita(267, 169, -80, '#24222c', pares([[5.500, -2.500, 2.900], [5, 7, 2.500]], '#e2482a'), .54, '--d:-10px;--t:11s;--r:2.500s');

// Pececillo de plata, en el lomo de un libro que ya ha empezado a roer
const pececillo = p('M241 62H258V71Q255.500 72.500 257 75Q253.500 76 256 79Q254 81.500 258 82.500V104H241z', '#f1e3c2') + r(241, 66, 17, 1.700, '#c98b4a') + r(241, 98, 17, 1.700, '#c98b4a') +
  g('translate(248.500 82) rotate(-7) scale(.6)', vive('corre', l('M-2-14Q-8-20-7-29M2-14Q8-20 9-28M0 16V34M-1.500 15Q-6 24-12 29M1.500 15Q6 24 12 29', '#5e6b84', 1) + l('M-5-8L-10-11M5-8L10-11M-5.500-4L-11-4M5.500-4L11-4M-5-1L-10 3M5-1L10 3', '#5e6b84', 1.200) +
    p('M0-16Q6-15 6.500-7Q6 6 1.700 17H-1.700Q-6 6-6.500-7Q-6-15 0-16z', '#6f7a90') + p('M0-16Q3-15 3-7Q2.500 6 .6 17H-1.700Q-6 6-6.500-7Q-6-15 0-16z', '#93a0b5') + l('M-6.400-8Q0-6 6.400-8M-6.200-4Q0-2 6.200-4M-5.600 0Q0 2 5.600 0M-4.800 4Q0 5.700 4.800 4M-3.900 8Q0 9.500 3.900 8M-2.900 12Q0 13 2.900 12', '#4c566b', .9) + c(-3, -13, .9, '#1f1a1c') + c(3, -13, .9, '#1f1a1c')));

// Golondrina, posada en lo alto de la ventana
const golondrina = g('translate(141 30)', vive('vuelo', vive('posada', l('M1-4V0M4-4V0', '#3d2a1e', 1.200)) + oculto('volando', eje('aletea', 7, -14, p('M11-15Q19-34 12-49Q0-34 1-14z', '#18234f'))) + p('M-7-9L-27 4L-13-3.500L-21 9L-3-5z', '#1c2a5e') + p('M-9-9Q-5-16 4-16.500Q11-16 10-9Q7-3 0-3Q-6-4-9-9z', '#fbeedd') + p('M2-15Q3-22 9-22Q15-21.500 15-17.500Q14-12 9-11Q4-10 2-15z', '#24387c') +
  p('M9.500-17.500Q14-17.500 14.900-16.500Q13.500-11.500 9.500-10.800Q6.500-11 6.500-13z', '#b4431f') + p('M12-21.300Q14.600-20.500 15-18.300L12.500-18.800z', '#b4431f') + p('M14.700-19L19-17.200L14.700-16.300z', '#1f1a1c') + c(11, -18.600, .9, '#0e0e14') + c(11.300, -18.900, .3, '#fff') +
  vive('posada', p('M6-15Q-3-18-10-10Q-18-3-24-1Q-12-2-3-6.500Q5-10 6-15z', '#24387c') + l('M-18-2.500Q-8-4 0-9', '#4a64b8', 1)) + l('M5-10.500Q8-9.500 10.500-10.500', '#24387c', 1.700) +
  oculto('volando', p('M8-15Q-2-18-10-9Q-2-10 7-11z', '#24387c') + eje('aletea', 3, -12, p('M8-13Q2-34-19-47Q-15-26-6-11z', '#2e4696') + l('M4-15Q-3-32-16-43', '#4a64b8', 1)))));

// Salamanquesa: de espaldas, con los dedos anchos y las hileras de tubérculos, pegada a la pared junto a un aplique
const pata = (s, x, y, a) => { const dedos = [-62, -31, 0, 31, 62].map((d) => { const k = (a + d) * Math.PI / 180, dx = Math.sin(k) * 6 * s, dy = -Math.cos(k) * 6; return l(`M${n(x)} ${n(y)}l${n(dx)} ${n(dy)}`, '#cdb893', 1.800) + c(n(x + dx), n(y + dy), 1.700, '#e6d6b5'); }).join(''); return dedos; };
const salamanquesaSola = lados((s) => l(`M${s * 5}-13L${s * 13}-17L${s * 15}-24M${s * 5} 9L${s * 13} 12L${s * 16} 19`, '#c4ad86', 4) + pata(s, s * 15, -24, 20) + pata(s, s * 16, 19, 140)) +
  eje('coletazo', 0, 13, p('M-4 13Q-4 26 2 34Q9 42 6 52Q14 44 9 33Q4 24 4 13z', '#c4ad86') + l('M-2.500 21L4.500 19M0 28L7 25M4 35L11 33M7.500 42L12 42', '#8f7850', 2)) +
  p('M0-24Q6.500-23 7.500-12Q8.500 2 5 14Q0 18-5 14Q-8.500 2-7.500-12Q-6.500-23 0-24z', '#d3bf98') + p('M-3.500-22Q-9-28-7.500-34Q-5-42 0-43Q5-42 7.500-34Q9-28 3.500-22z', '#d3bf98') +
  l('M-6-13Q0-10 6-13M-7-3Q0 0 7-3M-6 7Q0 10 6 7', '#a08a60', 2.200) + [-16, -8, 0, 8].flatMap((y) => [-4, -1.400, 1.400, 4].map((x) => c(x, y + 1.500, .8, '#f3e8cd'))).join('') + lados((s) => e(s * 5.200, -33.500, 1.900, 2.400, '#e0ad45') + l(`M${s * 5.200}-35.200V-31.800`, '#1f1a1c', 1)) + c(-1.500, -41, .5, '#6b5836') + c(1.500, -41, .5, '#6b5836');
const salamanquesa = g('translate(30 108) rotate(14) scale(.46)', vive('carrera', salamanquesaSola));

// Cada una: en qué aula está, su caja (x, y, ancho y alto) y su dibujo
export const SERES = {
  procesionaria: ['organizar', [80, 13, 130, 19], procesionaria],
  cigarra: ['directo', [288, 84, 34, 48], cigarra],
  chinche: ['grupos', [246, 178, 56, 34], chinches],
  avispa: ['crear', [158, 20, 48, 68], avispa],
  caracol: ['mates', [170, 0, 48, 24], caracol],
  mosca: ['ciencias', [264, 126, 34, 52], moscas],
  urraca: ['estudiar', [178, 0, 56, 24], urraca],
  abeja: ['ia', [147, 86, 44, 52], abejas],
  cotorra: ['asistentes', [36, 4, 40, 58], cotorra],
  rayada: ['textos', [268, 66, 32, 36], rayada],
  mirlo: ['medios', [220, 72, 70, 48], mirlo],
  mariquita: ['exe', [218, 122, 62, 60], mariquitas],
  pececillo: ['leer', [236, 60, 26, 46], pececillo],
  golondrina: ['casa', [112, 5, 52, 36], golondrina],
  salamanquesa: ['salon', [16, 84, 30, 54], salamanquesa],
};
const deAula = Object.fromEntries(Object.entries(SERES).map(([id, [aula, caja, dibujo]]) => [aula, `<g class="ser-dibujado" id="ser-${id}" data-caja="${caja.join(' ')}">${dibujo}</g>`]));
export const ser = (aula) => deAula[aula] || '';
