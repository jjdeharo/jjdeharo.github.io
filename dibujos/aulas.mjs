// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// Las trece aulas del edificio, una por tema, y la escalera. Cada dibujo mide 400 × 250 (la escalera, 150 × 250).
import { r, c, e, p, l, t, g, sala, lampara, ventana, planta, persona, deEspaldas, portatilConCara, mesa, libros, oscuro, PIEL, PELO, TINTA } from './piezas.mjs';

const A = {};

A.organizar = () => sala('#ffd27a', '#f2b955', '#c98b4a') + lampara(330, 16) +
  // Pizarra blanca con el plano de la clase
  r(34, 30, 168, 104, '#8a97ab', 4) + r(39, 35, 158, 94, '#fff') + r(92, 40, 52, 10, '#8a97ab', 2) +
  [0, 1, 2].map(f => [0, 1, 2, 3].map(k => {
    const col = ['#e2574c', '#3f7fd0', '#3fa66b', '#8a5cc2'][(k + f * 3) % 4];
    const x = 50 + k * 37; const y = 60 + f * 23;
    return r(x, y, 27, 15, col + '', 3) + c(x + 8, y + 7.5, 3.4, '#fff') + r(x + 14, y + 5, 9, 2, '#fff') + r(x + 14, y + 9, 6, 2, '#fff');
  }).join('')).join('') +
  r(60, 134, 70, 5, '#8a97ab', 2) + r(70, 131, 16, 4, '#e2574c', 2) + r(90, 131, 16, 4, '#3f7fd0', 2) +
  // Reloj y calendario
  c(262, 52, 23, TINTA) + c(262, 52, 19, '#fff') + l('M262 52V39M262 52L271 57', TINTA, 3) + c(262, 52, 2.4, '#e2574c') +
  r(304, 70, 62, 66, '#fff', 3) + r(304, 70, 62, 15, '#e2574c', 3) +
  [0, 1, 2, 3].map(f => [0, 1, 2, 3, 4].map(k => r(309 + k * 11, 91 + f * 11, 8, 7, (f * 5 + k) % 7 === 3 ? '#3fa66b' : (f * 5 + k) % 6 === 5 ? '#ffd27a' : '#dfe5ee', 1)).join('')).join('') +
  persona({ x: 232, esc: 1.02, piel: PIEL.media, pelo: PELO.negro, peinado: 'mono', ropa: '#3f7fd0', pantalon: '#33415f', mira: -1,
    bi: [-34, -88, -46, -100], bd: [26, -66, 8, -60],
    sobre: g('translate(8 -62) rotate(-8)', r(-13, -16, 26, 32, '#b98549', 2) + r(-10, -12, 20, 26, '#fff') + [0, 1, 2].map(i => l(`M-7 ${-6 + i * 7}l2 2 4-4`, '#3fa66b', 1.6) + r(0, -6 + i * 7, 8, 2, '#b8c2d3')).join('') + r(-5, -19, 10, 5, '#8a97ab', 1)) }) +
  // La clase, en primer plano
  deEspaldas(60, 226, 0.92, PELO.castano, '#e2574c', 'melena') + deEspaldas(150, 228, 0.92, PELO.negro, '#3fa66b', 'corto') +
  deEspaldas(298, 228, 0.92, PELO.pelirrojo, '#8a5cc2', 'rizado') + deEspaldas(368, 226, 0.92, PELO.rubio, '#f4f1e8', 'corto');

A.directo = () => r(0, 0, 400, 250, '#4b3f83') + r(0, 196, 400, 54, '#2f2659') + r(0, 188, 400, 10, '#b98549') + r(0, 196, 400, 3, 'rgba(0,0,0,.25)') +
  // Pantalla con la votación
  r(108, 18, 200, 122, '#1d1740', 4) + r(114, 24, 188, 110, '#fdfdff') + r(128, 33, 96, 8, '#4b3f83', 3) + r(128, 45, 60, 5, '#cfc8ea', 2) +
  [['#e2574c', 34], ['#f2b632', 62], ['#3fa66b', 48], ['#3f7fd0', 20]].map(([col, h], i) =>
    `<rect class="barra" x="${134 + i * 40}" y="${124 - h}" width="27" height="${h}" fill="${col}" rx="2" style="transform-origin:0 124px"/>`).join('') + l('M126 124H292', '#8d84b8', 2) +
  // Telón
  p('M0 0H82C70 60 62 120 40 190H0z', '#c23b4a') + p('M0 0H22C20 70 14 130 6 190H0z', '#a52d3c') + p('M44 0H62C56 60 46 130 26 190H18C36 120 42 60 44 0z', '#a52d3c') +
  p('M400 0H334C344 60 350 120 368 190H400z', '#c23b4a') + p('M400 0H384C386 70 390 130 396 190H400z', '#a52d3c') + p('M360 0H346C352 70 360 130 380 190H386C368 120 362 60 360 0z', '#a52d3c') +
  p('M0 0H400V10Q375 24 350 10Q325 24 300 10Q275 24 250 10Q225 24 200 10Q175 24 150 10Q125 24 100 10Q75 24 50 10Q25 24 0 10z', '#d94b5a') +
  `<path class="haz-fijo" d="M66 0L40 190H126z" fill="#fff3c4" opacity=".16"/>` +
  persona({ x: 80, y: 190, esc: 0.98, piel: PIEL.oscura, pelo: PELO.negro, peinado: 'corto', ropa: '#f2b632', pantalon: '#272052', mira: 1, boca: 'abierta',
    bi: [-26, -72, -4, -80], bd: [32, -84, 46, -104], sobre: g('translate(-3 -83) rotate(20)', r(-2.5, -6, 5, 16, '#1d1740', 2) + c(0, -8, 5, '#8d84b8')) }) +
  // El público, con el móvil en alto
  [[40, 244, '#6a3f26', '#7a5bd0', 'corto', '#3fa66b', 24], [104, 248, '#2b2430', '#5f48b0', 'rizado', null, 0], [166, 244, '#d9a24a', '#7a5bd0', 'mono', '#e2574c', -24],
    [230, 248, '#2b2430', '#5f48b0', 'melena', '#f2b632', 24], [294, 244, '#b4512c', '#7a5bd0', 'corto', null, 0], [356, 247, '#6a3f26', '#5f48b0', 'melena', '#3f7fd0', -24]].map(([x, y, pelo, ropa, pei, movil, dx]) =>
    (movil ? l(`M${x + dx} ${y + 4}L${x + dx * 1.15} ${y - 48}`, oscuro(ropa), 11) + c(x + dx * 1.15, y - 52, 6, '#e3ab80') + r(x + dx * 1.15 - 9, y - 80, 18, 28, '#14102e', 3) + r(x + dx * 1.15 - 7, y - 77, 14, 22, movil, 1) : '') +
    deEspaldas(x, y, 0.9, pelo, ropa, pei)).join('');

