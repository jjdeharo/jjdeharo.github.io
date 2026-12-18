// SPDX-License-Identifier: AGPL-3.0-or-later
// El banco de objetos (ADR 20): cada ficha enseña su recurso en un objeto de clase según su tipo. El marco de casi todos
// lo ponen los estilos (.objeto); aquí se dibujan los que llevan dentro algo propio: la libreta de los apuntes y la
// conversación de los bots.
export const TIPOS = {
  app: 'tableta', web: 'pantalla de ordenador', libro: 'lector de libros electrónicos', apuntes: 'libreta de espiral', documento: 'portapapeles',
  prensa: 'periódico', programa: 'ordenador portátil', bot: 'móvil con una conversación', asistente: 'videollamada', recopilacion: 'cajón de fichero',
};

const AZUL = '#2a4b9b', ROJO = '#c8372d', NEGRO = '#2b2f3a', VERDE = '#2e7d4f', GRIS = '#8b93a5';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const t = (x, y, tam, s, c = AZUL) => `<text x="${x}" y="${y}" font-size="${tam}" fill="${c}">${s}</text>`;
const l = (d, c = AZUL, w = 5) => `<path d="${d}" stroke="${c}" stroke-width="${w}"/>`;
const curva = (a, b, paso, f) => { let d = ''; for (let x = a; x <= b + 1e-9; x += paso) { const [u, v] = f(x); d += `${d ? 'L' : 'M'}${+u.toFixed(1)} ${+v.toFixed(1)}`; } return d; };
// El título, subrayado a mano con su mismo ancho
const titulo = (s, ancho) => t(125, 78, 50, esc(s), ROJO) + l(`M125 92q${Math.round(ancho / 2)} -7 ${ancho} 0`, ROJO, 4);

// La parábola y = x² y su tangente en x = 1 (y = 2x − 1), a la misma escala
const X = (x) => 250 + x * 62, Y = (y) => 345 - y * 62;
const helice = (signo) => curva(0, 420, 10, (x) => [140 + x, 205 + signo * 62 * Math.cos(x / 210 * 2 * Math.PI)]);
let peldanos = '';
for (let x = 0; x <= 420; x += 30) { const y = 62 * Math.cos(x / 210 * 2 * Math.PI); if (Math.abs(y) > 18) peldanos += `M${140 + x} ${(205 + y).toFixed(1)}V${(205 - y).toFixed(1)}`; }

// Lo escrito en la hoja de cada uno, sobre lo que trata, en su idioma
const HOJAS = {
  'matematiques-1': titulo('Derivades', 248) + l(`M130 ${Y(0)}H385M250 378V118`, NEGRO, 3) + l(curva(-1.85, 1.85, .1, (x) => [X(x), Y(x * x)])) +
    l(`M${X(.35)} ${Y(-.3)}L${X(2.2)} ${Y(3.4)}`, ROJO, 4) + `<circle cx="${X(1)}" cy="${Y(1)}" r="8" fill="${ROJO}"/>` + t(405, 190, 38, 'f(x) = x²') + t(405, 250, 38, 'f′(x) = 2x', ROJO),
  'matematiques-2': titulo('Matrius', 182) + t(125, 240, 50, 'A =') + l('M246 150q-26 72 0 144M382 150q26 72 0 144') + t(262, 208, 50, '2') + t(335, 208, 50, '1') + t(262, 280, 50, '0') + t(335, 280, 50, '3') + t(430, 240, 46, '|A| = 6', ROJO),
  'biologia-1': titulo('La cèl·lula', 248) + `<ellipse cx="270" cy="240" rx="145" ry="118" fill="#fbe3c8" stroke="#d98032" stroke-width="7"/><circle cx="265" cy="240" r="50" fill="#cdb7ea" stroke="#7a4fb5" stroke-width="5"/><circle cx="272" cy="236" r="15" fill="#7a4fb5"/>` +
    `<g fill="#f3a08f" stroke="${ROJO}" stroke-width="4"><ellipse cx="359" cy="187" rx="34" ry="18" transform="rotate(25 359 187)"/><ellipse cx="333" cy="311" rx="34" ry="18" transform="rotate(-20 333 311)"/></g>` +
    l('M344 180l8 14l9 -9l8 16M315 316l10 -12l9 10l12 -13', ROJO, 3) + l('M315 240H428M404 285L428 305', NEGRO, 3) + t(436, 251, 31, 'nucli') + t(436, 316, 31, 'membrana'),
  'biologia-2': titulo('El DNA', 165) + l(peldanos, GRIS) + l(helice(1), AZUL, 8) + l(helice(-1), ROJO, 8) + t(170, 352, 48, 'A – T', VERDE) + t(400, 352, 48, 'C – G', VERDE),
  python: titulo('Python', 166) + t(125, 170, 36, `<tspan fill="${ROJO}">for</tspan> i <tspan fill="${ROJO}">in</tspan> range(3):`) + t(170, 225, 36, `print(<tspan fill="${VERDE}">"Hola"</tspan>)`) + l('M130 262H590', GRIS, 3) + t(130, 325, 42, '→ Hola Hola Hola', NEGRO),
  programacions: titulo('Programació', 318) + ['Objectius', 'Activitats', 'Avaluació'].map((s, i) => `<rect x="135" y="${130 + i * 80}" width="46" height="46" rx="7" fill="#fff" stroke="${AZUL}" stroke-width="5"/>` + l(`M145 ${153 + i * 80}l12 14l28 -38`, VERDE, 7) + t(210, 168 + i * 80, 46, s)).join(''),
  'cursos-mit': titulo('Ondas', 152) + l('M130 215H590M130 320V118', NEGRO, 3) + l(curva(0, 440, 10, (x) => [130 + x, 215 - 62 * Math.sin(x / 220 * 2 * Math.PI)]), AZUL, 7) +
    l('M185 148V120M405 148V120M185 130H405M196 122l-11 8l11 8M394 122l11 8l-11 8', ROJO, 4) + t(322, 116, 42, 'λ', ROJO) + t(270, 355, 50, 'v = λ · f', ROJO),
};
// Unas líneas de un texto, de un ancho máximo en letras
const renglones = (s, n) => s.split(' ').reduce((r, p) => { if (r.length && (r.at(-1) + ' ' + p).length <= n) r[r.length - 1] += ' ' + p; else r.push(p); return r; }, []);

