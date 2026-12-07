// SPDX-License-Identifier: AGPL-3.0-or-later
// Piezas con las que se montan los dibujos de las aulas. Todo en unidades del dibujo (400 × 250).

export const TINTA = '#23304f';
export const PIEL = { clara: '#f6cfae', media: '#e3ab80', morena: '#b97a52', oscura: '#7c4d35' };
export const PELO = { negro: '#2b2430', castano: '#6a3f26', rubio: '#d9a24a', cano: '#c9cbd3', pelirrojo: '#b4512c' };

export const r = (x, y, w, h, color, rx = 0, extra = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}"${rx ? ` rx="${rx}"` : ''} ${extra}/>`;
export const c = (x, y, radio, color, extra = '') => `<circle cx="${x}" cy="${y}" r="${radio}" fill="${color}" ${extra}/>`;
export const e = (x, y, rx, ry, color, extra = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}" ${extra}/>`;
export const p = (d, color, extra = '') => `<path d="${d}" fill="${color}" ${extra}/>`;
export const l = (d, color, ancho = 2, extra = '') =>
  `<path d="${d}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
export const t = (x, y, texto, tam, color, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${tam}" fill="${color}" ${extra}>${texto}</text>`;
export const g = (transform, dentro) => `<g transform="${transform}">${dentro}</g>`;

// Pared, zócalo y suelo
export const sala = (pared, zocalo, suelo) =>
  r(0, 0, 400, 250, pared) + (zocalo ? r(0, 172, 400, 56, zocalo) + r(0, 170, 400, 4, 'rgba(255,255,255,.35)') : '') +
  r(0, 226, 400, 24, suelo) + r(0, 226, 400, 3, 'rgba(0,0,0,.12)');

// Lámpara del techo: de noche se ve el haz de luz
export const lampara = (x, largo = 22, color = '#23304f') =>
  l(`M${x} 0V${largo}`, color, 2) + p(`M${x - 22} ${largo + 14}q3-16 22-16t22 16z`, color) +
  e(x, largo + 14, 14, 4, '#fff3c4') +
  `<path class="haz" d="M${x - 20} ${largo + 16}L${x - 92} 226H${x + 92}L${x + 20} ${largo + 16}z" fill="#ffe9a0"/>`;

export const ventana = (x, y, w, h, marco = '#fff') =>
  r(x - 5, y - 5, w + 10, h + 10, marco, 3) + r(x, y, w, h, 'var(--cielo-aula, #bfe4f6)') +
  `<g class="de-dia">${e(x + w * 0.3, y + h * 0.4, w * 0.16, h * 0.07, '#fff')}${e(x + w * 0.42, y + h * 0.35, w * 0.12, h * 0.07, '#fff')}</g>` +
  `<g class="de-noche">${c(x + w * 0.25, y + h * 0.3, 1.4, '#fff')}${c(x + w * 0.7, y + h * 0.2, 1.4, '#fff')}${c(x + w * 0.62, y + h * 0.66, 1.2, '#fff')}</g>` +
  l(`M${x + w / 2} ${y}V${y + h}M${x} ${y + h / 2}H${x + w}`, marco, 4) + r(x - 9, y + h + 4, w + 18, 6, marco, 2);

export const planta = (x, y, esc = 1, hoja = '#3f8f5b', maceta = '#d8693f') =>
  g(`translate(${x} ${y}) scale(${esc})`,
    p('M0-24C-4-48-26-56-30-58C-30-40-20-28 0-24z', hoja) + p('M0-24C2-52 22-64 28-66C32-44 18-28 0-24z', hoja) +
    p('M0-24C-12-50-6-72 0-82C8-70 12-48 0-24z', '#57ab73') + p('M-15-26H15L11 0H-11z', maceta) + r(-17, -30, 34, 8, maceta, 2));