A.grupos = () => sala('#9fdcc0', '#7fcaa8', '#d9a566') + lampara(200, 12) +
  // Ruleta en la pared
  c(66, 70, 42, TINTA) + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4; const b = a + Math.PI / 4; const f = (v) => v.toFixed(1);
    return p(`M66 70L${f(66 + 38 * Math.cos(a))} ${f(70 + 38 * Math.sin(a))}A38 38 0 0 1 ${f(66 + 38 * Math.cos(b))} ${f(70 + 38 * Math.sin(b))}z`, ['#e2574c', '#f2b632', '#3f7fd0', '#fff'][i % 4]); }).join('') +
  c(66, 70, 8, TINTA) + p('M66 36L59 20H73z', '#e2574c') +
  // Ventana
  ventana(298, 34, 72, 66) +
  // El equipo alrededor de la mesa
  persona({ x: 148, y: 226, piel: PIEL.morena, pelo: PELO.negro, peinado: 'rizado', ropa: '#f2b632', mira: 1, bi: [-26, -66, -6, -56], bd: [26, -64, 26, -52] }) +
  persona({ x: 206, y: 220, piel: PIEL.clara, pelo: PELO.pelirrojo, peinado: 'coleta', ropa: '#e2574c', mira: -1, bi: [-24, -62, -14, -50], bd: [24, -62, 12, -50] }) +
  persona({ x: 262, y: 226, piel: PIEL.media, pelo: PELO.castano, peinado: 'corto', ropa: '#3f7fd0', mira: -1, gafas: true, bi: [-26, -64, -28, -52], bd: [28, -70, 6, -62] }) +
  e(206, 196, 104, 23, '#b98549') + e(206, 191, 104, 23, '#eec58d') + p('M196 214H216L222 240H190z', '#b98549') +
  // Puzle
  [[176, 183, '#8a5cc2', -8], [204, 190, '#3fa66b', 4], [236, 184, '#e2574c', 14]].map(([x, y, col, a]) => g(`translate(${x} ${y}) rotate(${a}) scale(1 .72)`,
    p('M-12-11H-4A5 5 0 1 1 4-11H12V-3A5 5 0 1 1 12 5V12H-12z', col) + p('M-12 12H12V16H-12z', oscuro(col, 0.75)))).join('') +
  // Dado
  g('translate(64 218)', p('M-24-34L4-42L26-32L0-24z', '#fff') + p('M-24-34L0-24V8L-24-4z', '#e7ebf2') + p('M0-24L26-32V-2L0 8z', '#cdd5e2') +
    e(1, -33, 4, 2.4, '#e2574c') + e(-17, -20, 2.4, 3.4, TINTA) + e(-7, -4, 2.4, 3.4, TINTA) + e(-12, -12, 2.4, 3.4, TINTA) + e(8, -18, 2.4, 3.4, TINTA) + e(18, -10, 2.4, 3.4, TINTA)) +
  // Ajedrez
  mesa(322, 178, 70, 48) + g('translate(326 171)', [0, 1, 2, 3, 4, 5, 6].map(i => r(i * 9, -4, 9, 4, i % 2 ? '#fff' : TINTA)).join('')) +
  g('translate(344 167)', p('M-8 0H8L5-6Q3-16 5-22H-5Q-3-16-5-6z', '#fff') + r(-7, -28, 14, 7, '#fff', 1) + r(-7, -31, 3, 4, '#fff') + r(-1.500, -31, 3, 4, '#fff') + r(4, -31, 3, 4, '#fff')) +
  g('translate(371 167)', p('M-8 0H8L4-8Q9-16 7-24Q4-33-3-34L-4-30Q-11-26-11-20L-8-17L-3-20Q-6-12-5-8z', TINTA) + c(-2, -26, 1.300, '#fff'));

A.crear = () => sala('#ff9d7e', '#f2835f', '#8c5a44') +
  // Panel de herramientas
  r(24, 22, 132, 96, '#d9a566', 4) + [0, 1, 2, 3, 4].map(f => [0, 1, 2, 3, 4, 5, 6].map(k => c(36 + k * 18, 34 + f * 18, 1.500, '#b98549')).join('')).join('') +
  g('translate(52 70)', c(-8, 22, 8, 'none', `stroke="#3f7fd0" stroke-width="4.500"`) + c(8, 22, 8, 'none', `stroke="#3f7fd0" stroke-width="4.500"`) + p('M-5 15L9-30Q12-20 4 2z', '#e7ebf2') + p('M5 15L-9-30Q-12-20-4 2z', '#cdd5e2') + c(0, 2, 2, TINTA)) +
  g('translate(92 70)', r(-7, -34, 14, 68, '#ffe08a', 2) + [0, 1, 2, 3, 4, 5, 6].map(i => r(-7, -28 + i * 9, i % 2 ? 5 : 8, 1.600, TINTA)).join('')) +
  g('translate(128 72)', r(-4, -6, 8, 42, '#b4512c', 3) + r(-6, -14, 12, 10, '#cdd5e2', 1) + p('M-6-14Q-8-30 0-38Q8-30 6-14z', '#8a5cc2')) +
  // Cartel con un código QR
  r(292, 20, 84, 98, '#fff', 3) + g('translate(304 30)', (() => { const m = ['1111011011111'.slice(0, 11), '10001010001', '10101110101', '10001000101', '11111010111', '00100111000', '11010101101', '00011010010', '11111001011', '10001110100', '10101011001', '10001010110', '11111101011'];
    return m.slice(0, 11).map((fila, y) => [...fila].map((v, x) => v === '1' ? r(x * 5.5, y * 5.5, 5.6, 5.6, TINTA) : '').join('')).join(''); })() +
    [[0, 0], [38.5, 0], [0, 38.5]].map(([x, y]) => r(x, y, 22, 22, '#fff') + r(x, y, 20, 20, TINTA) + r(x + 3, y + 3, 14, 14, '#fff') + r(x + 6, y + 6, 8, 8, TINTA)).join('')) + r(310, 102, 48, 6, '#e2574c', 3) +
  lampara(226, 14) +
  persona({ x: 196, piel: PIEL.clara, pelo: PELO.cano, peinado: 'corto', ropa: '#3fa66b', barba: true, gafas: true, mira: 0, bi: [-30, -64, -20, -48], bd: [30, -64, 22, -50],
    sobre: p('M-14-80H14L16-42H-16z', '#2f4a7d') + l('M-10-87L-11-78M10-87L11-78', '#2f4a7d', 4) }) +
  // Banco de trabajo
  r(44, 180, 272, 34, '#7d4c30') + r(36, 180, 8, 48, '#6a3f26') + r(316, 180, 8, 48, '#6a3f26') + r(24, 172, 312, 11, '#a96f43', 2) +
  g('translate(120 171)', r(-34, -3, 46, 4, '#fff') + r(-26, -6, 46, 4, '#ffe08a') + r(-30, -9, 42, 4, '#9fdcc0')) +
  g('translate(192 170)', p('M-32 0L-22-10H36L30 0z', '#fff') + r(-12, -8, 20, 5, '#3f7fd0') + r(12, -7, 14, 2, '#b8c2d3')) +
  g('translate(72 172)', r(-14, -30, 28, 30, '#3f7fd0', 3) + [[-9, '#e2574c', -8], [-3, '#f2b632', 2], [4, '#3fa66b', -3], [9, '#8a5cc2', 9]].map(([x, col, a]) => g(`translate(${x} -30) rotate(${a})`, r(-2.500, -24, 5, 26, col) + p('M-2.500-24L0-31L2.500-24z', '#f6cfae'))).join('') + r(-14, -22, 28, 5, 'rgba(255,255,255,.35)')) +
  // Impresora
  g('translate(278 172)', p('M-24-50H24V-28H-24z', '#fff') + r(-18, -46, 22, 4, '#e2574c') + r(-18, -39, 34, 2.500, '#b8c2d3') + r(-18, -34, 28, 2.500, '#b8c2d3') + r(-36, -32, 72, 32, '#49566f', 5) + r(-28, -14, 56, 4, TINTA, 2) + c(26, -24, 2.600, '#7be0a0')) +
  g('translate(366 226)', r(-18, -32, 36, 32, '#5e6b84', 3) + p('M-14-32L-20-46L-6-40L2-52L8-38L20-44L14-32z', '#fff'));

