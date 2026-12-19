// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// El buzón de la escuela (48 × 98), de pie sobre su poste, con una carta asomando por la ranura. La carta queda detrás de la
// chapa de abajo: al bajarla (estilos.css), parece que entra.
import { r, c, p, l, t, TINTA } from './piezas.mjs';

const borde = `stroke="${TINTA}" stroke-width="2.500" stroke-linejoin="round"`;
export const buzon = `<svg class="dibujo-buzon" viewBox="0 0 48 98" aria-hidden="true">` +
  r(20, 60, 8, 38, '#5e6b84', 0, borde) +
  p('M3 62V24Q3 6 24 6T45 24V62z', '#f2c230', borde) + p('M8 24Q9 11 24 10.500Q14 14 13 24z', '#ffe27a') +
  r(8, 27, 32, 7, TINTA, 2) +
  `<g class="carta">${r(12, 12, 24, 20, '#fff', 1.5, `stroke="${TINTA}" stroke-width="1.600"`)}${l('M13 13.500L24 22L35 13.500', TINTA, 1.600)}</g>` +
  p('M4.200 32.500H43.800V60.800H4.200z', '#f2c230') + l('M8 33H40', '#c8921c', 2) +
  r(13, 40, 22, 9, '#fffdf4', 1.5, `stroke="${TINTA}" stroke-width="1.400"`) + l('M16.500 43H31.500M16.500 46H27', '#8a97ab', 1.300) + c(24, 55, 2, TINTA) + '</svg>';

// El sello de la carta (64 × 80), con los bordes dentados y la escuela dibujada, con el gato en el tejado
const dientes = (largo, dx, dy) => Array.from({ length: largo / 8 }, () => `l${2 * dx} ${2 * dy}a2 2 0 0 0 ${4 * dx} ${4 * dy}l${2 * dx} ${2 * dy}`).join('');
export const sello = `<svg class="sello" viewBox="-1 -1 66 82" aria-hidden="true">` +
  p('M0 0' + dientes(64, 1, 0) + dientes(80, 0, 1) + dientes(64, -1, 0) + dientes(80, 0, -1) + 'z', '#fffdf4', 'stroke="#23304f" stroke-opacity=".35" stroke-width=".7"') +
  r(6, 6, 52, 68, '#bfe4f6') + c(48, 16, 5, '#ffd24d') + p('M6 56Q20 49 34 54T58 52V62H6z', '#6fb35c') +
  p('M12 34L32 20L52 34z', '#d85a3f') + r(15, 34, 34, 24, '#f3b73b') +
  r(18, 37, 12, 8, '#4b3f83') + r(34, 37, 12, 8, '#9fdcc0') + r(18, 48, 12, 8, '#ff9d7e') + r(34, 48, 12, 10, '#3f7fd0') +
  p('M37 24.500C36 20 38 17.500 39.500 17L39.300 13.800L41.300 15.300H43L45 13.800L44.800 18C46 20 46 25 45.500 30z', TINTA) +
  r(6, 62, 52, 12, '#d93d2f') + t(32, 70.5, 'BILATERIA', 7.2, '#fff', 'text-anchor="middle" font-weight="700" letter-spacing=".5"') + '</svg>';
// El matasellos (150 × 66): el redondel con la fecha, que pone web.js, y las ondas que cruzan el sello
export const matasellos = `<svg class="matasellos" viewBox="0 0 150 66" aria-hidden="true"><defs><path id="aro-matasellos" d="M9.500 33a23.500 23.500 0 0 1 47 0"/></defs>` +
  `<g fill="none" stroke="currentColor" stroke-width="2"><circle cx="33" cy="33" r="31"/><circle cx="33" cy="33" r="19" stroke-width="1.200"/>` +
  [15, 24, 33, 42, 51].map((y) => `<path d="M${33 + Math.sqrt(31 * 31 - (y - 33) ** 2) + 2} ${y}q7-5 14 0t14 0t14 0t14 0t14 0"/>`).join('') + '</g>' +
  `<g fill="currentColor" font-weight="700" text-anchor="middle"><text font-size="6.600" letter-spacing=".3"><textPath href="#aro-matasellos" startOffset="50%">ESCUELA BILATERIA</textPath></text>` +
  `<text class="dia" x="33" y="32" font-size="9.500"></text><text class="anyo" x="33" y="42" font-size="8.500"></text></g></svg>`;