// Una persona. El origen son los pies; mide unas 118 unidades de alto.
// bi y bd son el codo y la mano de cada brazo; mira: -1 izquierda, 0 de frente, 1 derecha; 'espalda' la deja de espaldas.
export function persona({ x, y = 226, esc = 1, piel = PIEL.clara, pelo = PELO.castano, peinado = 'corto', ropa = '#d9534f',
  pantalon = '#2f4a7d', mira = 0, espalda = false, bi = [-22, -66, -20, -46], bd = [22, -66, 20, -46], gafas = false,
  bata = false, barba = false, sentada = 0, cascos = false, boca = 'sonrisa', sobre = '' }) {
  const ox = mira * 4;
  const brazo = (b, lado) => l(`M${lado * 14} -82Q${b[0]} ${b[1]} ${b[2]} ${b[3]}`, bata ? '#eef2f6' : oscuro(ropa), 9.5) + c(b[2], b[3], 5.4, piel);
  const piernas = sentada === 'frente'
    ? l('M-7 -34V-6', pantalon, 13) + l('M7 -34V-6', pantalon, 13) + r(-17, -8, 16, 8, TINTA, 4) + r(1, -8, 16, 8, TINTA, 4)
    : sentada
    ? l(`M0 -46H${sentada * 24}V-6`, pantalon, 13) + r(sentada * 24 - (sentada > 0 ? 6 : 14), -8, 20, 8, TINTA, 4)
    : l('M-7 -46V-6', pantalon, 12.5) + l('M7 -46V-6', pantalon, 12.5) + r(-17, -8, 16, 8, TINTA, 4) + r(1, -8, 16, 8, TINTA, 4);
  const detras = {
    melena: p('M-17-106C-20-84-19-72-16-66H16C19-72 20-84 17-106z', pelo),
    coleta: mira >= 0 ? p('M-10-112C-26-112-28-92-22-78C-18-88-16-96-8-100z', pelo) : p('M10-112C26-112 28-92 22-78C18-88 16-96 8-100z', pelo),
    mono: c(0, -124, 8, pelo),
    rizado: [[-13, -112], [13, -112], [-15, -100], [15, -100], [0, -119], [-9, -118], [9, -118]].map(([a, b]) => c(a, b, 8, pelo)).join(''),
    velo: p('M-18-104C-20-82-20-74-22-62H22C20-74 20-82 18-104z', pelo),
  }[peinado] || '';
  const delante = espalda
    ? p('M-14.5-104A14.5 15 0 0 1 14.5-104Q15-92 9-89H-9Q-15-92-14.5-104z', pelo)
    : ({
      corto: p(`M-14.5-101Q-16-118 0-118.500T14.500-101Q12-109 4-109.500Q-6-110-10-106Q-13-104-14.500-101z`, pelo),
      melena: p('M-15-98Q-18-119 0-119T15-98Q12-108 4-110Q-8-108-15-98z', pelo),
      coleta: p('M-14.500-101Q-16-119 0-119T14.500-101Q8-110-2-110Q-11-109-14.500-101z', pelo),
      mono: p('M-14.500-101Q-16-119 0-119T14.500-101Q8-111 0-111T-14.500-101z', pelo),
      rizado: p('M-14-103Q-14-118 0-118T14-103Q8-110 0-109T-14-103z', pelo),
      flequillo: p('M-15-96Q-18-119 0-119T15-96L13-104H-13z', pelo),
      calvo: '',
      velo: p('M-17-96Q-19-121 0-121T17-96Q17-84 10-82Q14-96 11-104Q0-112-11-104Q-14-96-10-82Q-17-84-17-96z', pelo),
    }[peinado] || '');
  const cara = espalda ? '' :
    c(ox - 5, -101, 1.7, TINTA) + c(ox + 5, -101, 1.7, TINTA) +
    (boca === 'sonrisa' ? l(`M${ox - 4} -94.500q4 3.500 8 0`, '#8c3b35', 1.8) : boca === 'abierta' ? e(ox, -93.5, 3, 3.6, '#8c3b35') : l(`M${ox - 3} -94h6`, '#8c3b35', 1.8)) +
    (barba ? p('M-14-100Q-14-84 0-84T14-100Q11-92 6-95Q0-98-6-95Q-11-92-14-100z', pelo, 'opacity=".95"') + l(`M${ox - 3} -91q3 2 6 0`, '#f3d9c8', 1.6) : '') +
    (gafas ? `<g fill="none" stroke="${TINTA}" stroke-width="1.500"><circle cx="${ox - 5.5}" cy="-101" r="4.300"/><circle cx="${ox + 5.5}" cy="-101" r="4.300"/><path d="M${ox - 1.2}-101h2.400"/></g>` : '');
  const torso = bata
    ? p('M-17-76Q-17-88-6-88H6Q17-88 17-76L20-28H-20z', '#eef2f6') + p('M-5-88L0-70L5-88z', ropa) + l('M0-70V-30', '#cfd8e3', 1.6)
    : p('M-17-74Q-17-88-5-88H5Q17-88 17-74L15-42H-15z', ropa);
  return g(`translate(${x} ${y}) scale(${esc})`,
    (sentada === 'frente' ? piernas + '<g transform="translate(0 17)">' : '') + detras + (sentada === 'frente' ? '' : piernas) + r(-4.5, -92, 9, 9, oscuro(piel)) + torso +
    e(0, -101, 14, 15, piel) + (espalda ? '' : c(-14, -100, 3, piel) + c(14, -100, 3, piel)) +
    cara + delante +
    (cascos ? l('M-15-101A15 16 0 0 1 15-101', TINTA, 3.4) + r(-19, -107, 7, 13, '#e2574c', 3) + r(12, -107, 7, 13, '#e2574c', 3) : '') +
    (bi ? brazo(bi, -1) : '') + (bd ? brazo(bd, 1) : '') + sobre + (sentada === 'frente' ? '</g>' : ''));
}

