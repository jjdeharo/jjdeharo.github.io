// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// El hormiguero de la tierra, junto a la escuela, en pantallas anchas (150 × 160). Cada hormiga recorre un camino cerrado por el centro de las
// galerías: va, da la vuelta en una cámara o fuera, en el montículo, y vuelve. Las mueve estilos.css; sin movimiento, se quedan repartidas.
import { p, c, e, g } from './piezas.mjs';

const HUECO = '#2b1a10', HORMIGA = '#c8552f';
// Tramos, de ida (I) y de vuelta (V). La boca está en 60 7; los cruces, en 66 76 y 64 102; las cámaras: A, a la derecha; B, la de las larvas; C, abajo
const IDA = 'Q57 21 60 48Q56 66 66 76', VUELTA = 'Q56 66 60 48Q57 21 60 7';
const aA = 'Q88 78 100 91C116 88 122 95 114 100C104 104 94 99 100 91Q88 78 66 76';
const baja = 'Q70 90 64 102', sube = 'Q70 90 66 76';
const aB = 'Q46 106 36 119C46 122 46 130 32 130C16 130 14 120 36 119Q46 106 64 102', aC = 'Q78 112 80 134C68 138 70 147 84 147C100 147 102 136 80 134Q78 112 64 102';
// Fuera: por la ladera del montículo hasta la hierba, y vuelta
const fueraD = 'L71 3Q76 9 88 12Q92 16 86 12Q76 8 71 2Z', fueraI = 'L49 3Q45 9 32 12Q28 16 34 12Q45 8 49 2Z';
// Camino, segundos que tarda y por dónde va al empezar (%), que es también donde se queda sin movimiento
const HORMIGAS = [
  ['M60 7' + IDA + aA + VUELTA + fueraD, 34, 30], ['M60 7' + IDA + aA + VUELTA + fueraD, 34, 78],
  ['M60 7' + IDA + baja + aB + sube + VUELTA + fueraI, 42, 12], ['M60 7' + IDA + baja + aB + sube + VUELTA + fueraI, 42, 50],
  ['M64 102' + aC + aB + 'Z', 30, 22], ['M64 102' + aC + aB + 'Z', 30, 66],
  ['M66 76' + aA + baja + aC + sube + 'Z', 38, 58], ['M66 76' + aA + baja + aC + sube + 'Z', 38, 8],
];
// Vista desde arriba, con patas a los dos lados, para que no parezca boca abajo al volver
const hormiga = ([camino, dura, donde]) => `<g class="hormiga" style="offset-path:path('${camino}');--d:${dura}s;--en:${donde}%;--ya:-${(dura * donde / 100).toFixed(1)}s">` +
  e(-4, 0, 3, 2, HORMIGA) + c(0, 0, 1.4, HORMIGA) + c(3.3, 0, 1.8, HORMIGA) + '<path d="M-1 0l-2.500 3.600M0 0v3.800M1 0l2.500 3.500M-1 0l-2.500-3.600M0 0v-3.800M1 0l2.500-3.500M4.500 .8l2.500 1.400M4.500-.8l2.500-1.400"/></g>';

export const hormiguero = () => `<svg class="hormiguero" viewBox="0 0 150 160" width="105" height="112" aria-hidden="true">` +
  g('translate(0 4)',
    p('M34 12q10-3 15-9 4-3 11-3t11 3q5 6 15 9z', '#805a3b') + e(60, 3, 6, 2.2, HUECO) + c(46, 9, 1.4, '#5b3b22') + c(72, 8, 1.5, '#5b3b22') + c(79, 11, 1.2, '#5b3b22')) +
  `<path d="M60 7Q57 21 60 48Q56 66 66 76Q70 90 64 102M66 76Q88 78 100 91M64 102Q46 106 36 119M64 102Q78 112 80 134" fill="none" stroke="${HUECO}" stroke-width="7" stroke-linecap="round"/>` +
  e(106, 96, 19, 9.5, HUECO) + e(32, 124, 21, 10.5, HUECO) + e(84, 142, 22, 10.5, HUECO) +
  [[26, 126], [33, 128], [39, 125]].map(([x, y]) => e(x, y, 4, 2.5, '#f3e6c8')).join('') +
  `<g fill="none" stroke="${HORMIGA}" stroke-width=".7" stroke-linecap="round">${HORMIGAS.map(hormiga).join('')}</g></svg>`;