A.exe = () => sala('#8fd3d8', '#6fbfc6', '#7a8794') + ventana(24, 36, 62, 70) +
  // La página en construcción
  l('M132 226L148 30M284 226L268 30', '#a96f43', 7) + r(122, 18, 172, 178, TINTA, 5) + r(128, 24, 160, 166, '#fff', 2) +
  r(128, 24, 160, 26, '#2f7f4f') + t(138, 43, 'eXe', 19, '#fff', 'font-weight="700"') + r(190, 34, 60, 6, 'rgba(255,255,255,.6)', 3) +
  r(138, 58, 66, 50, '#ffe08a', 3) + c(156, 74, 8, '#f2b632') + p('M138 108L164 80L182 98L192 90L204 108z', '#3fa66b') +
  [0, 1, 2, 3].map(i => r(212, 62 + i * 12, i === 3 ? 40 : 66, 5, '#b8c2d3', 2)).join('') +
  r(138, 116, 66, 66, '#e6f0fb', 3) + [0, 1, 2].map(i => r(146, 125 + i * 18, 10, 10, i === 1 ? '#3fa66b' : '#fff', 2, `stroke="#3f7fd0" stroke-width="1.500"`) + r(162, 128 + i * 18, 32, 5, '#9db7dc', 2)).join('') + l('M148 148l3 3 5-6', '#fff', 1.800) +
  `<rect x="212" y="116" width="68" height="66" rx="3" fill="none" stroke="#8a97ab" stroke-width="2" stroke-dasharray="5 4"/>` +
  // Escalera de mano y quien coloca la pieza
  l('M302 226L316 140M358 226L340 140', '#d9a566', 6) + l('M309 180H350M305 204H354', '#d9a566', 5) + r(308, 135, 40, 7, '#d9a566', 2) +
  persona({ x: 328, y: 136, esc: 0.92, piel: PIEL.media, pelo: PELO.castano, peinado: 'melena', ropa: '#8a5cc2', pantalon: '#33415f', mira: -1, bi: [-34, -66, -54, -58], bd: [-6, -58, -44, -44],
    sobre: g('translate(-70 -46) rotate(-9)', r(-25, -25, 50, 50, '#e2574c', 4) + p('M-8-12L13 0L-8 12z', '#fff')) }) +
  // Piezas en el suelo
  g('translate(52 226)', r(-34, -34, 34, 34, '#f2b632', 3) + t(-25, -9, 'A', 24, '#fff', 'font-weight="700"') + r(2, -34, 34, 34, '#3f7fd0', 3) + l('M10-17L16-11L28-25', '#fff', 4) + g('rotate(-5)', r(-16, -70, 34, 34, '#3fa66b', 3) + p('M-9-42L0-56L5-49L9-53L14-42z', '#fff'))) +
  planta(384, 226, 0.7);

A.textos = () => sala('#c9bdf0', '#b1a2e3', '#8c7a63') + lampara(96, 14) +
  // Tablón con una fórmula
  r(150, 22, 158, 82, '#b98549', 4) + r(156, 28, 146, 70, '#fffdf4') +
  `<g font-family="Georgia, serif" font-style="italic">${t(168, 70, 'x =', 24, TINTA)}${t(212, 59, '−b ± √Δ', 18, TINTA)}${t(237, 86, '2a', 18, TINTA)}</g>` + l('M210 66H286', TINTA, 2) + c(162, 33, 2.500, '#e2574c') + c(296, 33, 2.500, '#e2574c') +
  // Archivador
  r(326, 92, 58, 136, '#5e6b84', 3) + [0, 1, 2].map(i => r(331, 98 + i * 43, 48, 37, '#7a879f', 2) + r(347, 112 + i * 43, 16, 5, '#e7ebf2', 2)).join('') +
  g('translate(331 141)', r(-10, -4, 50, 44, '#8d9ab2', 2) + r(6, 12, 16, 5, '#e7ebf2', 2) + [[-4, '#ffe08a'], [8, '#fff'], [20, '#9fdcc0']].map(([x, col]) => r(x, -16, 14, 13, col, 1)).join('')) +
  // Papeles que vuelan hacia el archivador
  [[300, 124, -14, '#fff', '#3f7fd0'], [268, 138, 12, '#ffe08a', '#b98549']].map(([x, y, a, col, li]) => g(`translate(${x} ${y}) rotate(${a})`, p('M-12-15H7L13-9V15H-12z', col) + p('M7-15L13-9H7z', '#b8c2d3') + [0, 1, 2, 3].map(i => r(-8, -6 + i * 5, i === 3 ? 9 : 16, 2, li)).join(''))).join('') +
  // Estantería
  r(22, 88, 108, 6, '#8c6a45', 1) + libros(28, 88, [[10, 34, '#e2574c'], [13, 40, '#2f4a7d'], [9, 30, '#f2b632'], [12, 36, '#3fa66b'], [10, 42, '#8a5cc2'], [14, 33, '#e7ebf2']]) +
  persona({ x: 190, piel: PIEL.clara, pelo: PELO.negro, peinado: 'flequillo', ropa: '#e2574c', mira: -1, gafas: true, bi: [-26, -62, -20, -54], bd: [26, -62, 4, -52] }) +
  mesa(60, 182, 214, 46, '#e7b777', '#b98549', 34) +
  // Ordenador de perfil
  g('translate(128 175)', r(-26, -6, 60, 6, '#49566f', 2) + r(-4, -14, 12, 10, '#49566f') + p('M-34-72H36V-14H-34z', TINTA) + r(-29, -67, 60, 48, '#f8fafc') + r(-24, -62, 28, 5, '#e2574c', 2) + [0, 1, 2, 3].map(i => r(-24, -52 + i * 8, i % 2 ? 40 : 50, 3, '#b8c2d3', 1)).join('')) +
  g('translate(86 175)', r(-18, -4, 34, 4, '#fff') + r(-16, -8, 34, 4, '#e7ebf2') + r(-19, -12, 34, 4, '#fff') + r(-15, -16, 30, 4, '#e7ebf2')) +
  g('translate(252 175)', p('M-8-18H8L6 0H-6z', '#f2b632') + l('M8-14q8 0 6 6t-7 4', '#f2b632', 3));