// Lo que pregunta alguien y lo que contesta el bot. Su icono, el que lleva en Telegram, es recursos/bots/ID.webp
const CHARLAS = {
  karla: { pregunta: '¿Cómo cambio el estilo de mi recurso?', respuesta: 'En el menú Estilos. Pulsa el que quieras y verás cómo queda.' },
  'bot-ia-educativa': { pregunta: '¿Qué se ha dicho de los cuadernos?', respuesta: 'Esto es lo que se ha comentado en los grupos:', lineas: 4 },
};
const globo = (x, y, ancho, filas, fondo, lineas = 0) => {
  const alto = 18 + filas.length * 19 + lineas * 13;
  return [`<rect x="${x}" y="${y}" width="${ancho}" height="${alto}" rx="11" fill="${fondo}"/>` + filas.map((s, i) => t(x + 11, y + 23 + i * 19, 14, esc(s), '#1d2b3a')).join('') +
    Array.from({ length: lineas }, (_, i) => `<rect x="${x + 11}" y="${y + 18 + filas.length * 19 + i * 13}" width="${[0.84, 0.7, 0.8, 0.45][i % 4] * (ancho - 22)}" height="6" rx="3" fill="#b9c3cf"/>`).join(''), y + alto + 10];
};

/** La libreta, con su hoja; `falta` avisa si el recurso no tiene la suya (sale el nombre). */
export const libreta = ({ id, nombre }, falta) => {
  if (!HOJAS[id]) falta(`Sin hoja en la libreta: ${id} (HOJAS, en dibujos/objetos.mjs)`);
  const hoja = HOJAS[id] || renglones(nombre, 18).slice(0, 4).map((s, i) => t(125, 78 + i * 66, 46, esc(s), i ? AZUL : ROJO)).join('');
  return `<svg class="captura" viewBox="0 0 640 400" aria-hidden="true"><use href="#d-libreta"/><g class="apunte">${hoja}</g></svg>`;
};
/** La conversación de un bot en el móvil. */
export const charla = ({ id, nombre, frase }, falta) => {
  if (!CHARLAS[id]) falta(`Sin conversación: ${id} (CHARLAS, en dibujos/objetos.mjs)`);
  const { pregunta, respuesta, lineas } = CHARLAS[id] || { pregunta: 'Hola', respuesta: frase };
  const [uno, y] = globo(36, 76, 156, renglones(pregunta, 18), '#d5f3c8'), [dos] = globo(8, y, 172, renglones(respuesta, 20), '#fff', lineas);
  const icono = CHARLAS[id] ? `<image href="recursos/bots/${id}.webp" x="8" y="6" width="50" height="50" clip-path="url(#redondo)"/>` : '';
  return `<svg class="captura" viewBox="0 0 200 360" aria-hidden="true"><path fill="#cfe0ee" d="M0 0H200V360H0z"/><path fill="#3a76a8" d="M0 0H200V62H0z"/><circle cx="33" cy="31" r="25" fill="#f3b73b"/>${icono}` +
    `<g class="apunte">${t(66, nombre.length > 12 ? 35.5 : 37, nombre.length > 12 ? 12.5 : 19, esc(nombre), '#fff')}${uno}${dos}</g><rect x="8" y="322" width="184" height="30" rx="15" fill="#fff"/><path d="M168 329l14 8-14 8 3-8z" fill="#3a76a8"/></svg>`;
};
/** Lo común a todas las libretas y conversaciones, una vez en la página. */
export const COMUN = `<linearGradient id="metal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0f4"/><stop offset=".5" stop-color="#9aa1ad"/><stop offset="1" stop-color="#5d6470"/></linearGradient><clipPath id="redondo"><circle cx="33" cy="31" r="25"/></clipPath>
<symbol id="d-libreta" viewBox="0 0 640 400"><rect x="46" y="20" width="588" height="378" rx="12" fill="#cfc6b0"/><rect x="42" y="14" width="588" height="378" rx="12" fill="#e9e2d0"/><rect x="38" y="6" width="588" height="380" rx="12" fill="#fffef8" stroke="#d8d1bf" stroke-width="2"/><path d="${Array.from({ length: 8 }, (_, i) => `M40 ${100 + i * 38}H625`).join('')}" stroke="#cfdcef" stroke-width="2.5"/><path d="M104 7V385" stroke="#ee9a9a" stroke-width="3"/>${Array.from({ length: 9 }, (_, i) => 34 + i * 41.5).map((y) => `<circle cx="68" cy="${y}" r="8" fill="#3a3f4a"/><path d="M68 ${y + 1}C50 ${y - 18} 14 ${y - 18} 10 ${y - 4}C7 ${y + 9} 24 ${y + 15} 40 ${y + 12}" fill="none" stroke="url(#metal)" stroke-width="8" stroke-linecap="round"/>`).join('')}</symbol>`;
