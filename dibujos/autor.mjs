// SPDX-License-Identifier: AGPL-3.0-or-later
// Dibujos: CC BY-SA 4.0, © 2026 Juan José de Haro
// El despacho de «Sobre el autor» (400 × 250): la caja de insectos del entomólogo, la estantería con sus libros y guías,
// la ventana y la mesa con el portátil encendido, una taza y la silla vacía, con el mismo trazo que las aulas.
import { r, c, e, p, l, g, TINTA, sala, lampara, ventana, planta, mesa, libros } from './piezas.mjs';

const insectos = g('translate(28 30)', r(0, 0, 104, 78, '#8c5a34', 3) + r(6, 6, 92, 66, '#fffdf4') +
  // mariposa, escarabajo, mariquita y libélula, clavados en fila
  g('translate(28 26)', p('M0 0C-4-14-18-14-18-5C-18 2-8 4 0 2z', '#e2574c') + p('M0 0C4-14 18-14 18-5C18 2 8 4 0 2z', '#e2574c') + p('M0 2C-10 2-14 8-10 12C-5 15-1 8 0 4z', '#f2b632') + p('M0 2C10 2 14 8 10 12C5 15 1 8 0 4z', '#f2b632') + l('M0-5V11', TINTA, 2.600)) +
  g('translate(74 26)', l('M-12-8L-5-3M12-8L5-3M-13 2H-6M13 2H6M-11 12L-5 7M11 12L5 7', TINTA, 1.500) + e(0, 3, 8, 11, '#2f7f4f') + e(0, -9, 5, 4, TINTA)) +
  g('translate(28 54)', l('M-9-7L-4-2M9-7L4-2M-9 8L-4 3M9 8L4 3', TINTA, 1.300) + c(0, 1, 8, '#d93d2f') + e(0, -7, 4.500, 3, TINTA) + c(-3.500, -1, 1.500, TINTA) + c(3.500, -1, 1.500, TINTA) + c(-3, 5, 1.500, TINTA) + c(3, 5, 1.500, TINTA)) +
  g('translate(74 56)', e(-9, -3, 10, 3.200, '#bfe4f6', 'transform="rotate(16 -9 -3)"') + e(9, -3, 10, 3.200, '#bfe4f6', 'transform="rotate(-16 9 -3)"') + l('M0-4V12', '#3f7fd0', 2.600) + c(0, -6, 3, '#2f4a7d')));

// Estantería de dos baldas con libros, guías y una lupa
const estanteria = r(272, 118, 112, 108, '#8c5a34', 3) + r(278, 124, 100, 96, '#6d4630') +
  r(278, 168, 100, 5, '#8c5a34') +
  libros(281, 168, [[9, 30, '#3f7fd0'], [7, 26, '#e2574c'], [10, 32, '#f2b632'], [8, 28, '#3fa66b'], [9, 30, '#7f86d9'], [7, 24, '#d8693f']], 36) +
  libros(281, 220, [[10, 30, '#23304f'], [8, 28, '#57ab73'], [9, 32, '#e2574c'], [7, 26, '#f2b632'], [10, 30, '#3f7fd0']], 40) +
  g('translate(352 210)', c(0, -8, 7, 'none', 'stroke="#23304f" stroke-width="2.500"') + l('M5-3L11 4', TINTA, 3));

export const despacho = `<svg class="despacho" viewBox="0 0 400 250" aria-hidden="true">` +
  sala('#d9e8c9', '#c3d9ae', '#a8754a') + lampara(200, 2) +
  insectos + ventana(160, 30, 70, 72) + estanteria +
  // la silla, con la chaqueta en el respaldo, vacía: el despacho es suyo, pero no se dibuja a nadie que se tome por él
  g('translate(150 226)', r(-22, -96, 44, 52, '#3f5f8f', 6) + p('M-20-94Q-24-70-16-50H16Q22-70 18-94Q0-100-20-94z', '#c0533f') + r(-24, -48, 48, 9, '#2c3446', 3) +
    l('M-18-39V0M18-39V0', '#2c3446', 4) + l('M-24 0H24', '#2c3446', 3)) +
  mesa(120, 180, 140, 46, '#e7b777', '#b98549', 22) +
  // portátil y un cuaderno sobre la mesa
  g('translate(214 173)', p('M-26 0H26L30 6H-30z', '#98a0b3') + r(-22, -30, 44, 30, '#5b6273', 3) + r(-19, -27, 38, 24, '#bfe4f6', 2) + l('M-13-19H8M-13-13H12M-13-7H4', '#3f7fd0', 2)) +
  g('translate(150 172)', r(-16, -4, 30, 6, '#fffdf4', 1) + l('M-12-1H8', '#c3cad6', 1.200)) +
  g('translate(246 172)', r(-7, -14, 14, 14, '#fffdf4', 2) + l('M7-10q6 0 6 5t-6 4', '#fffdf4', 2.500) + l('M-3-20q2-4 0-7M2-20q2-4 0-7', '#c3cad6', 1.300)) +
  planta(48, 226, 0.6) + '</svg>';