A.medios = () => r(0, 0, 400, 250, '#2f6d7a') + r(0, 226, 400, 24, '#27424c') +
  // Paneles acústicos
  [0, 1, 2].map(f => [0, 1, 2, 3, 4, 5].map(k => { const x = 14 + k * 44; const y = 16 + f * 36; return r(x, y, 40, 32, '#245863', 2) + ((k + f) % 2 ? [0, 1, 2, 3].map(i => p(`M${x + i * 10} ${y + 32}V${y}L${x + 10 + i * 10} ${y + 32}z`, '#2b6572')).join('') : [0, 1, 2].map(i => p(`M${x} ${y + i * 10.600}H${x + 40}L${x} ${y + 10.600 + i * 10.600}z`, '#2b6572')).join('')); }).join('')).join('') +
  // Rótulo
  l('M332 0V16', TINTA, 3) + r(292, 16, 84, 32, '#1b2b38', 6) + `<rect class="aire" x="297" y="21" width="74" height="22" rx="4" fill="#e2432f"/>` + t(334, 36.500, 'EN EL AIRE', 11, '#fff', 'font-weight="700" text-anchor="middle" data-k="en_el_aire"') +
  // Monitor con la onda de sonido
  r(30, 92, 104, 66, '#16222d', 4) + r(35, 97, 94, 56, '#0d161e') + l(`M38 125 ${Array.from({ length: 22 }, (_, i) => `M${40 + i * 4} ${125 - [4, 9, 16, 8, 20, 12, 6, 18, 22, 10, 5, 13, 20, 16, 8, 4, 12, 18, 9, 14, 6, 3][i]}V${125 + [4, 9, 16, 8, 20, 12, 6, 18, 22, 10, 5, 13, 20, 16, 8, 4, 12, 18, 9, 14, 6, 3][i]}`).join('')}`, '#57e0b0', 2.200) +
  persona({ x: 196, y: 226, piel: PIEL.morena, pelo: PELO.negro, peinado: 'melena', ropa: '#f2b632', mira: 0, cascos: true, boca: 'abierta', bi: [-28, -64, -16, -52], bd: [28, -64, 18, -54] }) +
  mesa(26, 180, 250, 48, '#d9a566', '#8c5a34', 36) +
  // Micrófono con brazo
  l('M262 172V120L226 102', '#1b2b38', 4) + c(262, 120, 4, '#5e6b84') + g('translate(220 112) rotate(20)', r(-9, -14, 18, 26, '#1b2b38', 8) + l('M-8-6H8M-8 0H8', '#5e6b84', 1.500)) +
  g('translate(82 173)', r(-34, -14, 72, 14, '#1b2b38', 3) + [0, 1, 2, 3, 4].map(i => l(`M${-26 + i * 13}-12V-3`, '#5e6b84', 2) + r(-29 + i * 13, -11 + (i * 5) % 7, 6, 3, ['#e2574c', '#f2b632', '#57e0b0'][i % 3])).join('')) + r(74, 158, 16, 16, '#16222d') +
  // Cámara en su trípode
  l('M338 158L318 226M338 158L358 226M338 158V222', '#16222d', 5) + r(330, 146, 16, 14, '#16222d') + r(318, 108, 58, 40, '#1b2b38', 5) + p('M318 118L298 108V146L318 138z', '#16222d') + r(296, 106, 6, 42, '#5e6b84', 2) + c(338, 98, 12, '#16222d') + c(338, 98, 4, '#5e6b84') + c(362, 98, 12, '#16222d') + c(362, 98, 4, '#5e6b84') + c(366, 118, 3, '#e2432f');

A.mates = () => sala('#a9cdf2', '#8bb8e8', '#b98549') +
  // Pizarra con la campana de Gauss
  r(26, 22, 226, 124, '#8c5a34', 4) + r(32, 28, 214, 112, '#2c5d4b') +
  p('M54 122C92 122 98 118 112 84S130 52 139 52S152 50 166 84S186 122 224 122z', '#f2d36b', 'opacity=".28"') +
  l('M46 122H234M139 128V42', '#dfeee6', 2) + l('M54 121C92 121 98 117 112 84S130 52 139 52S152 50 166 84S186 121 224 121', '#f2d36b', 3.200) +
  `<g font-family="Georgia, serif" font-style="italic">${t(44, 54, 'f′(x)', 18, '#dfeee6')}${t(182, 60, '∫ √2', 18, '#f7b2a5')}${t(134, 137, 'μ', 13, '#dfeee6')}</g>` + p('M52 92L84 92L52 70z', 'none', 'stroke="#9fd0f2" stroke-width="2.200"') + r(52, 86, 6, 6, 'none', 0, 'stroke="#9fd0f2" stroke-width="1.500"') +
  r(70, 146, 90, 5, '#8c5a34') + r(84, 143, 14, 3.500, '#fff', 1) + r(106, 143, 10, 3.500, '#f2d36b', 1) +
  // Escuadra colgada
  p('M274 24V104L320 104z', '#ffe08a') + p('M283 56V95L306 95z', '#a9cdf2') +
  persona({ x: 252, piel: PIEL.clara, pelo: PELO.castano, peinado: 'coleta', ropa: '#e2574c', pantalon: '#33415f', mira: -1, bi: [-32, -84, -44, -104], bd: [24, -66, 20, -46], sobre: r(-50, -110, 9, 4, '#fff', 1) }) +
  // Cuerpos geométricos
  mesa(40, 188, 150, 40) + g('translate(72 181)', p('M-20 0Q0 8 20 0L0-50z', '#8a5cc2') + p('M0-50L20 0Q10 5 0 5z', '#7449ab')) + g('translate(116 181)', c(0, -19, 19, '#f2b632') + p('M-19-19A19 19 0 0 0 19-19Q0-8-19-19z', '#dc9f1f')) +
  g('translate(160 181)', p('M-18-26L-2-34L18-28L2-20z', '#7be0a0') + p('M-18-26L2-20V4L-18-3z', '#3fa66b') + p('M2-20L18-28V-5L2 4z', '#2f8a56')) +
  // Máquina de Galton
  g('translate(344 226)', r(-38, -150, 76, 150, '#a96f43', 4) + r(-32, -144, 64, 138, '#fffdf4') + p('M-32-144H32L6-126H-6z', '#a96f43') +
    [0, 1, 2, 3, 4].map(f => Array.from({ length: f + 2 }, (_, k) => c((k - (f + 1) / 2) * 11, -114 + f * 12, 2, TINTA)).join('')).join('') +
    [0, 1, 2, 3, 4, 5, 6].map(k => r(-32 + k * 9.140, -52, 1.400, 46, '#b98549')).join('') +
    [1, 3, 6, 7, 5, 3, 1].map((n, k) => Array.from({ length: n }, (_, i) => c(-27.500 + k * 9.140, -10 - i * 6, 2.900, '#e2574c')).join('')).join('') + c(-4, -98, 2.900, '#e2574c') + c(10, -74, 2.900, '#e2574c'));

