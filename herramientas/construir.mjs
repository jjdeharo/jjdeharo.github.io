// SPDX-License-Identifier: AGPL-3.0-or-later
// Monta index.html con el catálogo propio (datos/catalogo.json) y el repositorio de Vibe Coding Educativo.
// Uso: node herramientas/construir.mjs [--sin-red]   (con --sin-red usa la última copia del repositorio)
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { AULAS } from '../dibujos/aulas.mjs';
import { campana, antena, arboles, sol, luna, quiosquero } from '../dibujos/exterior.mjs';

const RAIZ = new URL('..', import.meta.url);
const leer = (f) => fs.readFileSync(new URL(f, RAIZ), 'utf8');
const json = (f) => JSON.parse(leer(f));
const hay = (f) => fs.existsSync(new URL(f, RAIZ));
const VCE = 'https://vibe-coding-educativo.github.io/app_edu/datos/recursos.json';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const llano = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const slug = (s) => llano(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50);

const temas = json('datos/temas.json');
// Los temas y las frases de las aplicaciones en los otros idiomas (datos/idiomas/LL.json); web.js los pone al elegir idioma
const IDIOMAS = ['ca', 'gl', 'eu', 'en'];
const idiomas = Object.fromEntries(IDIOMAS.filter((l) => hay(`datos/idiomas/${l}.json`)).map((l) => [l, json(`datos/idiomas/${l}.json`)]));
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
// Dónde está cada una: su tema y, si lo tiene, su apartado, con el color del aula. Cada etiqueta lleva a la ficha en esa aula,
// que web.js busca y señala (#tema/apartado/id, o #tema/id en un aula sin apartados; ADR 12). Dentro de un aula, web.js
// oculta la de esa aula
const temaPorId = new Map(temas.map((t) => [t.id, t]));
const donde = (a) => `<small class="donde">${a.temas.map((x) => {
  const [id, ap] = x.split(':'), t = temaPorId.get(id);
  const apartado = ap && (t.apartados || []).find(([i]) => i === ap)?.[1];
  const sitio = t.apartados ? (apartado ? ap : 'otras') + '/' : '';
  return `<a href="#${id}/${sitio}${a.id}" title="Ver en su aula" data-ka="title:ver_en_aula" data-t="${id}" data-tn="${apartado ? x : id}" style="--pared:${t.pared};--letra:${t.texto}">${esc(t.nombre)}${apartado ? ` › ${esc(apartado)}` : ''}</a>`;
}).join('')}</small>`;
// Los recursos relacionados directamente (uno hecho a partir del otro, otra versión de la misma herramienta, una guía y sus
// ejemplos): se apuntan en una ficha del catálogo («relacionados») y salen en las dos. Las piezas de una colección dicen de
// cuál forman parte («coleccion»)
const porId = new Map(apps.map((a) => [a.id, a]));
const relacion = new Map();
for (const a of apps) for (const id of a.relacionados || []) {
  if (!porId.has(id)) { console.warn(`Relacionado que no está: ${a.id} → ${id}`); continue; }
  for (const [x, y] of [[a.id, id], [id, a.id]]) { if (!relacion.has(x)) relacion.set(x, []); if (!relacion.get(x).includes(y)) relacion.get(x).push(y); }
}
const enlace = (id) => `<a href="${esc(porId.get(id).url)}" data-r="${esc(id)}" target="_blank" rel="noopener" lang="es">${esc(porId.get(id).nombre)}</a>`;
const relacionados = (a) => {
  const r = relacion.get(a.id) || [], c = a.coleccion && porId.get(a.coleccion);
  return (c ? `<small class="relacion"><span data-k="forma_parte">Forma parte de:</span> ${enlace(a.coleccion)}</small>` : '') +
    (r.length ? `<small class="relacion"><span data-k="${r.length > 1 ? 'relacionados' : 'relacionado'}">${r.length > 1 ? 'Relacionados:' : 'Relacionado:'}</span> ${r.map(enlace).join(', ')}</small>` : '');
};
// Toda la ficha abre la aplicación (.abrir la cubre entera), menos las etiquetas, que llevan a su aula, y los relacionados.
// Lo que es de pago (los libros de Amazon) lo dice en la ficha y no cuenta en el total de «recursos libres». Los asistentes
// dicen que se abren en Gemini Notebook, que pide entrar con una cuenta de Google
const ficha = (a) => `<article class="app" data-id="${a.id}"${a.alta ? ` data-alta="${a.alta}"` : ''} data-temas="${a.temas.join(' ')}" data-nombre="${esc(llano(a.nombre))}" data-cerca="${esc(busca([a.frase, a.buscar]))}" data-buscar="${esc(busca([a.nombre, a.frase, ...a.palabras, ...a.temas.map((t) => nombreTema.get(t.split(':')[0]))]))}">${imagen(a)}<a class="abrir" href="${esc(a.url)}" target="_blank" rel="noopener"><strong lang="es">${esc(a.nombre)}</strong></a><span>${esc(a.frase)}</span>${relacionados(a)}${a.pago ? '<b class="pago" data-k="de_pago">De pago · Amazon</b>' : ''}${a.cuaderno ? '<b class="cuaderno" data-k="cuaderno_google">Gemini Notebook · cuenta de Google</b>' : ''}${donde(a)}</article>`;

