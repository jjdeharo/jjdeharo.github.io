// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// El tejado, los árboles y la farola que rodean el edificio.
import { r, c, e, p, l, g, TINTA, persona, PIEL, PELO } from './piezas.mjs';

// Espadaña con la campana, en el centro del tejado (140 × 92). La campana va aparte, encima, para que el gato pase por detrás
// de ella y por delante de la pared al salir. Con ella van las dos jambas, ocultas: solo se ve, al salir el gato, la del lado
// contrario al que va, que lo tapa mientras sale de dentro
const MURO = '#fbe6b4', marco = (clase) => `<svg class="campana ${clase}" viewBox="0 0 140 92" aria-hidden="true">`;
export const campana = marco('torre') +
  l('M70 14V0', TINTA, 2.5) + p('M70 1L92 7L70 13z', '#e2574c') + p('M22 44L70 14L118 44z', '#c4472f') + p('M16 44H124V50H16z', '#8f2f1f') +
  r(28, 50, 84, 42, MURO) + p('M50 92V70A20 20 0 0 1 90 70V92z', '#8fa3cc') + '</svg>' + marco('delante') +
  `<g class="jamba izquierda">${p('M28 50H70A20 20 0 0 0 50 70V92H28z', MURO)}</g><g class="jamba derecha">${p('M112 50H70A20 20 0 0 1 90 70V92H112z', MURO)}</g>` +
  `<g class="badajo">${l('M70 52V58', '#8c5a34', 3)}${p('M70 57C60 57 60 70 56 78H84C80 70 80 57 70 57z', '#f2b632')}${c(70, 81, 4, '#b98549')}</g>` + '</svg>';

// Antena (150 × 92); el gato, que antes estaba sentado a su lado, es ahora una pieza aparte que se mueve por el tejado
export const antena = `<svg class="antena" viewBox="0 0 150 92" aria-hidden="true">` + l('M112 92V8M92 16H132M96 28H128M100 40H124', '#5e6b84', 3.500) + '</svg>';

// El gato del tejado (80 × 62, los pies en y = 0 y en el centro): sentado, de frente y con la cola y los ojos aparte para moverlos, y
// andando, de perfil hacia la derecha, con las cuatro patas por separado para que se muevan de dos en dos
const GATO = '#3a3240', OJO = '#ffe08a';
export const gato = `<svg class="gato" viewBox="-40 -62 80 62" aria-hidden="true">` +
  `<g class="sentado">` + p('M-16 0C-18-20-8-30 0-32C10-30 16-18 16 0z', GATO) + c(-4, -38, 12, GATO) + p('M-15-42L-14-56L-5-48zM-2-49L8-55L8-41z', GATO) +
  `<g class="cola">` + l('M15-4Q32-2 30-18Q29-26 34-28', GATO, 6) + '</g>' + `<g class="ojos">` + c(-8, -39, 1.800, OJO) + c(0, -39, 1.800, OJO) + '</g></g>' +
  `<g class="andando">` + `<g class="pata pa">` + l('M-12-13V-1', GATO, 4.500) + '</g>' + `<g class="pata pb">` + l('M-6-13V-1', GATO, 4.500) + '</g>' +
  `<g class="pata pb">` + l('M6-13V-1', GATO, 4.500) + '</g>' + `<g class="pata pa">` + l('M12-13V-1', GATO, 4.500) + '</g>' +
  e(0, -18, 17, 8, GATO) + c(18, -28, 8.500, GATO) + p('M12-33L13-43L18-35zM19-35L24-43L25-33z', GATO) +
  l('M-15-20Q-27-24-25-37Q-24-43-18-45', GATO, 5) + c(22, -29, 1.600, OJO) + '</g></svg>';

const copa = (x, y, esc, a, b) => g(`translate(${x} ${y}) scale(${esc})`, r(-7, -60, 14, 60, '#7a5136', 3) + l('M0-50L-18-72M0-56L16-76', '#7a5136', 6) +
  c(-26, -84, 30, a) + c(26, -86, 32, a) + c(0, -112, 38, a) + c(-10, -78, 26, b) + c(18, -108, 20, b) + c(-18, -108, 12, b));