A.ciencias = () => sala('#c5e3a1', '#a9d07f', '#7f8c7a') +
  // Móvil del sistema solar
  l('M210 0V20M150 20H270M150 20V44M210 20V36M270 20V50', TINTA, 1.600) + c(210, 44, 13, '#f2b632') + c(150, 52, 8, '#3f7fd0') + p('M143 50q7 4 14-1', 'none', 'stroke="#9fdcc0" stroke-width="2.500"') + c(270, 58, 9, '#e0a35c') + `<ellipse cx="270" cy="58" rx="17" ry="4.500" fill="none" stroke="#b4512c" stroke-width="2.200" transform="rotate(-14 270 58)"/>` +
  // Caja entomológica
  r(24, 26, 98, 74, '#8c5a34', 3) + r(30, 32, 86, 62, '#fffdf4') +
  g('translate(52 50)', p('M0 0C-4-14-18-14-18-5C-18 2-8 4 0 2z', '#e2574c') + p('M0 0C4-14 18-14 18-5C18 2 8 4 0 2z', '#e2574c') + p('M0 2C-10 2-14 8-10 12C-5 15-1 8 0 4z', '#f2b632') + p('M0 2C10 2 14 8 10 12C5 15 1 8 0 4z', '#f2b632') + l('M0-5V11', TINTA, 2.600) + l('M0-5l-4-6M0-5l4-6', TINTA, 1)) +
  g('translate(94 50)', l('M-12-8L-5-3M12-8L5-3M-13 2H-6M13 2H6M-11 12L-5 7M11 12L5 7', TINTA, 1.500) + e(0, 3, 8, 11, '#2f7f4f') + e(0, -9, 5, 4, TINTA) + l('M0-7V14', '#1d5535', 1.300)) +
  g('translate(52 78)', l('M-9-7L-4-2M9-7L4-2M-9 8L-4 3M9 8L4 3', TINTA, 1.300) + c(0, 1, 8, '#d93d2f') + e(0, -7, 4.500, 3, TINTA) + l('M0-6V9', TINTA, 1.200) + c(-3.500, -1, 1.500, TINTA) + c(3.500, -1, 1.500, TINTA) + c(-3, 5, 1.500, TINTA) + c(3, 5, 1.500, TINTA)) +
  g('translate(94 79)', e(-9, -3, 10, 3.200, '#bfe4f6', 'transform="rotate(16 -9 -3)"') + e(9, -3, 10, 3.200, '#bfe4f6', 'transform="rotate(-16 9 -3)"') + e(-8, 2, 9, 2.800, '#bfe4f6', 'transform="rotate(-10 -8 2)"') + e(8, 2, 9, 2.800, '#bfe4f6', 'transform="rotate(10 8 2)"') + l('M0-4V12', '#3f7fd0', 2.600) + c(0, -6, 3, '#2f4a7d')) +
  // Ventana y telescopio
  ventana(306, 26, 72, 84) + l('M336 172L322 226M336 172L350 226', TINTA, 4) + g('translate(336 166) rotate(-38)', r(-36, -8, 34, 14, '#49566f', 3) + r(-4, -10, 52, 18, '#e7ebf2', 3) + r(44, -13, 9, 24, '#e2574c', 2)) +
  persona({ x: 196, piel: PIEL.oscura, pelo: PELO.negro, peinado: 'mono', ropa: '#3f7fd0', bata: true, mira: 1, bi: [-26, -64, -12, -50], bd: [30, -66, 30, -56] }) +
  // Poyata
  r(30, 184, 264, 44, '#f4f1e8') + r(24, 176, 276, 10, '#49566f', 2) + [0, 1, 2].map(i => r(40 + i * 86, 192, 74, 30, '#e3dccb', 2) + r(70 + i * 86, 197, 14, 4, '#8a97ab', 2)).join('') +
  g('translate(240 176)', r(-18, -6, 40, 6, TINTA, 2) + l('M14-6C24-26 14-40 4-44', TINTA, 6) + g('rotate(-28) translate(4 -38)', r(-6, -16, 11, 30, '#e7ebf2', 2) + r(-4, -24, 7, 9, TINTA) + r(-4, 14, 7, 7, TINTA)) + r(-12, -16, 26, 4, TINTA)) +
  g('translate(66 176)', p('M-6-46H6V-28L22-4Q24 0 18 0H-18Q-24 0-22-4L-6-28z', 'rgba(255,255,255,.75)') + p('M-14-16H14L22-4Q24 0 18 0H-18Q-24 0-22-4z', '#e2574c') + r(-8, -49, 16, 5, '#fff', 2) + c(-5, -10, 2.500, '#ffd0c8') + c(4, -6, 2, '#ffd0c8') + c(3, -22, 2.400, '#e2574c') + c(-2, -34, 2, '#e2574c')) +
  g('translate(108 176)', r(-10, -30, 6, 30, 'rgba(255,255,255,.8)', 3) + r(-10, -16, 6, 16, '#3f7fd0', 3) + r(-1, -30, 6, 30, 'rgba(255,255,255,.8)', 3) + r(-1, -21, 6, 21, '#3fa66b', 3) + r(8, -30, 6, 30, 'rgba(255,255,255,.8)', 3) + r(8, -12, 6, 12, '#f2b632', 3) + r(-14, -14, 32, 4, '#a96f43') + r(-14, -3, 32, 4, '#a96f43')) +
  // Globo terráqueo
  g('translate(150 176)', r(-12, -4, 24, 4, '#8c5a34', 2) + l('M0-4V-10', '#8c5a34', 4) + c(0, -26, 17, '#3f7fd0') + p('M-12-34Q-4-44 4-38Q6-32-2-30Q-4-22-9-22Q-14-28-12-34z', '#57ab73') + p('M4-24Q12-28 14-20Q8-10 4-14z', '#57ab73') + l('M-13-42A21 21 0 1 0 14-10', '#8c5a34', 2.200)) +
  planta(382, 226, 0.5);