// La de los asistentes está en el hueco estrecho de la escalera: su dibujo se recorta por los lados (lo principal va en el centro)
const ESTRECHAS = ['casa', 'asistentes'];
const aula = (t) => `<a class="aula${ESTRECHAS.includes(t.id) ? ' estrecha' : ''}" style="--pared:${t.pared};--letra:${t.texto}" href="#${t.id}" id="aula-${t.id}" aria-describedby="frase-${t.id}"><svg viewBox="0 0 400 250" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><use href="#d-${t.id}"/></svg><em class="frase" id="frase-${t.id}" aria-hidden="true" data-tf="${t.id}">${esc(t.frase)}</em><span class="losa"><b data-tn="${t.id}">${esc(t.nombre)}</b> <small>${cuenta(t.id)}<span class="oculto" data-k="sr_recursos"> recursos</span></small></span></a>`;
// La puerta, abajo en el centro, lleva a todo el instituto
const puerta = `<a class="hueco puerta" href="#todas" title="Todo, por orden alfabético" data-ka="title:hueco_todas_t"><svg viewBox="0 0 150 250" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><use href="#d-puerta"/></svg><span class="losa"><b><span class="ancho" data-k="hueco_todas">Todo</span><span class="estrecho" data-k="todo_instituto">Todo el instituto</span></b></span></a>`;
// Las aulas, planta a planta, en el orden de datos/temas.json; en la columna estrecha del centro, de arriba abajo, «Otros
// proyectos» (id casa, que antes era la casa de fuera), los asistentes y la puerta
const A = temas.filter((t) => !ESTRECHAS.includes(t.id)).map(aula), [casa, asistentes] = ESTRECHAS.map((id) => aula(temas.find((t) => t.id === id)));
const plantas = [...A.slice(0, 2), casa, ...A.slice(2, 4), ...A.slice(4, 6), asistentes, ...A.slice(6, 8), ...A.slice(8, 10), puerta, ...A.slice(10)].join('\n');
const defs = Object.entries(AULAS).map(([id, f]) => `<symbol id="d-${id}" viewBox="0 0 ${id === 'puerta' ? 150 : 400} 250">${f().replace(/(\d\.\d)0+(?=\D)/g, '$1')}</symbol>`).join('\n');

