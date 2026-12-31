// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// El tejado, los árboles y la farola que rodean el edificio.
import { r, c, e, p, l, g, TINTA, persona, PIEL, PELO } from './piezas.mjs';

// Espadaña con la campana, en el centro del tejado (140 × 92). La campana va aparte, encima, para que el gato pase por detrás
// de ella y por delante de la pared al salir. Con ella van las dos jambas, ocultas: solo se ve, al salir el gato, la del lado
// contrario al que va, que lo tapa mientras sale de dentro
const MURO = '#fbe6b4', marco = (clase) => `<svg class="campana ${clase}" viewBox="0 0 140 92" aria-hidden="true">`;
export const campana = marco('torre') +
  l('M70 14V0', TINTA, 2.5) + p('M70 1L92 7L70 13z', '#e2574c', 'class="bandera"') + p('M22 44L70 14L118 44z', '#c4472f') + p('M16 44H124V50H16z', '#8f2f1f') +
  r(28, 50, 84, 42, MURO) + p('M50 92V70A20 20 0 0 1 90 70V92z', '#8fa3cc') + '</svg>' + marco('delante') +
  `<g class="jamba izquierda">${p('M28 50H70A20 20 0 0 0 50 70V92H28z', MURO)}</g><g class="jamba derecha">${p('M112 50H70A20 20 0 0 1 90 70V92H112z', MURO)}</g>` +
  `<g class="badajo">${l('M70 52V58', '#8c5a34', 3)}${p('M70 57C60 57 60 70 56 78H84C80 70 80 57 70 57z', '#f2b632')}${c(70, 81, 4, '#b98549')}</g>` + '</svg>';

// Antena (150 × 92); el gato, que antes estaba sentado a su lado, es ahora una pieza aparte que se mueve por el tejado
export const antena = `<svg class="antena" viewBox="0 0 150 92" aria-hidden="true">` + l('M112 92V8M92 16H132M96 28H128M100 40H124', '#5e6b84', 3.500) + '</svg>';

// El gato del tejado, en su propio archivo
export { gato } from './gato.mjs';

// El follaje y los cipreses van en un grupo aparte, que el viento inclina (ADR 29)
const mece = (que, dibujo) => `<g class="mece-${que}">${dibujo}</g>`;
const copa = (x, y, esc, a, b) => g(`translate(${x} ${y}) scale(${esc})`, r(-7, -60, 14, 60, '#7a5136', 3) + l('M0-50L-18-72M0-56L16-76', '#7a5136', 6) +
  mece('copa', c(-26, -84, 30, a) + c(26, -86, 32, a) + c(0, -112, 38, a) + c(-10, -78, 26, b) + c(18, -108, 20, b) + c(-18, -108, 12, b)));
const cipres = (x, y, esc) => g(`translate(${x} ${y}) scale(${esc})`, r(-5, -16, 10, 16, '#7a5136') + mece('cipres', p('M0-168C22-120 26-60 18-14Q0-4-18-14C-26-60-22-120 0-168z', '#2f6b4a') + p('M0-150C10-110 12-60 8-20Q-4-30-6-60C-8-100-4-130 0-150z', '#3b7f59')));
export const arboles = (lado) => `<svg class="arboles ${lado}" viewBox="0 0 260 210" preserveAspectRatio="xMidYMax meet" aria-hidden="true">` + (lado === 'izquierda'
  ? cipres(54, 210, 1.05) + copa(164, 210, 1.12, '#4c9a5e', '#63b374') + e(232, 206, 26, 14, '#3f8a52')
  : g('translate(52 210)', l('M0 0V-128Q0-146 18-146', '#33415f', 6) + r(-9, -8, 18, 8, '#33415f', 2) + p('M8-146H40L34-134H14z', '#33415f') + `<circle class="farola" cx="24" cy="-130" r="9" fill="#fff3c4"/>` + `<path class="haz" d="M14-130L-46 0H94L34-130z" fill="#ffe9a0"/>`)) + '</svg>';

// El pino piñonero (Pinus pinea, ADR 42), detrás del quiosco: el tronco asoma a su derecha y la copa, en sombrilla, queda por encima (240 × 420)
const matas = (lista, color) => lista.map(([x, y, rx, ry]) => e(x, y, rx, ry, color)).join('');
export const pino = '<svg class="pino" viewBox="0 0 240 420" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' +
  p('M139 420C144 330 141 250 131 176L142 168C155 246 158 330 161 420Q150 415 139 420z', '#9c6343') +
  l('M146 404Q149 384 147 368M155 392Q153 372 154 352M148 344Q150 326 146 310M154 330Q152 312 152 296M145 288Q146 270 142 256M150 272Q149 256 147 244M140 232Q140 218 137 206', '#74452d', 2) +
  mece('copa', l('M136 186Q116 140 66 104M136 184Q128 130 112 82M137 180Q146 128 154 80M138 184Q160 138 200 104M104 144Q80 128 40 112M164 140Q184 124 216 112', '#86533a', 6) +
    matas([[38, 98, 34, 17], [82, 104, 38, 17], [128, 106, 36, 17], [172, 104, 38, 17], [206, 98, 31, 16]], '#2f6a3c') +
    matas([[44, 80, 32, 21], [80, 60, 38, 28], [124, 46, 42, 31], [168, 58, 38, 28], [203, 80, 31, 21], [124, 80, 60, 23]], '#418648') +
    matas([[58, 68, 21, 11], [92, 44, 25, 13], [136, 30, 27, 12], [178, 46, 22, 11], [108, 72, 21, 9], [160, 78, 22, 9], [206, 72, 15, 8]], '#5fa257')) + '</svg>';