A.ia = () => sala('#7f86d9', '#6a70c7', '#4a4f8f') + lampara(162, 4) +
  // Conversación: la pregunta y la respuesta
  p('M42 34H132Q142 34 142 44V74Q142 84 132 84H104L92 98L90 84H42Q32 84 32 74V44Q32 34 42 34z', '#fff') + r(46, 48, 80, 7, '#c9cdf2', 3) + r(46, 62, 52, 7, '#c9cdf2', 3) +
  p('M192 20H362Q372 20 372 30V102Q372 112 362 112H262L246 130L246 112H192Q182 112 182 102V30Q182 20 192 20z', '#ffe9a8') +
  r(196, 34, 70, 64, '#fff', 4) + c(214, 52, 8, '#f2b632') + p('M196 98V88L222 64L240 82L250 74L266 90V98z', '#3fa66b') + [0, 1, 2, 3].map(i => c(280, 42 + i * 16, 3.600, ['#e2574c', '#3f7fd0', '#3fa66b', '#8a5cc2'][i]) + r(290, 39 + i * 16, [62, 48, 66, 40][i], 6, '#d9b95c', 3)).join('') +
  persona({ x: 92, piel: PIEL.clara, pelo: PELO.cano, peinado: 'melena', ropa: '#e2574c', mira: 1, gafas: true, bi: [-24, -64, -6, -54], bd: [32, -66, 40, -62] }) +
  mesa(40, 184, 330, 44, '#f0c58a', '#a96f43', 32) +
  portatilConCara(196, 178, 0.135, '#5a3fb5', undefined, -14) + portatilConCara(268, 178, 0.17, '#e0562f', 'M-30,-120q30,52 60,0', -14) + portatilConCara(336, 178, 0.125, '#23749c', 'M-28,-110q28,20 56,0', -14) +
  g('translate(144 177)', p('M-8-18H8L6 0H-6z', '#fff') + l('M8-14q8 0 6 6t-7 4', '#fff', 3) + l('M-3-23q-3-4 0-8M3-23q-3-4 0-8', 'rgba(255,255,255,.7)', 1.800)) + g('translate(58 177)', r(-12, -4, 30, 4, '#3f7fd0') + r(-10, -8, 26, 4, '#f2b632'));

A.estudiar = () => sala('#f6b7c4', '#ec9caf', '#9d8577') + lampara(292, 4) + ventana(26, 34, 60, 66) +
  // El camino de ejercicios, que se abre según se acierta o no
  r(116, 22, 138, 92, '#8c5a34', 4) + r(121, 27, 128, 82, '#fffdf4') +
  l('M138 68H162M162 68L188 46H214M162 68L188 90H214', '#b8c2d3', 4) + l('M138 68H162L188 46H214', '#3fa66b', 4) +
  c(138, 68, 10, '#3f7fd0') + c(170, 61, 9, '#3fa66b') + c(196, 46, 10, '#3fa66b') + c(196, 90, 9, '#d8dee8') + c(228, 90, 9, '#d8dee8') + p('M228 33l4 8.400 9.200 1.200-6.700 6.400 1.700 9.200-8.200-4.500-8.200 4.500 1.700-9.200-6.700-6.400 9.200-1.200z', '#f2b632') +
  l('M134 68l3 3 6-6M166 61l3 3 5-5M192 46l3 3 6-6', '#fff', 2.200) +
  // La pregunta del tutor
  p('M318 46H374Q384 46 384 56V92Q384 102 374 102H362L352 118L346 102H318Q308 102 308 92V56Q308 46 318 46z', '#fff') + t(346, 91, '?', 46, '#5a3fb5', 'font-weight="700" text-anchor="middle"') +
  // Quien practica mecanografía
  persona({ x: 62, piel: PIEL.oscura, pelo: PELO.negro, peinado: 'rizado', ropa: '#2f6d7a', mira: 1, cascos: true, bi: [-24, -60, 22, -54], bd: [34, -66, 48, -54] }) +
  // Quien estudia con el tutor
  persona({ x: 268, piel: PIEL.clara, pelo: PELO.pelirrojo, peinado: 'coleta', ropa: '#3fa66b', mira: 1, gafas: true, bi: [-26, -62, -8, -53], bd: [28, -62, 14, -53] }) +
  mesa(18, 184, 172, 44, '#f0c58a', '#a96f43', 30) + mesa(212, 184, 176, 44, '#f0c58a', '#a96f43', 30) +
  // Ordenador, con las letras que hay que teclear
  r(146, 166, 10, 12, '#6b7284') + r(134, 174, 34, 4, '#5b6273', 2) + r(112, 116, 76, 52, TINTA, 4) + r(116, 120, 68, 44, '#0f7f86', 2) +
  [['a', '#fff'], ['s', '#ffe08a'], ['d', '#fff'], ['f', '#fff']].map(([x, col], i) => r(120 + i * 15.500, [130, 138, 126, 134][i], 13, 14, 'rgba(255,255,255,.18)', 2) + t(126.500 + i * 15.500, [141, 149, 137, 145][i], x, 12, col, 'font-weight="700" text-anchor="middle"')).join('') +
  p('M84 176L90 168H132L128 176z', '#e7ebf2') + p('M84 176H128V179H84z', '#b8c2d3') + l('M92 171H128M90 174H126', '#8a97ab', 1.600, 'stroke-dasharray="3 2" stroke-linecap="butt"') +
  // Portátil del tutor, cuaderno y temporizador con forma de tomate
  portatilConCara(346, 177, 0.15, '#5a3fb5', undefined, -14) +
  g('translate(271 177)', p('M-22 0L-18-8H24L28 0z', '#fff') + l('M3-8V0', '#b8c2d3', 1.500) + l('M-12-5H-2M-14-2H-2M8-5H18', '#9db7dc', 1.300)) +
  g('translate(228 177) scale(.8)', e(0, -15, 18, 16, '#e2432f') + p('M-18-15A18 16 0 0 0 18-15z', '#cb3524') + r(-18, -16, 36, 2, '#a82a1b') + p('M0-28L-11-34L-3-34L0-40L3-34L11-34z', '#3f8f5b') + l('M0-12V-7M-7-12.500V-9M7-12.500V-9', '#fff', 1.600)) +
  // Mochila
  g('translate(200 244)', l('M-8-38Q0-50 8-38', '#24508f', 4) + r(-18, -40, 36, 40, '#3f7fd0', 10) + r(-13, -20, 26, 18, '#2f63b0', 5) + l('M-13-13H13', '#ffe08a', 2));