// La valla publicitaria, donde antes estaba la casa: unos ojos tras unas gafas amarillas, como el cartel de El gran
// Gatsby, y debajo un aviso que cambia. Encima, dos focos que de noche lo iluminan. Los avisos de Juanjo están en datos/valla.json, con su texto en los cinco idiomas,
// su enlace y la fecha hasta la que salen (inclusive); web.js los quita al pasar la fecha, sin tener que publicar. Si no
// hay ninguno vigente, pasan las novedades: los últimos recursos, que llevan a su ficha en su aula, y el último artículo
const hoy = new Date().toISOString().slice(0, 10);
const avisos = (hay('datos/valla.json') ? json('datos/valla.json') : []).filter((m) => m.texto?.es && m.url && (!m.hasta || m.hasta >= hoy));
for (const l of Object.keys(idiomas)) idiomas[l].valla = Object.fromEntries(avisos.map((m, i) => [i, m.texto[l]]).filter(([, v]) => v));
const destino = (u) => /^https?:/.test(u) ? ` href="${esc(u)}" target="_blank" rel="noopener"` : ` href="${esc(u)}"`;
const enSuAula = (a) => { const [id, ap] = a.temas[0].split(':'), t = temaPorId.get(id); const sitio = t.apartados ? ((t.apartados || []).some(([i]) => i === ap) ? ap : 'otras') + '/' : ''; return `#${id}/${sitio}${a.id}`; };
const recientes = apps.filter((a) => a.alta).sort((a, b) => b.alta.localeCompare(a.alta)).slice(0, 5);
const [ultimoArticulo] = json('datos/articulos.json');
const OJOS = '<svg class="ojos" viewBox="0 0 200 64" aria-hidden="true">' +
  [56, 144].map((x) => `<path d="M${x - 36} 32Q${x} 4 ${x + 36} 32Q${x} 60 ${x - 36} 32z" fill="#fffdf4"/><circle cx="${x}" cy="32" r="15" fill="#2f6fb5"/><circle cx="${x}" cy="32" r="10" fill="#3f8fd8"/><circle cx="${x}" cy="32" r="6.5" fill="#14182a"/><circle cx="${x + 4}" cy="27" r="3" fill="#fff"/><circle cx="${x}" cy="32" r="29" fill="none" stroke="#f2b632" stroke-width="6"/>`).join('') +
  '<path d="M80 26Q100 14 120 26" fill="none" stroke="#f2b632" stroke-width="6" stroke-linecap="round"/><path d="M27 27L6 20M173 27L194 20" fill="none" stroke="#f2b632" stroke-width="5" stroke-linecap="round"/></svg>';
// Un ciprés pegado a la pared, detrás del borde de la valla y más alto que ella (44 × 340)
const CIPRES = '<svg class="cipres-pared" viewBox="0 0 44 340" aria-hidden="true"><rect x="18" y="318" width="8" height="22" fill="#7a5136"/>' +
  '<path d="M22 0C38 70 45 200 40 318Q22 330 4 318C-1 200 6 70 22 0z" fill="#2f6b4a"/>' +
  '<path d="M24 22C32 90 35 200 32 298Q25 290 23 250C21 160 21 90 24 22z" fill="#3b7f59"/></svg>';
const valla = CIPRES + `<div class="valla" id="valla"><a class="rotulo-valla" href="#nuevas" data-k="valla_rotulo" title="Los últimos recursos" data-ka="title:hueco_nuevas_t">Novedades</a>` +
  `<div class="tablero"><span class="focos" aria-hidden="true"><i></i><i></i></span><div class="cartel">${OJOS}<ul class="avisos">` +
  avisos.map((m, i) => `<li class="suyo"${m.hasta ? ` data-hasta="${m.hasta}"` : ''}><a${destino(m.url)}><strong data-vm="${i}" lang="es">${esc(m.texto.es)}</strong></a></li>`).join('') +
  recientes.map((a) => `<li><a href="${enSuAula(a)}"><small data-k="valla_recurso">Nuevo recurso</small><strong>${esc(a.nombre)}</strong></a></li>`).join('') +
  (ultimoArticulo?.slug ? `<li><a href="#blog/${esc(ultimoArticulo.slug)}"><small data-k="valla_blog">En el blog</small><strong lang="es">${esc(ultimoArticulo.titulo)}</strong></a></li>` : '') +
  `</ul></div></div><span class="postes" aria-hidden="true"></span></div>`;