// Cabeza y hombros vistos desde detrás, para el público o la clase en primer plano
export const deEspaldas = (x, y, esc, pelo, ropa, peinado = 'corto', extra = '') =>
  g(`translate(${x} ${y}) scale(${esc})`,
    p('M-32 34Q-32 2-10 0H10Q32 2 32 34z', ropa) + r(-6, -8, 12, 12, '#d9a27a') +
    (peinado === 'rizado' ? [[-12, -22], [12, -22], [-13, -32], [13, -32], [0, -40], [-8, -38], [8, -38], [0, -22], [0, -30]].map(([a, b]) => c(a, b, 9, pelo)).join('')
      : peinado === 'mono' ? e(0, -24, 15, 17, pelo) + c(0, -45, 8, pelo)
        : peinado === 'melena' ? p('M-17-26A17 18 0 0 1 17-26Q19-6 16 4H-16Q-19-6-17-26z', pelo)
          : e(0, -24, 15.5, 17, pelo) + p('M-15-20Q-12-4 0-4T15-20z', '#d9a27a', 'opacity=".9"') + e(0, -27, 15.5, 14, pelo)) + extra);

export function oscuro(hex, f = 0.86) {
  const n = parseInt(hex.slice(1), 16);
  return '#' + [16, 8, 0].map(d => Math.min(255, Math.round(((n >> d) & 255) * f)).toString(16).padStart(2, '0')).join('');
}

// Portátil con cara, como los de Memoria expandida
export const portatilConCara = (x, y, esc, color, boca = 'M-40,-118q40,40 80,0', mirada = 10) =>
  g(`translate(${x} ${y}) scale(${esc})`,
    r(-210, -306, 420, 270, '#5b6273', 16) + r(-194, -290, 388, 242, color, 6) +
    e(-66, -190, 31, 37, '#fff') + c(-66 + mirada, -192, 18, '#1b2047') + e(66, -190, 31, 37, '#fff') + c(66 + mirada, -192, 18, '#1b2047') +
    l(boca, '#fff', 14) + p('M-250,-36L250,-36L280,-8Q282,0 272,0L-272,0Q-282,0 -280,-8Z', '#98a0b3') + r(-40, -34, 80, 8, '#6b7284', 4));

export const mesa = (x, y, w, alto = 48, tablero = '#e7b777', patas = '#b98549', frente = 0) =>
  (frente ? r(x + 12, y, w - 24, frente, oscuro(patas, 1.06)) + r(x + 12, y + frente - 3, w - 24, 3, 'rgba(0,0,0,.15)') : '') + r(x + 8, y, 7, alto, patas) + r(x + w - 15, y, 7, alto, patas) + r(x, y - 7, w, 9, tablero, 2) + r(x + 4, y + 2, w - 8, 4, 'rgba(0,0,0,.12)');

export const libros = (x, y, lista, alto = 30) => {
  let px = x; let s = '';
  lista.forEach(([w, h, col]) => { s += r(px, y - h * alto / 30, w, h * alto / 30, col, 1) + r(px, y - h * alto / 30 + 5, w, 2.5, 'rgba(255,255,255,.45)'); px += w + 1; });
  return s;
};