A.leer = () => r(0, 0, 400, 250, '#b4764a') + r(0, 226, 400, 24, '#6d4630') +
  // Estanterías de pared a pared
  [0, 1, 2, 3].map(f => r(0, 52 + f * 52, 400, 6, '#8c5733') + r(0, 6 + f * 52, 400, 46, '#9a6239')).join('') + [0, 132, 264, 394].map(x => r(x, 0, 6, 226, '#8c5733')).join('') +
  (() => { const col = ['#e2574c', '#2f4a7d', '#f2b632', '#3fa66b', '#8a5cc2', '#f4f1e8', '#3f7fd0', '#d9885c', '#23304f', '#9fdcc0']; let s = ''; let k = 7;
    const azar = () => (k = (k * 73 + 41) % 1009) / 1009;
    [0, 1, 2, 3].forEach(f => [[8, 130], [140, 262], [272, 392]].forEach(([a, b], z) => { let x = a; while (x < b - 14) { const w = 7 + azar() * 7; const h = 26 + azar() * 16; if (azar() > 0.08) s += r(x.toFixed(1), (52 + f * 52 - h).toFixed(1), w.toFixed(1), h.toFixed(1), col[Math.floor(azar() * 10)], 1) + r(x.toFixed(1), (52 + f * 52 - h + 6).toFixed(1), w.toFixed(1), 2, 'rgba(255,255,255,.4)'); x += w + 1; } }));
    return s; })() +
  r(0, 0, 400, 226, 'rgba(60,25,5,.16)') +
  persona({ x: 150, piel: PIEL.media, pelo: PELO.negro, peinado: 'corto', ropa: '#3fa66b', mira: 0, boca: 'seria', bi: [-30, -60, -18, -58], bd: [30, -60, 18, -58] }) +
  persona({ x: 296, piel: PIEL.clara, pelo: '#3d6fb5', peinado: 'velo', ropa: '#3d6fb5', mira: -1, bi: [-26, -60, -14, -52], bd: [26, -60, 8, -52] }) +
  // Mesa de lectura
  r(66, 186, 284, 30, '#70452a') + r(56, 186, 10, 42, '#5a3620') + r(350, 186, 10, 42, '#5a3620') + r(40, 176, 336, 12, '#e0ab6b', 2) +
  g('translate(150 176)', p('M0-4Q-16-14-34-8V-30Q-16-36 0-26z', '#fff') + p('M0-4Q16-14 34-8V-30Q16-36 0-26z', '#eef2f6') + l('M0-26V-4', '#b8c2d3', 1.600) + p('M-36-8Q-16-13 0-2Q16-13 36-8V-4Q16-8 0 2Q-16-8-36-4z', '#e2574c')) +
  // Lámpara de lectura
  g('translate(224 176)', r(-14, -5, 28, 5, '#a9812f', 2) + r(-2.500, -44, 5, 40, '#c99b3c') + p('M-30-44Q-28-60 0-60T30-44z', '#2f7f4f') + `<path class="luz-mesa" d="M-28-43H28L64 0H-64z" fill="#fff0b0" opacity=".28"/>`) +
  // Portátil con teclado
  g('translate(296 176)', p('M-30-32H30L34 0H-34z', '#5e6b84') + p('M-34 0H34V4H-34z', '#49566f') + c(0, -16, 4, '#8a97ab')) +
  // Periódicos del día
  g('translate(82 176)', r(-24, -6, 48, 6, '#e7ebf2', 1) + r(-22, -12, 46, 6, '#fff', 1) + r(-25, -18, 48, 6, '#e7ebf2', 1) + p('M-22-18L-14-32H30L23-18z', '#fff') + p('M-11-30H26L25-27H-12.700z', TINTA) + l('M-14-24H4M-16-21H2M9-24H22M8-21H20', '#aeb8cc', 1.400)) +
  g('translate(356 176)', r(-18, -8, 34, 8, '#3f7fd0', 1) + r(-15, -15, 30, 7, '#f2b632', 1) + r(-18, -23, 32, 8, '#8a5cc2', 1)) +
  // Un gato dormido en el suelo
  g('translate(206 244) scale(.95)', e(0, -11, 28, 13, '#3a3240') + c(-22, -15, 11, '#3a3240') + p('M-31-20L-30-31L-23-25zM-21-26L-14-31L-13-20z', '#3a3240') + l('M26-8Q36 2 14 1Q0 2-8 1', '#3a3240', 6) + l('M-28-14q2 2 4 0M-21-14q2 2 4 0', '#f4f1e8', 1.200));

// El hueco de la escalera, de 150 × 250: con ventana arriba y la puerta de la calle abajo (en medio, el aula de los asistentes)
const tramo = () => r(0, 0, 150, 250, '#f4ead2') + r(0, 226, 150, 24, '#cdb98f') +
  Array.from({ length: 11 }, (_, i) => r(14 + i * 10.5, 226 - (i + 1) * 17, 136 - i * 10.5, 17.500, i % 2 ? '#d8c69d' : '#cfbb8e')).join('');
const baranda = () => l('M14 190L126 8', '#8c5a34', 5) + Array.from({ length: 6 }, (_, i) => l(`M${20 + i * 21} ${180 - i * 34}V${212 - i * 34}`, '#8c5a34', 2.500)).join('');
// Quien sube una caja con lo nuevo
A.escalera = () => tramo() + ventana(18, 18, 30, 38) + baranda() +
  persona({ x: 56, y: 172, esc: 0.72, piel: PIEL.morena, pelo: PELO.negro, peinado: 'corto', ropa: '#3fa66b', mira: 1, bi: [-22, -62, 6, -46], bd: [20, -74, 34, -46],
    sobre: r(8, -86, 56, 42, '#c98f52', 2) + r(8, -86, 56, 9, '#dba96b', 2) + p('M36-76l4.200 8.800 9.600 1.300-7 6.700 1.700 9.600-8.500-4.600-8.500 4.600 1.700-9.600-7-6.700 9.600-1.300z', '#ffe08a') });
// Los asistentes, en el hueco estrecho de la escalera: lo principal (la asistente con su cuaderno y la conversación) va en el
// centro, entre x = 110 y x = 290, porque en el edificio se ven solo unas 230 unidades del medio; en el aula se ve entero
const bocadillo = (x, y, w, h, cola, color, lineas) => r(x, y, w, h, color, 12) + p(cola, color) +
  lineas.map(([dx, dy, lw]) => l(`M${x + dx} ${y + dy}h${lw}`, '#8a6a7d', 3.2)).join('');
const destello = (x, y, n, color) => p(`M${x} ${y - n}Q${x + n * .18} ${y - n * .18} ${x + n} ${y}Q${x + n * .18} ${y + n * .18} ${x} ${y + n}Q${x - n * .18} ${y + n * .18} ${x - n} ${y}Q${x - n * .18} ${y - n * .18} ${x} ${y - n}z`, color);
A.asistentes = () => sala('#e6a3c0', '#d38bab', '#8a4766') + lampara(200, 2) +
  // Estantería con cuadernos, a la izquierda
  r(14, 44, 82, 150, '#9a5a3c', 3) + r(19, 49, 72, 140, '#7e4730') +
  [62, 108, 154].map((y) => r(19, y + 30, 72, 5, '#b8774f')).join('') +
  libros(22, 79, [[9, 27, '#3f7fd0'], [11, 29, '#f2b632'], [8, 25, '#3fa66b'], [10, 28, '#e2574c'], [9, 26, '#8a5cc2'], [10, 29, '#f4f1e8']]) +
  libros(22, 125, [[10, 28, '#e2574c'], [9, 26, '#9fdcc0'], [11, 29, '#3f7fd0'], [8, 24, '#f2b632'], [10, 28, '#23304f'], [9, 27, '#d9885c']]) +
  libros(22, 171, [[11, 29, '#8a5cc2'], [9, 27, '#f2b632'], [10, 28, '#3fa66b'], [9, 25, '#f4f1e8'], [10, 29, '#e2574c'], [8, 26, '#3f7fd0']]) +
  // Ventana y planta, a la derecha
  ventana(318, 40, 58, 72) + planta(352, 226, .9) +
  // La conversación: la pregunta y la respuesta, con un destello
  bocadillo(112, 22, 86, 46, 'M150 66L144 84L166 66z', '#fff', [[14, 16, 58], [14, 30, 40]]) +
  bocadillo(206, 46, 84, 52, 'M238 96L234 116L254 96z', '#fff6c9', [[30, 17, 42], [30, 31, 46], [30, 45, 28]]) + destello(222, 70, 9, '#f2b632') +
  // La asistente, con cascos, detrás de la mesa
  persona({ x: 200, y: 232, piel: PIEL.morena, pelo: PELO.negro, peinado: 'melena', ropa: '#3f7fd0', cascos: true, boca: 'abierta',
    bi: [-26, -70, -30, -54], bd: [24, -72, 34, -92] }) +
  mesa(108, 180, 184, 46, '#e7b777', '#b98549', 38) +
  // El cuaderno abierto sobre la mesa y una taza
  p('M156 175L198 168V179L156 184z', '#fffdf4') + p('M244 175L202 168V179L244 184z', '#f4efe0') + r(198, 167, 4, 13, '#c98b4a', 1) +
  l('M162 175.5l30-4.5M162 179l30-4.5M238 175.5l-30-4.5M238 179l-30-4.5', '#aeb8cc', 1.2) +
  r(262, 160, 14, 14, '#e2574c', 3) + l('M276 164q6 0 6 4t-6 4', '#e2574c', 2.4);