// Los grupos de Telegram, en un letrero del tejado: el icono de Telegram y, de cada grupo, su foto y su nombre
const TELEGRAM = 'M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z';
// Encima de los grupos, una línea que dice para qué son
const grupos = `<div class="letrero grupos"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff"/><path fill="#229ed9" d="${TELEGRAM}"/></svg><p class="lema" data-k="grupos_lema">Punto de encuentro y debate docente</p>` +
  [['chatgpt', 'ChatGPT-IA-edu', 'ChatGPTedu', 'Uso de la inteligencia artificial en educación: experiencias, herramientas y dudas.'],
    ['vce', 'Vibe Coding Educativo', 'vceduca', 'Creación de aplicaciones educativas con IA, describiendo con palabras lo que se quiere.'],
    ['edumedia', 'EduMedia-IAG', 'EduMediaIAG', 'IA generativa para crear audio, vídeo e imagen en las propuestas didácticas.'],
    ['exelearning', 'eXeLearning', 'eXeLearning', 'Ayuda y recursos para quienes crean materiales didácticos con el programa eXeLearning.']].map(([id, nombre, tg, trata]) =>
    `<a href="https://t.me/${tg}" target="_blank" rel="noopener" aria-describedby="trata-${id}"><img src="recursos/grupos/${id}.webp" width="160" height="160" alt=""><i class="oculto" data-k="grupo_telegram">Grupo de Telegram </i><span>${nombre.replace(/ (?=\w+$)/, ' <br>')}</span><small id="trata-${id}" aria-hidden="true"><b>${nombre}</b><span data-k="grupo_${id}">${trata}</span></small></a>`).join('') + '</div>';

// Los últimos artículos del blog, en el tablón de anuncios que abre el letrero del tejado. Cada hoja abre su artículo,
// que se lee en el mismo tablón (#blog/artículo); debajo, la lista de todos (la hace web.js)
const fecha = (f) => new Date(f + 'T12:00:00Z').toLocaleDateString('es', { day: 'numeric', month: 'long', timeZone: 'UTC', ...(f.slice(0, 4) !== String(new Date().getFullYear()) && { year: 'numeric' }) });
// En el letrero, un cartel luminoso por el que pasan los títulos de los tres últimos. La cinta lleva los títulos dos
// veces para que la vuelta no se note; su velocidad no depende de lo largos que sean (unos 6 caracteres por segundo)
const titulares = json('datos/articulos.json').slice(0, 3).map((a) => esc(a.titulo));
const pasada = titulares.map((t) => `<span>${t}</span><i>•</i>`).join('');
const luminoso = titulares.length ? `<span class="luminoso" aria-hidden="true" lang="es"><span class="cinta" style="--vuelta:${Math.round(titulares.join('   ').length / 6)}s">${pasada}${pasada}</span></span>` : '';
const articulos = json('datos/articulos.json').map((a) => `<li><a class="hoja" href="${a.slug ? `#blog/${esc(a.slug)}` : `${esc(a.url)}" target="_blank" rel="noopener`}">` +
  (a.imagen ? `<img src="recursos/blog/${a.imagen}" width="${a.ancho}" height="${a.alto}" loading="lazy" decoding="async" alt="">` : '') +
  `<span><time datetime="${a.fecha}" data-f="corta">${fecha(a.fecha)}</time><strong lang="es">${esc(a.titulo)}</strong><span class="resumen" lang="es">${esc(a.resumen)}</span></span></a></li>`).join('\n');

