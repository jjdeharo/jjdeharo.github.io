// SPDX-License-Identifier: AGPL-3.0-or-later
// Monta index.html con el catálogo propio (datos/catalogo.json) y el repositorio de Vibe Coding Educativo.
// Uso: node herramientas/construir.mjs [--sin-red]   (con --sin-red usa la última copia del repositorio)
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { AULAS } from '../dibujos/aulas.mjs';
import { campana, antena, arboles, sol, luna } from '../dibujos/exterior.mjs';

const RAIZ = new URL('..', import.meta.url);
const leer = (f) => fs.readFileSync(new URL(f, RAIZ), 'utf8');
const json = (f) => JSON.parse(leer(f));
const hay = (f) => fs.existsSync(new URL(f, RAIZ));
const VCE = 'https://vibe-coding-educativo.github.io/app_edu/datos/recursos.json';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const llano = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const slug = (s) => llano(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

const temas = json('datos/temas.json');
const catalogo = json('datos/catalogo.json');
const { version } = json('package.json');

// 1. Los recursos de Vibe Coding Educativo que firma Juanjo de Haro
let mios;
if (!process.argv.includes('--sin-red')) {
  const r = await fetch(VCE);
  if (!r.ok) throw new Error(`El repositorio de Vibe Coding Educativo responde ${r.status}`);
  mios = (await r.json()).recursos.filter((x) => /juanjo de haro|juan jos[eé] de haro/i.test(x.autor));
  if (mios.length < 50) throw new Error(`Solo llegan ${mios.length} recursos: no se cambia nada`);
  fs.writeFileSync(new URL('datos/vce.json', RAIZ), JSON.stringify(mios.map(({ fecha, titulo, url, descripcion, tipo, areas, palabras_clave }) =>
    ({ fecha, titulo, url, descripcion, tipo, areas, palabras_clave })), null, 1) + '\n');
}
mios = json('datos/vce.json');
const porFecha = new Map(mios.map((x) => [x.fecha, x]));

// 2. El tema de una aplicación que aún no está en el catálogo propio
const temaDe = (x) => {
  const s = llano([x.titulo, x.descripcion, ...(x.palabras_clave || [])].join(' '));
  const tiene = (v, t) => (v || []).some((y) => y.includes(t));
  if (/exelearning|elpx/.test(s)) return ['exe'];
  if (/boletin|guia /.test(s) && tiene(x.tipo, 'Colección')) return [/boletin/.test(s) ? 'leer:prensa' : 'leer:guias'];
  if (/transcri|audio|video|sonido/.test(s)) return ['medios'];
  if (/inteligencia artificial|chatbot|prompt/.test(s) || tiene(x.tipo, 'Asistente')) return ['ia'];
  if (tiene(x.areas, 'Matemático') && x.areas.length < 3) return ['mates:numeros'];
  if ((tiene(x.areas, 'Ciencia y Tecnología') || tiene(x.areas, 'Sociales')) && x.areas.length < 3 && !tiene(x.areas, 'docencia')) return ['ciencias'];
  if (/votaci|en directo|tiempo real/.test(s)) return ['directo'];
  if (tiene(x.tipo, 'Juego') || /grupos|equipos|cooperativ/.test(s)) return ['grupos'];
  if (tiene(x.tipo, 'creación')) return ['crear'];
  return ['organizar'];
};
const corta = (s) => { const f = s.split(/(?<=\.)\s/)[0]; return f.length <= 140 ? f : f.slice(0, 137).replace(/\s+\S*$/, '') + '…'; };

const apps = [];
for (const a of catalogo) {
  if (a.fuera) continue; // está en Vibe Coding Educativo, pero no debe salir
  const x = a.vce && porFecha.get(a.vce);
  if (a.vce && !x) { console.warn(`Ya no está en Vibe Coding Educativo: ${a.nombre}`); continue; }
  apps.push({ ...a, url: a.url || x.url, alta: a.alta || (a.vce || '').slice(0, 10), palabras: [a.buscar, ...(x ? [x.titulo, x.descripcion, ...(x.palabras_clave || [])] : [])] });
}
const vistas = new Set(catalogo.map((a) => a.vce));
// El propio índice también está en Vibe Coding Educativo, pero no sale en sí mismo
for (const x of mios.filter((y) => !vistas.has(y.fecha) && y.url.replace(/\/$/, '') !== 'https://jjdeharo.github.io')) {
  console.warn(`Nueva en Vibe Coding Educativo: ${x.titulo}`);
  apps.push({ id: slug(x.titulo), url: x.url, alta: x.fecha.slice(0, 10), temas: temaDe(x), nombre: x.titulo.split(/:| [-—–] /)[0].trim(), frase: corta(x.descripcion), palabras: [x.titulo, x.descripcion, ...(x.palabras_clave || [])] });
}
// Las encontradas por herramientas/descubrir.mjs en GitHub
for (const x of hay('datos/descubiertas.json') ? json('datos/descubiertas.json') : []) {
  if (apps.some((a) => a.url.replace(/\/$/, '') === x.url.replace(/\/$/, ''))) continue;
  apps.push({ id: slug(x.nombre), url: x.url, alta: x.alta, temas: temaDe({ titulo: x.nombre, descripcion: x.frase, tipo: [], areas: [] }), nombre: x.nombre, frase: corta(x.frase), palabras: [] });
}

// 3. El orden: primero las que tienen sitio propio y, entre ellas, las últimas; los textos de la Biblioteca, al final.
// Las que llevan «orden» van delante de las demás, de menor a mayor (una colección y sus aplicaciones, seguidas)
const rango = ({ url: u, temas: [t] }) => (t.split(':')[0] === 'leer' ? 3 : /^https:\/\/(?!jjdeharo)[^/]+\.github\.io/.test(u) ? 0 : /jjdeharo\.github\.io\/(?!utilidades|app\/|labia)/.test(u) ? 1 : 2);
apps.reverse().sort((a, b) => (a.orden ? -1 : rango(a)) - (b.orden ? -1 : rango(b)) || (a.orden || 0) - (b.orden || 0));

const nombreTema = new Map(temas.map((t) => [t.id, t.nombre]));
for (const a of apps) for (const t of a.temas) if (!nombreTema.has(t.split(':')[0])) throw new Error(`Tema desconocido en ${a.id}: ${t}`);
const cuenta = (id) => apps.filter((a) => a.temas.some((t) => t.split(':')[0] === id)).length;

const imagen = (a) => {
  if (a.recorte) { const [aula, ...caja] = a.recorte; return `<svg class="captura" viewBox="${caja.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#d-${aula}" width="400" height="250"/></svg>`; }
  if (hay(`capturas/${a.id}.webp`)) return `<img class="captura" src="capturas/${a.id}.webp" width="640" height="400" loading="lazy" decoding="async" alt="">`;
  return `<svg class="captura" viewBox="0 0 400 250" aria-hidden="true"><use href="#d-${a.temas[0].split(':')[0]}"/></svg>`;
};
const busca = (v) => llano(v.filter(Boolean).join(' ')).replace(/\s+/g, ' ');
// Dónde está cada una: su tema y, si lo tiene, su apartado, con el color del aula. Dentro de un aula, web.js oculta la de esa aula
const temaPorId = new Map(temas.map((t) => [t.id, t]));
const donde = (a) => `<small class="donde">${a.temas.map((x) => {
  const [id, ap] = x.split(':'), t = temaPorId.get(id);
  const apartado = ap && (t.apartados || []).find(([i]) => i === ap)?.[1];
  return `<a href="#${id}${apartado ? `/${ap}` : ''}" data-t="${id}" style="--pared:${t.pared};--letra:${t.texto}">${esc(t.nombre)}${apartado ? ` › ${esc(apartado)}` : ''}</a>`;
}).join('')}</small>`;
// Toda la ficha abre la aplicación (.abrir la cubre entera), menos las etiquetas, que llevan a su aula
const ficha = (a) => `<article class="app" data-id="${a.id}"${a.alta ? ` data-alta="${a.alta}"` : ''} data-temas="${a.temas.join(' ')}" data-nombre="${esc(llano(a.nombre))}" data-cerca="${esc(busca([a.frase, a.buscar]))}" data-buscar="${esc(busca([a.nombre, a.frase, ...a.palabras, ...a.temas.map((t) => nombreTema.get(t.split(':')[0]))]))}">${imagen(a)}<a class="abrir" href="${esc(a.url)}" target="_blank" rel="noopener"><strong>${esc(a.nombre)}</strong></a><span>${esc(a.frase)}</span>${donde(a)}</article>`;

const aula = (t) => `<a class="aula${t.id === 'casa' ? ' casa' : ''}" style="--pared:${t.pared};--letra:${t.texto}" href="#${t.id}" id="aula-${t.id}" aria-describedby="frase-${t.id}"><svg viewBox="0 0 400 250" aria-hidden="true"><use href="#d-${t.id}"/></svg><em class="frase" id="frase-${t.id}" aria-hidden="true">${esc(t.frase)}</em><span class="losa"><b>${esc(t.nombre)}</b> <small>${cuenta(t.id)}<span class="oculto"> recursos</span></small></span></a>`;
// La escalera recorre todo el instituto: las últimas, unas cuantas al azar y, por la puerta, todas
const hueco = (d, ir, rotulo, ayuda) => `<a class="hueco" href="#${ir}" title="${ayuda}"><svg viewBox="0 0 150 250" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><use href="#d-${d}"/></svg><span class="losa"><b>${rotulo}</b></span></a>`;
const puerta = `<a class="hueco puerta" href="#todas" title="Todo, por orden alfabético"><svg viewBox="0 0 150 250" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><use href="#d-puerta"/></svg><span class="losa"><b>Todo</b></span></a>`;
const A = temas.map(aula);
const plantas = [...A.slice(0, 2), hueco('escalera', 'nuevas', 'Nuevas', 'Las últimas aplicaciones'), ...A.slice(2, 4), ...A.slice(4, 6), hueco('escalera2', 'azar', 'Al azar', 'Unos cuantos recursos al azar'), ...A.slice(6, 8), ...A.slice(8, 10), puerta, ...A.slice(10)].join('\n');
const defs = Object.entries(AULAS).map(([id, f]) => `<symbol id="d-${id}" viewBox="0 0 ${/escalera|puerta/.test(id) ? 150 : 400} 250">${f().replace(/(\d\.\d)0+(?=\D)/g, '$1')}</symbol>`).join('\n');

// Los grupos de Telegram, en un letrero del tejado: el icono de Telegram y, de cada grupo, su foto y su nombre
const TELEGRAM = 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z';
const grupos = `<div class="letrero grupos"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff"/><path fill="#229ed9" d="${TELEGRAM}"/></svg>` +
  [['chatgpt', 'ChatGPT-IA-edu', 'ChatGPTedu', 'Uso de la inteligencia artificial en educación: experiencias, herramientas y dudas.'],
    ['vce', 'Vibe Coding Educativo', 'vceduca', 'Creación de aplicaciones educativas con IA, describiendo con palabras lo que se quiere.'],
    ['edumedia', 'EduMedia-IAG', 'EduMediaIAG', 'IA generativa para crear audio, vídeo e imagen en las propuestas didácticas.'],
    ['exelearning', 'eXeLearning', 'eXeLearning', 'Ayuda y recursos para quienes crean materiales didácticos con el programa eXeLearning.']].map(([id, nombre, tg, trata]) =>
    `<a href="https://t.me/${tg}" target="_blank" rel="noopener" aria-describedby="trata-${id}"><img src="recursos/grupos/${id}.webp" width="160" height="160" alt=""><i class="oculto">Grupo de Telegram </i><span>${nombre.replace(/ (?=\w+$)/, ' <br>')}</span><small id="trata-${id}" aria-hidden="true"><b>${nombre}</b>${trata}</small></a>`).join('') + '</div>';

// Los últimos artículos del blog, en el tablón de anuncios que abre el letrero del tejado
const fecha = (f) => new Date(f + 'T12:00:00Z').toLocaleDateString('es', { day: 'numeric', month: 'long', timeZone: 'UTC', ...(f.slice(0, 4) !== String(new Date().getFullYear()) && { year: 'numeric' }) });
const articulos = json('datos/articulos.json').map((a) => `<li><a class="hoja" href="${esc(a.url)}" target="_blank" rel="noopener">` +
  (a.imagen ? `<img src="recursos/blog/${a.imagen}" width="${a.ancho}" height="${a.alto}" loading="lazy" decoding="async" alt="">` : '') +
  `<span><time datetime="${a.fecha}">${fecha(a.fecha)}</time><strong>${esc(a.titulo)}</strong><span class="resumen">${esc(a.resumen)}</span></span></a></li>`).join('\n');

const salida = leer('herramientas/plantilla.html')
  .replaceAll('{{TOTAL}}', apps.length).replaceAll('{{VERSION}}', version)
  // El sello cambia con los estilos y el programa, para que el navegador no muestre los de antes
  .replaceAll('{{SELLO}}', createHash('sha1').update(leer('recursos/estilos.css') + leer('recursos/web.js')).digest('hex').slice(0, 8))
  .replace('{{PLANTAS}}', () => plantas).replace('{{DIBUJOS}}', () => defs)
  .replace('{{ARTICULOS}}', () => articulos)
  .replace('{{TEJADO}}', () => campana + antena).replace('{{ASTROS}}', () => sol + luna).replace('{{GRUPOS}}', () => grupos)
  .replace('{{IZQUIERDA}}', () => arboles('izquierda')).replace('{{DERECHA}}', () => arboles('derecha'))
  .replace('{{FICHAS}}', () => apps.map(ficha).join('\n'))
  .replace('{{TEMAS}}', () => JSON.stringify(temas.map((t) => ({ ...t, total: cuenta(t.id) }))))
  // Todos los artículos del blog, para el buscador (web.js hace sus tarjetas)
  .replace('{{BLOG}}', () => JSON.stringify(hay('datos/blog.json') ? json('datos/blog.json') : []).replace(/</g, '\\u003c'));
fs.writeFileSync(new URL('index.html', RAIZ), salida);
const sinCaptura = apps.filter((a) => !a.recorte && !hay(`capturas/${a.id}.webp`)).map(({ id, url }) => ({ id, url }));
fs.writeFileSync(new URL('datos/sin-captura.json', RAIZ), JSON.stringify(sinCaptura, null, 1) + '\n');
console.log(`${apps.length} recursos · ${sinCaptura.length} sin captura · index.html ${(salida.length / 1024).toFixed(0)} KB`);