A.puerta = () => r(0, 0, 150, 250, '#f4ead2') + r(0, 226, 150, 24, '#cdb98f') + p('M18 226V92Q18 34 75 34T132 92V226z', '#8c5a34') + p('M26 226V94Q26 42 75 42T124 94V226z', '#2f7f4f') +
  p('M30 94Q30 46 73 46V96H30z', '#fff3c4') + p('M120 94Q120 46 77 46V96H120z', '#fff3c4') + l('M52 60L73 96M98 60L77 96M75 42V226', '#24633d', 3) + r(34, 108, 34, 50, '#24633d', 2) + r(82, 108, 34, 50, '#24633d', 2) + r(34, 168, 34, 48, '#24633d', 2) + r(82, 168, 34, 48, '#24633d', 2) +
  c(70, 146, 3.500, '#f2b632') + c(80, 146, 3.500, '#f2b632') + r(44, 236, 62, 10, '#b4512c', 2) + g('translate(75 18)', c(0, 0, 11, '#f2b632') + c(0, 0, 8, '#fffdf4') + l('M0 0V-5M0 0L4 2', TINTA, 1.600));

// La casa, junto al instituto: el tiempo, el barrio, el pan y la música
A.casa = () => sala('#f3c9a5', '#e3ac82', '#a8754a') + lampara(214, 10) +
  ventana(34, 34, 92, 74) + `<g class="de-dia">${c(104, 54, 11, '#f2b632')}</g>` +
  e(70, 66, 24, 10, '#fff') + c(62, 60, 12, '#fff') + c(78, 57, 14, '#fff') + l('M56 82l-4 10M70 82l-4 10M84 82l-4 10', '#3f7fd0', 3) +
  r(141, 38, 16, 70, '#fff', 8) + r(147, 62, 4, 36, '#e2574c', 2) + c(149, 98, 6.5, '#e2574c') + l('M153 50h3M153 60h3M153 70h3M153 80h3', '#8a97ab', 1.6) +
  // Plano del barrio
  r(264, 28, 112, 78, '#8c5a34', 3) + r(270, 34, 100, 66, '#eaf3da') + '<g transform="translate(6 0)">' + l('M264 84Q292 62 314 74T364 46', '#5aa7dd', 7) + l('M284 34V72M284 54H364M334 34V100', '#cdbf97', 4) +
  [[290, 40], [302, 40], [314, 40], [342, 64], [352, 64], [342, 82], [272, 92], [300, 88]].map(([x, y]) => r(x, y, 8, 8, '#d8693f')).join('') + p('M320 62C312 52 313 42 320 42S328 52 320 62z', '#e2574c') + c(320, 48.5, 2.6, '#fff') + '</g>' +
  // Atril y guitarra
  l('M62 168V224M62 206L46 226M62 206L78 226', TINTA, 4) + g('rotate(-5 62 150)', r(34, 130, 56, 40, TINTA, 3) + r(38, 133, 23, 33, '#fff') + r(63, 133, 23, 33, '#fff') +
    l('M41 141h17M41 148h17M41 155h17M66 141h17M66 148h17M66 155h17', '#aeb8cc', 1.4) + c(46, 154, 2.4, TINTA) + l('M48.4 154V143', TINTA, 1.4) + c(54, 150, 2.4, TINTA) + l('M56.4 150V139', TINTA, 1.4) + c(72, 151, 2.4, TINTA) + l('M74.4 151V140', TINTA, 1.4)) +
  g('translate(116 226) rotate(9)', r(-4, -128, 8, 70, '#6a3f26', 2) + r(-7, -140, 14, 16, '#4a2a18', 3) + e(0, -54, 18, 17, '#c4772f') + e(0, -24, 25, 24, '#c4772f') + c(0, -46, 8, '#4a2a18') + r(-9, -20, 18, 4, '#4a2a18', 1) + l('M-2-126V-18M2-126V-18', '#f4ead2', .9)) +
  persona({ x: 240, y: 204, piel: PIEL.media, pelo: PELO.castano, peinado: 'mono', ropa: '#3f7fd0', bi: [-27, -72, -13, -57], bd: [27, -72, 13, -57], sobre: p('M-11-78H11L13-40H-13z', '#fff') + l('M-11-78L-8-88M11-78L8-88', '#fff', 3) }) +
  // Encimera con el pan, la báscula y el horno
  r(170, 160, 136, 68, '#6fa08c') + r(178, 170, 56, 50, '#5d8e7a', 3) + r(242, 170, 56, 50, '#5d8e7a', 3) + r(200, 174, 12, 4, '#f4ead2', 2) + r(264, 174, 12, 4, '#f4ead2', 2) +
  r(304, 152, 88, 76, '#4d566b', 4) + r(314, 174, 68, 44, TINTA, 4) + r(319, 179, 58, 34, '#f2a13a', 3) + e(348, 206, 20, 9, '#b4702f') + r(319, 211, 58, 2.500, TINTA) + [320, 336, 360, 376].map(x => c(x, 163, 4, '#cfd8e3')).join('') +
  r(164, 150, 232, 11, '#e7b777', 2) + e(240, 145, 22, 7, '#f4dfb8') +
  p('M174 150Q172 130 196 130T218 150z', '#c98b4a') + l('M186 136l5 8M196 133l4 9M205 136l3 8', '#f4dfb8', 2.4) +
  p('M282 150L286 138H308L312 150z', '#e2574c') + e(297, 136, 18, 4, '#cfd8e3') + c(297, 145, 3.600, '#fff') +
  p('M336 150V122Q336 118 340 118H364Q368 118 368 122V150z', '#fffdf4') + p('M336 122L341 114H363L368 122z', '#e8dfc8') + p('M352 144V130M352 134q-7-1-7-6q7 0 7 6q0-6 7-6q0 5-7 6', 'none', 'stroke="#c98b4a" stroke-width="2"');

export const AULAS = A;