// El Diario de IA Educativa del día: en el escaparate del quiosco, la portada con la noticia principal; al abrirlo, el
// periódico con todos los titulares (herramientas/diario.mjs copia el número y sus dibujos)
const diario = hay('datos/diario.json') ? json('datos/diario.json') : null;
const dibujo = (n, clase = '') => n.imagen ? `<img${clase ? ` class="${clase}"` : ''} src="recursos/diario/${esc(n.imagen)}" width="600" height="340" loading="lazy" decoding="async" alt="">` : '';
const fechaDiario = diario ? diario.fecha_texto.replace(/^\w/, (l) => l.toUpperCase()) : '';
const quiosco = !diario ? '' : (() => {
  const [abre] = diario.noticias;
  return `<div class="prado"><a class="quiosco" id="quiosco" href="#diario" aria-describedby="quiosco-que"><span class="toldo" aria-hidden="true"></span><span class="rotulo-quiosco" aria-hidden="true" data-k="prensa">Prensa</span>` +
    `<span class="escaparate">${quiosquero}<span class="periodico"><span class="cabecera-periodico">Diario de IA Educativa</span><time datetime="${diario.fecha}" data-f="diario">${esc(fechaDiario)}</time>${dibujo(abre)}<strong lang="es">${esc(abre.titular)}</strong></span></span>` +
    `<em class="frase" id="quiosco-que" aria-hidden="true" data-k="quiosco_que">Las noticias de IA educativa de este día, en el Diario de IA Educativa</em></a></div>`;
})();
// La barra de arriba al leer una noticia y, al final, la anterior y la siguiente (web.js hace lo mismo con el blog)
const FLECHA = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
// Los rótulos llevan su clave de textos.js (que: noticia o articulo), para que web.js los traduzca
const Q = { noticia: 'Noticia', articulo: 'Artículo' };
const pasos = (volver, rotulo, antes, despues, que) => `<nav class="pasos" aria-label="Navegación" data-ka="aria-label:navegacion"><a class="a-portada" href="${volver}">${FLECHA('m12 19-7-7 7-7M19 12H5')}<span data-k="portada_diario">${rotulo}</span></a>` +
  `<span class="flechas">${antes ? `<a class="flecha" href="${esc(antes[0])}" rel="prev" title="${Q[que]} anterior: ${esc(antes[1])}" aria-label="${Q[que]} anterior" data-titulo="${esc(antes[1])}" data-ka="aria-label:ant_${que};title:ant_${que}|t">${FLECHA('m15 18-6-6 6-6')}</a>` : `<span class="flecha" aria-hidden="true">${FLECHA('m15 18-6-6 6-6')}</span>`}` +
  `${despues ? `<a class="flecha" href="${esc(despues[0])}" rel="next" title="${Q[que]} siguiente: ${esc(despues[1])}" aria-label="${Q[que]} siguiente" data-titulo="${esc(despues[1])}" data-ka="aria-label:sig_${que};title:sig_${que}|t">${FLECHA('m9 18 6-6-6-6')}</a>` : `<span class="flecha" aria-hidden="true">${FLECHA('m9 18 6-6-6-6')}</span>`}</span></nav>`;
const siguientes = (antes, despues, que) => !antes && !despues ? '' : `<nav class="vecinas" aria-label="${Q[que]} anterior y siguiente" data-ka="aria-label:vecinas_${que}">` +
  (antes ? `<a class="antes" href="${esc(antes[0])}"><small>${FLECHA('m15 18-6-6 6-6')}<span data-k="ant_${que}">${Q[que]} anterior</span></small><span lang="es">${esc(antes[1])}</span></a>` : '<span></span>') +
  (despues ? `<a class="despues" href="${esc(despues[0])}"><small><span data-k="sig_${que}">${Q[que]} siguiente</span>${FLECHA('m9 18 6-6-6-6')}</small><span lang="es">${esc(despues[1])}</span></a>` : '') + '</nav>';