// El sol y la luna, que cambian el tema (100 × 100)
const doce = (f) => Array.from({ length: 12 }, (_, i) => f(i * 30)).join('');
export const sol = `<svg class="sol" viewBox="-50 -50 100 100" aria-hidden="true"><g class="rayos">` + doce((a) => `<path transform="rotate(${a})" d="M-5.500-34L0-${a % 60 ? 45 : 49}L5.500-34z" fill="#ffb01f"/>`) + '</g>' +
  c(0, 0, 30, '#ffb01f') + c(0, 0, 27, '#ffd24d') + p('M-20-4A20 20 0 0 1-4-20Q-12-14-20-4z', '#ffe9a0') + '</svg>';
export const luna = `<svg class="luna" viewBox="-50 -50 100 100" aria-hidden="true">` + c(0, 0, 36, '#1b2655') + p('M9-34.900A36 36 0 1 0 34.900 9A29 29 0 1 1 9-34.900z', '#fbeebc') +
  c(-25, 3, 4.500, '#e3cf8e') + c(-14, 22, 3.500, '#e3cf8e') + c(6, 30, 3, '#e3cf8e') + c(-24, -12, 2.500, '#e3cf8e') + '</svg>';

// El quiosquero, a pie de calle: detrás del mostrador del quiosco de prensa, que llega al suelo, con revistas en los estantes y colgadas
// delante. Encima cuelga la portada del diario. La escena es más ancha de lo que se ve: la hoja de estilos le da la altura con la escala de
// las aulas, para que la persona mida lo mismo que las de dentro, y el quiosco enseña lo que cabe
const COLORES = ['#3f7fd0', '#e2574c', '#f2b632', '#3fa66b', '#8a5cc2', '#e2574c', '#3f7fd0'];
const revistas = (x, y, n) => COLORES.map((_, i, a) => r(x + i * 8, y - 22 + ((i + n) % 3) * 2, 7, 22 - ((i + n) % 3) * 2, a[(i + n * 2) % 7], 1)).join('');
const montones = (x) => r(x, 76, 34, 8, '#fbf7ec', 1) + l(`M${x + 2} 79H${x + 32}M${x + 2} 81.500H${x + 26}`, '#9aa1ad', 1);
// Una revista colgada en el frente del mostrador: su cabecera y una foto
const portada = (x, n) => r(x, 97, 19, 26, COLORES[n % 5], 1.5) + r(x + 3, 100, 13, 3, '#fffdf4', 1) + (n % 2 ? c(x + 9.5, 112, 5, '#fff4dc') : r(x + 4, 107, 11, 11, '#fff4dc', 1));
export const quiosquero = `<svg class="quiosquero" viewBox="0 0 640 138" preserveAspectRatio="xMidYMax slice" aria-hidden="true">` +
  r(0, 0, 640, 138, '#f3e2b8') + r(0, 0, 640, 5, '#d9c08a') +
  [-4, -3, -2, -1, 0, 1, 2, 3].map((i) => { const x = i < 0 ? 284 + (i + 1) * 68 - 60 : 356 + i * 68; return [36, 70].map((y, k) => revistas(x + 2, y, i + 4 + k * 3) + r(x, y, 60, 4, '#b98549')).join(''); }).join('') +
  persona({ x: 320, y: 138, piel: PIEL.morena, pelo: PELO.negro, peinado: 'rizado', ropa: '#e2574c', mira: 0, gafas: true,
    bi: [-24, -66, -30, -54], bd: [24, -66, 30, -54] }) +
  r(0, 90, 640, 60, '', 0, 'class="frente"') + r(0, 84, 640, 7, '#b98549') + r(0, 91, 640, 2.500, '#0003') +
  Array.from({ length: 20 }, (_, i) => portada(26.5 + i * 30, i * 2 + (i >> 2))).join('') + r(0, 121, 640, 3, '#d9ae74') + r(0, 131, 640, 19, '', 0, 'class="zocalo"') +
  // Montones de periódicos en el mostrador
  [120, 232, 366, 470].map(montones).join('') + '</svg>';
