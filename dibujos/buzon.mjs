// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// El buzón de la escuela (48 × 98), de pie sobre su poste, con una carta asomando por la ranura. La carta queda detrás de la
// chapa de abajo: al bajarla (estilos.css), parece que entra.
import { r, c, p, l, TINTA } from './piezas.mjs';

const borde = `stroke="${TINTA}" stroke-width="2.500" stroke-linejoin="round"`;
export const buzon = `<svg class="dibujo-buzon" viewBox="0 0 48 98" aria-hidden="true">` +
  r(20, 60, 8, 38, '#5e6b84', 0, borde) +
  p('M3 62V24Q3 6 24 6T45 24V62z', '#f2c230', borde) + p('M8 24Q9 11 24 10.500Q14 14 13 24z', '#ffe27a') +
  r(8, 27, 32, 7, TINTA, 2) +
  `<g class="carta">${r(12, 12, 24, 20, '#fff', 1.5, `stroke="${TINTA}" stroke-width="1.600"`)}${l('M13 13.500L24 22L35 13.500', TINTA, 1.600)}</g>` +
  p('M4.200 32.500H43.800V60.800H4.200z', '#f2c230') + l('M8 33H40', '#c8921c', 2) +
  r(13, 40, 22, 9, '#fffdf4', 1.5, `stroke="${TINTA}" stroke-width="1.400"`) + l('M16.500 43H31.500M16.500 46H27', '#8a97ab', 1.300) + c(24, 55, 2, TINTA) + '</svg>';