const cipres = (x, y, esc) => g(`translate(${x} ${y}) scale(${esc})`, r(-5, -16, 10, 16, '#7a5136') + p('M0-168C22-120 26-60 18-14Q0-4-18-14C-26-60-22-120 0-168z', '#2f6b4a') + p('M0-150C10-110 12-60 8-20Q-4-30-6-60C-8-100-4-130 0-150z', '#3b7f59'));
export const arboles = (lado) => `<svg class="arboles ${lado}" viewBox="0 0 260 210" preserveAspectRatio="xMidYMax meet" aria-hidden="true">` + (lado === 'izquierda'
  ? cipres(54, 210, 1.05) + copa(164, 210, 1.12, '#4c9a5e', '#63b374') + e(232, 206, 26, 14, '#3f8a52')
  : g('translate(52 210)', l('M0 0V-128Q0-146 18-146', '#33415f', 6) + r(-9, -8, 18, 8, '#33415f', 2) + p('M8-146H40L34-134H14z', '#33415f') + `<circle class="farola" cx="24" cy="-130" r="9" fill="#fff3c4"/>` + `<path class="haz" d="M14-130L-46 0H94L34-130z" fill="#ffe9a0"/>`) + copa(146, 210, 1.2, '#58a35a', '#74ba70') + cipres(226, 210, 0.8)) + '</svg>';

// El sol y la luna, que cambian el tema (100 × 100)
const doce = (f) => Array.from({ length: 12 }, (_, i) => f(i * 30)).join('');
export const sol = `<svg class="sol" viewBox="-50 -50 100 100" aria-hidden="true"><g class="rayos">` + doce((a) => `<path transform="rotate(${a})" d="M-5.500-34L0-${a % 60 ? 45 : 49}L5.500-34z" fill="#ffb01f"/>`) + '</g>' +
  c(0, 0, 30, '#ffb01f') + c(0, 0, 27, '#ffd24d') + p('M-20-4A20 20 0 0 1-4-20Q-12-14-20-4z', '#ffe9a0') + '</svg>';
export const luna = `<svg class="luna" viewBox="-50 -50 100 100" aria-hidden="true">` + c(0, 0, 36, '#1b2655') + p('M9-34.900A36 36 0 1 0 34.900 9A29 29 0 1 1 9-34.900z', '#fbeebc') +
  c(-25, 3, 4.500, '#e3cf8e') + c(-14, 22, 3.500, '#e3cf8e') + c(6, 30, 3, '#e3cf8e') + c(-24, -12, 2.500, '#e3cf8e') + '</svg>';

// El quiosquero, detrás del mostrador del quiosco de prensa, entre estantes de revistas
const revistas = (x, y) => ['#3f7fd0', '#e2574c', '#f2b632', '#3fa66b', '#8a5cc2', '#e2574c', '#3f7fd0'].map((color, i) =>
  r(x + i * 8, y - 22 + (i % 3) * 2, 7, 22 - (i % 3) * 2, color, 1)).join('');
export const quiosquero = `<svg class="quiosquero" viewBox="0 0 200 96" aria-hidden="true">` +
  r(0, 0, 200, 96, '#f3e2b8') + r(0, 0, 200, 6, '#e6cf98') +
  revistas(6, 34) + r(4, 34, 60, 4, '#b98549') + revistas(6, 68) + r(4, 68, 60, 4, '#b98549') +
  revistas(138, 34) + r(136, 34, 60, 4, '#b98549') + revistas(138, 68) + r(136, 68, 60, 4, '#b98549') +
  persona({ x: 100, y: 132, piel: PIEL.morena, pelo: PELO.negro, peinado: 'rizado', ropa: '#e2574c', mira: 0, gafas: true,
    bi: [-24, -66, -30, -54], bd: [24, -66, 30, -54] }) +
  r(0, 78, 200, 18, '#2f6b4a') + r(0, 78, 200, 4, '#4f8f6a') +
  // Un montón de periódicos en el mostrador
  r(150, 70, 34, 8, '#fbf7ec', 1) + l('M152 73H182M152 75.500H176', '#9aa1ad', 1) + `</svg>`;