const periodico = !diario ? '' : (() => {
  const [abre, ...resto] = diario.noticias;
  const piezas = resto.filter((n) => n.tipo !== 'breve'), breves = resto.filter((n) => n.tipo === 'breve');
  // Cada titular abre su noticia, que se lee en la misma ventana (#diario/noticia)
  const enlace = (n, dentro) => n.cuerpo ? `<a href="#diario/${esc(n.id)}" lang="es">${dentro}</a>` : `<a href="${esc(n.url)}" target="_blank" rel="noopener" lang="es">${dentro}</a>`;
  const fuera = (f) => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.texto)}</a>`;
  const portada = `<div class="portada-diario"><article class="abre">${enlace(abre, `${dibujo(abre)}<span><small>${esc(abre.antetitulo || abre.seccion)}</small><strong>${esc(abre.titular)}</strong><span class="entradilla">${esc(abre.entradilla)}</span></span>`)}</article>` +
    `<ul class="piezas">${piezas.map((n) => `<li>${enlace(n, `${dibujo(n)}<small>${esc(n.seccion)}</small><strong>${esc(n.titular)}</strong>`)}</li>`).join('')}</ul>` +
    (breves.length ? `<section class="breves" aria-labelledby="breves-titulo"><h3 id="breves-titulo" data-k="breves">Breves</h3><ul>${breves.map((n) => `<li lang="es">${n.texto ? `<p>${esc(n.texto)}</p><p class="breve-enlaces">${n.fuentes.map(fuera).join(' · ')}</p>` : enlace(n, esc(n.titular))}</li>`).join('')}</ul></section>` : '') +
    // La viñeta de Tiza y Algoritmo, con la noticia que comenta
    (diario.vineta ? `<section class="vineta-diario" aria-labelledby="vineta-titulo"><h3 id="vineta-titulo" data-k="vineta">La viñeta de Tiza y Algoritmo</h3><div class="tira" lang="es">${diario.vineta.paneles.join('')}</div>` +
      (diario.vineta.origen ? `<p class="vineta-origen"><span data-k="a_partir">A partir de</span> <a href="#diario/${esc(diario.vineta.origen.id)}" lang="es">${esc(diario.vineta.origen.titular)}</a>.</p>` : '') + '</section>' : '') + '</div>';
  // Al leer, una barra con la vuelta a la portada y las flechas a la noticia anterior y la siguiente, que se repiten,
  // con su titular, al final
  const leidas = [abre, ...piezas].filter((n) => n.cuerpo);
  const noticias = leidas.map((n, i) => `<article class="noticia" id="noticia-${esc(n.id)}" aria-labelledby="titular-${esc(n.id)}" hidden>` +
    pasos('#diario', 'Portada del diario', leidas[i - 1] && ['#diario/' + leidas[i - 1].id, leidas[i - 1].titular], leidas[i + 1] && ['#diario/' + leidas[i + 1].id, leidas[i + 1].titular], 'noticia') +
    `<small lang="es">${esc(n.antetitulo || n.seccion)}</small><h3 id="titular-${esc(n.id)}" tabindex="-1" lang="es">${esc(n.titular)}</h3><p class="entradilla" lang="es">${esc(n.entradilla)}</p>${dibujo(n)}` +
    `<div class="cuerpo-noticia" lang="es">${n.cuerpo}</div>` +
    (n.origen?.url ? `<p class="origen">${fuera({ url: n.origen.url, texto: n.origen.texto })}</p>` : '') +
    (n.fuentes.length ? `<section class="comprobado"><h4 data-k="comprobado">Comprobado en</h4><ul>${n.fuentes.map((f) => `<li>${fuera(f)}</li>`).join('')}</ul></section>` : '') +
    `<p class="en-el-diario"><a href="${esc(n.url)}" target="_blank" rel="noopener" data-k="en_el_diario">Escuchar, comentar o compartir esta noticia en el Diario</a></p>` +
    siguientes(leidas[i - 1] && ['#diario/' + leidas[i - 1].id, leidas[i - 1].titular], leidas[i + 1] && ['#diario/' + leidas[i + 1].id, leidas[i + 1].titular], 'noticia') + '</article>').join('');
  return portada + noticias;
})();

const salida = leer('herramientas/plantilla.html')
  .replaceAll('{{TOTAL}}', apps.filter((a) => !a.pago).length).replaceAll('{{VERSION}}', version)
  // El sello cambia con los estilos y el programa, para que el navegador no muestre los de antes
  .replaceAll('{{SELLO}}', createHash('sha1').update(leer('recursos/estilos.css') + leer('recursos/web.js') + leer('recursos/textos.js')).digest('hex').slice(0, 8))
  .replace('{{PLANTAS}}', () => plantas).replace('{{DIBUJOS}}', () => defs)
  .replace('{{ARTICULOS}}', () => articulos).replace('{{LUMINOSO}}', () => luminoso)
  .replace('{{ESTILO_DIARIO}}', () => diario?.vineta ? `<style>\n${diario.vineta.css.replace(/<\//g, '')}\n</style>` : '')
  .replace('{{QUIOSCO}}', () => quiosco).replace('{{PERIODICO}}', () => periodico).replace('{{FECHA_DIARIO}}', () => esc(fechaDiario))
  .replace('{{VALLA}}', () => valla).replace('{{TEJADO}}', () => campana + antena).replace('{{ASTROS}}', () => sol + luna).replace('{{GRUPOS}}', () => grupos)
  .replace('{{IZQUIERDA}}', () => arboles('izquierda')).replace('{{DERECHA}}', () => arboles('derecha'))
  .replace('{{FICHAS}}', () => apps.map(ficha).join('\n'))
  .replace('{{IDIOMAS}}', () => JSON.stringify(idiomas).replace(/</g, '\\u003c'))
  .replace('{{FECHA_ISO}}', () => diario?.fecha || '')
  .replace('{{TEMAS}}', () => JSON.stringify(temas.map((t) => ({ ...t, total: cuenta(t.id) }))))
  // Todos los artículos del blog, para el buscador (web.js hace sus tarjetas)
  .replace('{{BLOG}}', () => JSON.stringify(hay('datos/blog.json') ? json('datos/blog.json') : []).replace(/</g, '\\u003c'));
fs.writeFileSync(new URL('index.html', RAIZ), salida);
// El texto de cada artículo, para que los buscadores los encuentren también por lo que dicen dentro, palabra a palabra o
// por una frase exacta entre comillas. Se descarga solo cuando se busca (web.js); va como lo compara el buscador: sin
// tildes, en minúsculas y con todo lo que no es letra o número cambiado por un espacio
const textoDe = (html) => llano(html.replace(/<(script|style|svg|math)\b[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;|&#160;/g, ' ').replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&[a-z]+;/gi, ' '))
  .replace(/[^a-z0-9]+/g, ' ').trim();
const cuerpos = Object.fromEntries((hay('datos/blog.json') ? json('datos/blog.json') : []).filter((a) => hay(`recursos/blog/articulos/${a.slug}.html`))
  .map((a) => [a.slug, textoDe(leer(`recursos/blog/articulos/${a.slug}.html`))]));
fs.writeFileSync(new URL('recursos/blog/textos.json', RAIZ), JSON.stringify(cuerpos) + '\n');
for (const [l, d] of Object.entries(idiomas)) {
  const faltan = apps.filter((a) => !d.apps?.[a.id]).length + temas.filter((t) => !d.temas?.[t.id]).length;
  if (faltan) console.warn(`${l}: ${faltan} frases o temas sin traducir (salen en castellano)`);
}
const sinCaptura = apps.filter((a) => !a.recorte && !hay(`capturas/${a.id}.webp`)).map(({ id, url }) => ({ id, url }));
fs.writeFileSync(new URL('datos/sin-captura.json', RAIZ), JSON.stringify(sinCaptura, null, 1) + '\n');
console.log(`${apps.length} recursos · ${sinCaptura.length} sin captura · index.html ${(salida.length / 1024).toFixed(0)} KB`);
