// SPDX-License-Identifier: AGPL-3.0-or-later
// Monta index.html con el catálogo propio (datos/catalogo.json) y el repositorio de Vibe Coding Educativo.
// Uso: node herramientas/construir.mjs [--sin-red]   (con --sin-red usa la última copia del repositorio)
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { AULAS, DONDE_DUERME, gatoDormido } from '../dibujos/aulas.mjs';
import { SERES } from '../dibujos/seres.mjs';
import { salonAncho, publico, escalera } from '../dibujos/salon.mjs';
import { despacho } from '../dibujos/autor.mjs';
import { conserjeria } from '../dibujos/conserjeria.mjs';
import { vestibulo } from '../dibujos/vestibulo.mjs';
import { TIPOS, COMUN, libreta, charla } from '../dibujos/objetos.mjs';
import { buzon, matas } from '../dibujos/buzon.mjs';
import { paginas as paginasDeAulas, ESCUDO } from './paginas.mjs';
import { videosPaginas } from './videos-paginas.mjs';
import { campana, antena, gato, arboles, pino, sol, luna, quiosquero } from '../dibujos/exterior.mjs';
import { hormiguero } from '../dibujos/hormiguero.mjs';
import { cajaDetras, cajaDelante } from '../dibujos/caja.mjs';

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

// Los vídeos del salón de actos (ADR 37): sus datos, de herramientas/videos.mjs. Cada uno se ve en la escuela, en #salon/ID
const videos = json('datos/videos.json');
const apps = [];
for (const a of catalogo) {
  if (a.fuera) continue; // está en Vibe Coding Educativo, pero no debe salir
  const x = a.vce && porFecha.get(a.vce);
  if (a.vce && !x) { console.warn(`Ya no está en Vibe Coding Educativo: ${a.nombre}`); continue; }
  apps.push({ ...a, url: a.url || (a.tipo === 'video' ? `https://jjdeharo.github.io/#salon/${a.temas[0].split(':')[1]}/${a.id}` : x.url), alta: a.alta || (a.vce || '').slice(0, 10), palabras: [a.buscar, ...(x ? [x.titulo, x.descripcion, ...(x.palabras_clave || [])] : [])] });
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

// El objeto en que se enseña cada recurso depende de su tipo (ADR 20), que se apunta en el catálogo. A una que acaba de entrar
// sola se le supone por su aula y su dirección hasta que se apunte
const suTipo = ({ tipo, cuaderno, url, temas: [t] }) => tipo || (cuaderno ? 'asistente' : /^https:\/\/t\.me\//.test(url) ? 'bot' : /^https:\/\/(github\.com|addons\.mozilla\.org|chromewebstore\.google\.com)\//.test(url) ? 'programa'
  : { 'leer:libros': 'libro', 'leer:pago': 'libro', 'leer:apuntes': 'apuntes', 'leer:prensa': 'prensa' }[t] || (t.startsWith('leer') ? 'web' : 'app'));
for (const a of apps) {
  if (!a.tipo) console.warn(`Sin tipo en el catálogo: ${a.id} (sale como «${suTipo(a)}»)`);
  a.tipo = suTipo(a);
  if (!TIPOS[a.tipo]) throw new Error(`Tipo desconocido en ${a.id}: ${a.tipo} (los que hay: ${Object.keys(TIPOS).join(', ')})`);
}
for (const a of apps) if (a.tipo === 'video' && !videos[a.id]?.es) throw new Error(`Faltan los datos del vídeo ${a.id}: node herramientas/videos.mjs ${a.id}`);
for (const id of Object.keys(videos)) if (!apps.some((a) => a.id === id)) console.warn(`Vídeo sin ficha en el catálogo: ${id}`);
// Cada vídeo, con su sitio dentro de su tema: el orden del libro de Biología (ADR 37)
for (const a of apps.filter((x) => x.tipo === 'video')) if (!a.lugar || apps.some((b) => b !== a && b.tipo === 'video' && b.temas[0] === a.temas[0] && b.lugar === a.lugar)) throw new Error(`Al vídeo «${a.id}» le falta su «lugar» en el tema, o lo comparte con otro`);
// Los vídeos que se están haciendo, para «Próximamente». El que ya tiene ficha en el catálogo deja de salir ahí
const proximos = Object.entries(json('datos/proximos.json')).filter(([id]) => !apps.some((a) => a.id === id)).map(([id, x]) => ({ id, ...x, imagen: hay(`recursos/videos/${id}-es.webp`) }));
const DIBUJADOS = { apuntes: libreta, bot: charla }; // los que no llevan captura
const enVertical = (a) => ['libro', 'documento'].includes(a.tipo);
const imagen = (a) => {
  if (a.tipo === 'video') return `<img class="captura" src="recursos/videos/${a.id}-es.webp" width="720" height="720" loading="lazy" decoding="async" alt="">`;
  if (DIBUJADOS[a.tipo]) return DIBUJADOS[a.tipo](a, console.warn);
  if (a.recorte) { const [aula, ...caja] = a.recorte; return `<svg class="captura" viewBox="${caja.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#d-${aula}" width="400" height="250"/></svg>`; }
  if (hay(`capturas/${a.id}.webp`)) return `<img class="captura" src="capturas/${a.id}.webp" ${enVertical(a) ? 'width="390" height="520"' : 'width="640" height="400"'} loading="lazy" decoding="async" alt="">`;
  return `<svg class="captura" viewBox="0 0 400 250" aria-hidden="true"><use href="#d-${a.temas[0].split(':')[0]}"/></svg>`;
};
const objeto = (a) => `<div class="objeto o-${a.tipo}"><div>${imagen(a)}</div></div>`;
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
// Cada relacionado lleva a su ficha dentro de Escuela Bilateria, en su aula y señalada (ADR 12), no al recurso directamente
const enlace = (id) => `<a href="${enSuAula(porId.get(id))}" lang="es">${esc(porId.get(id).nombre)}</a>`;
// El artículo del blog que presenta un recurso («articulo», su slug) se lee en el tablón de la escuela, como los demás
const delBlog = new Map(json('datos/articulos.json').filter((x) => x.slug).map((x) => [x.slug, x]));
const articuloDe = (a) => {
  if (!a.articulo) return '';
  const x = delBlog.get(a.articulo);
  if (!x) { console.warn(`${a.id}: su artículo aún no está en datos/articulos.json (node herramientas/blog.mjs): ${a.articulo}`); return ''; }
  return `<small class="relacion"><span data-k="articulo_blog">Artículo del blog:</span> <a href="#blog/${esc(x.slug)}" lang="es">${esc(x.titulo)}</a></small>`;
};
const relacionados = (a) => {
  const r = relacion.get(a.id) || [], c = a.coleccion && porId.get(a.coleccion);
  return articuloDe(a) + (c ? `<small class="relacion"><span data-k="forma_parte">Forma parte de:</span> ${enlace(a.coleccion)}</small>` : '') +
    (r.length ? `<small class="relacion"><span data-k="${r.length > 1 ? 'relacionados' : 'relacionado'}">${r.length > 1 ? 'Relacionados:' : 'Relacionado:'}</span> ${r.map(enlace).join(', ')}</small>` : '');
};
// Toda la ficha abre la aplicación (.abrir la cubre entera), menos las etiquetas, que llevan a su aula, y los relacionados.
// El PDF o EPUB de un documento (`archivo`, uno o uno por idioma) se puede leer en PageKeeper desde la ficha ampliada (ADR 19).
// Lo que es de pago (los libros de Amazon) lo dice en la ficha y no cuenta en el total de «recursos libres». Los asistentes
// dicen que se abren en Gemini Notebook, que pide entrar con una cuenta de Google
// Los que tienen PDF o EPUB se leen en el lector de la escuela (ADR 32 y 33): sus páginas, si es un PDF, y su tamaño, de datos/documentos.json
const documentos = json('datos/documentos.json');
// Uno que está en los dos formatos lleva `formatos`, con `pdf` y `epub`, en vez de `archivo`: el PDF hace de principal (ADR 34)
const porLengua = (x) => (!x ? {} : typeof x === 'string' ? { es: x } : x);
const archivosDe = (a) => porLengua(a.formatos ? a.formatos.pdf || a.formatos.epub : a.archivo), epubDe = (a) => (a.formatos?.pdf ? porLengua(a.formatos.epub) : {});
const docDe = (a) => {
  const suyos = Object.entries(archivosDe(a)).filter(([, u]) => /\.(pdf|epub)$/i.test(u)); if (!suyos.length) return '';
  const esPdf = (u) => /\.pdf$/i.test(u), d = documentos[a.id], faltan = suyos.filter(([l, u]) => !d?.[l] || (esPdf(u) && !hay(`recursos/documentos/datos/${a.id}-${l}.json`))).map(([l]) => l);
  // Un EPUB puede no tener DOI ni licencia: entonces la cita lleva a su página y la ficha no habla de licencia
  if (faltan.length || !a.cita || (suyos.some(([, u]) => esPdf(u)) && (!a.doi || !a.licencia))) { console.warn(`${a.id}: no se puede leer en el lector (${faltan.length ? `faltan sus datos en ${faltan}: node herramientas/documentos.mjs ${a.id}` : 'le falta doi, licencia o cita'})`); return ''; }
  const de = (que) => Object.fromEntries(suyos.filter(([l]) => d[l][que]).map(([l]) => [l, d[l][que]]));
  return ` data-doc="${esc(JSON.stringify({ paginas: de('paginas'), bytes: de('bytes'), doi: a.doi, licencia: a.licencia, cita: a.cita }))}"`;
};
// La reseña de un libro propio, en los cinco idiomas (datos/resenas.json), y sus precios en Amazon.es, con IVA (`precios`, en el catálogo): los dos
// salen en la ficha ampliada, la reseña en vez de la frase (ADR 40)
const resenas = json('datos/resenas.json');
const libroPropio = (a) => (resenas[a.id] ? ` data-resena="${esc(JSON.stringify(resenas[a.id]))}"` : '') + (a.precios ? ` data-precios="${esc(JSON.stringify(a.precios))}"` : '');
const ficha = (a) => `<article class="app" data-id="${a.id}"${libroPropio(a)}${a.alta ? ` data-alta="${a.alta}"` : ''} data-temas="${a.temas.join(' ')}"${a.archivo || a.formatos ? ` data-archivo="${esc(JSON.stringify(archivosDe(a)))}"` : ''}${a.formatos?.pdf && a.formatos.epub ? ` data-epub="${esc(JSON.stringify(epubDe(a)))}"` : ''}${docDe(a)}${a.lugar ? ` data-lugar="${a.lugar}"` : ''}${a.tipo === 'video' ? ` data-video="${esc(JSON.stringify(videos[a.id]))}"` : ''} data-nombre="${esc(llano(a.nombre))}" data-cerca="${esc(busca([a.frase, a.buscar]))}" data-buscar="${esc(busca([a.nombre, a.frase, ...a.palabras, ...a.temas.map((t) => nombreTema.get(t.split(':')[0]))]))}">${objeto(a)}<a class="abrir" href="${esc(a.url)}" target="_blank" rel="noopener"><strong lang="es">${esc(a.nombre)}</strong></a><span>${esc(a.frase)}</span>${relacionados(a)}${a.pago ? '<b class="pago" data-k="de_pago">De pago · Amazon</b>' : ''}${a.cuaderno ? '<b class="cuaderno" data-k="cuaderno_google">Gemini Notebook · cuenta de Google</b>' : ''}${donde(a)}</article>`;

// La de los asistentes está en el hueco estrecho de la escalera: su dibujo se recorta por los lados (lo principal va en el centro)
const ESTRECHAS = ['casa', 'asistentes'];
const aula = (t) => `<a class="aula${ESTRECHAS.includes(t.id) ? ' estrecha' : ''}" style="--pared:${t.pared};--letra:${t.texto}" href="#${t.id}" id="aula-${t.id}" aria-describedby="frase-${t.id}"><svg viewBox="0 0 400 250" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><use href="#d-${t.id}"/></svg><em class="frase" id="frase-${t.id}" aria-hidden="true" data-tf="${t.id}">${esc(t.frase)}</em><span class="losa"><b data-tn="${t.id}">${esc(t.nombre)}</b> <small>${cuenta(t.id)}<span class="oculto" data-k="sr_recursos"> recursos</span></small></span></a>`;
// La puerta, abajo en el centro, lleva a toda la escuela, con el total como las aulas: todo lo que hay, también los libros
// de pago (que no cuentan en los «recursos libres» de la descripción)
const puerta = `<a class="hueco puerta" href="#todas" title="Todo, por orden alfabético" data-ka="title:hueco_todas_t"><svg viewBox="0 0 150 250" aria-hidden="true" preserveAspectRatio="xMidYMax meet"><use href="#d-puerta"/></svg><span class="losa"><b><span class="ancho" data-k="hueco_todas">Todo</span><span class="estrecho" data-k="todo_instituto">Toda la escuela</span></b> <small>${apps.length}<span class="oculto" data-k="sr_recursos"> recursos</span></small></span></a>`;
// Las aulas, planta a planta, en el orden de datos/temas.json; en la columna estrecha del centro, de arriba abajo, «Otros
// proyectos» (id casa, que antes era la casa de fuera), los asistentes y la puerta
// El salón de actos está en el sótano (ADR 37), con la misma sala dibujada más ancha y la escalera por la que se baja
const sotano = aula(temas.find((t) => t.id === 'salon')).replace('class="aula"', 'class="aula salon"').replace('viewBox="0 0 400 250"', 'viewBox="0 0 1000 100"').replace('href="#d-salon"', 'href="#d-salon-ancho"').replace('<a ', `<a data-proximos="${esc(JSON.stringify(proximos))}" `) + `<svg class="escalera" viewBox="0 0 128 151" preserveAspectRatio="none" aria-hidden="true">${escalera()}</svg><a class="cartel-salon" href="#salon" tabindex="-1" aria-hidden="true"><span data-tn="salon">${esc(temas.find((t) => t.id === 'salon').nombre)}</span> <small>${cuenta('salon')}</small><svg viewBox="0 0 12 12"><path d="M2 2l8 8M10 3.500V10H3.500"/></svg></a>`;
const A = temas.filter((t) => !ESTRECHAS.includes(t.id) && t.id !== 'salon').map(aula), [casa, asistentes] = ESTRECHAS.map((id) => aula(temas.find((t) => t.id === id)));
// El buzón (ADR 25): en escritorio, de pie en el césped, entre la escuela y el quiosco; en tableta y móvil, junto a la puerta
const buzonFachada = `<a class="buzon-fachada" href="#buzon">${buzon}${matas}<span data-k="buzon">Buzón</span></a>`;
const plantas = [...A.slice(0, 2), casa, ...A.slice(2, 4), ...A.slice(4, 6), asistentes, ...A.slice(6, 8), ...A.slice(8, 10), puerta, buzonFachada, ...A.slice(10), sotano].join('\n');
const defs = Object.entries({ ...AULAS, despacho, conserjeria, vestibulo }).map(([id, f]) => `<symbol id="d-${id}" viewBox="0 0 ${id === 'puerta' ? 150 : 400} 250">${f().replace(/(\d\.\d)0+(?=\D)/g, '$1')}</symbol>`).join('\n') +
  [['salon-ancho', '0 0 1000 100', salonAncho], ['publico', '0 0 1600 110', publico]].map(([id, caja, f]) => `\n<symbol id="d-${id}" viewBox="${caja}">${f().replace(/\d+\.\d{3,}/g, (n) => +(+n).toFixed(2))}</symbol>`).join('') +
  `\n<g id="gato-dormido"><g transform="${DONDE_DUERME}">${gatoDormido}</g></g><g id="caja-detras">${cajaDetras}</g><g id="caja-delante">${cajaDelante}</g>`;

// El animal de cada aula (ADR 43): sus datos y fuentes en datos/seres/seres.json, y el nombre y los textos, en datos/seres/LL.json. Con ellos se
// hace recursos/seres/LL.json, que web.js pide al abrir la primera ficha; en la página van solo los nombres
const seres = json('datos/seres/seres.json'), textosSeres = Object.fromEntries(['es', ...IDIOMAS].map((l) => [l, json(`datos/seres/${l}.json`)]));
const ROTULOS_SERES = { es: ['Fotos', 'en', 'Fuentes', 'y otros', 'y'], ca: ['Fotos', 'a', 'Fonts', 'i altres', 'i'], gl: ['Fotos', 'en', 'Fontes', 'e outros', 'e'], eu: ['Argazkiak', 'hemen:', 'Iturriak', 'eta beste', 'eta'], en: ['Photos', 'on', 'Sources', 'et al.', 'and'] };
const fuera = (u, dentro) => `<a href="${esc(u)}" target="_blank" rel="noopener">${dentro}</a>`, observacion = (n) => `https://www.inaturalist.org/observations/${n}`;
for (const id of new Set([...Object.keys(SERES), ...Object.keys(seres)])) for (const [l, x] of Object.entries(textosSeres)) if (!SERES[id] || !seres[id] || !x[id] || x[id].apartados.length !== textosSeres.es[id].apartados.length) throw new Error(`Al animal «${id}» le falta el dibujo, los datos o el texto (${l})`);
for (const [l, x] of Object.entries(textosSeres)) {
  const [fotos, en, fuentes, otros, y] = ROTULOS_SERES[l];
  fs.writeFileSync(new URL(`recursos/seres/${l}.json`, RAIZ), JSON.stringify(Object.fromEntries(Object.entries(seres).map(([id, s]) => [id, `<div class="fotos-ser">` + s.fotos.map((f, i) => `<figure>${fuera(observacion(f.obs), `<img${f.alta ? ' class="alta"' : ''} src="recursos/seres/${id}-${i + 1}.webp" alt="${esc(x[id].pies[i])}" width="${f.alta ? 640 : 800}" height="${f.alta ? 794 : 600}">`)}<figcaption>${x[id].pies[i]}</figcaption></figure>`).join('') +
    `<p>${fotos}: Juan José de Haro, ${s.fechas}, ${en} ${fuera(observacion(s.fotos[0].obs), 'iNaturalist')}.</p></div><div><p class="nombre-cientifico"><i lang="la">${s.latin}</i> ${s.autor.replace(' y ', ' & ')}<small>${x[id].grupo}</small></p><dl>` +
    x[id].apartados.map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('') + `</dl><p class="fuentes-ser">${fuentes}: ${s.fuentes.map(([quien, cuando, u]) => fuera(u, quien.replace('+', ' ' + otros).replace('&', ` ${y} `) + (cuando ? `, ${cuando}` : ''))).join(', ')}.</p></div>`]))) + '\n');
}
const nombresSeres = Object.fromEntries(Object.entries(textosSeres).map(([l, x]) => [l, Object.fromEntries(Object.entries(x).map(([id, s]) => [id, s.nombre]))]));

// La valla publicitaria, donde antes estaba la casa: arriba, los libros propios (ADR 40), y debajo, un aviso que cambia. Encima, dos focos que de noche lo iluminan. Los avisos de Juanjo están en datos/valla.json, con su texto en los cinco idiomas,
// su enlace y la fecha hasta la que salen (inclusive); web.js los quita al pasar la fecha, sin tener que publicar. Si no
// hay ninguno vigente, pasan las novedades: los últimos recursos, que llevan a su ficha en su aula, y el último artículo
const hoy = new Date().toISOString().slice(0, 10);
const avisos = (hay('datos/valla.json') ? json('datos/valla.json') : []).filter((m) => m.texto?.es && m.url && (!m.hasta || m.hasta >= hoy));
for (const l of Object.keys(idiomas)) idiomas[l].valla = Object.fromEntries(avisos.map((m, i) => [i, m.texto[l]]).filter(([, v]) => v));
const destino = (u) => /^https?:/.test(u) ? ` href="${esc(u)}" target="_blank" rel="noopener"` : ` href="${esc(u)}"`;
const enSuAula = (a) => { const [id, ap] = a.temas[0].split(':'), t = temaPorId.get(id); const sitio = t.apartados ? ((t.apartados || []).some(([i]) => i === ap) ? ap : 'otras') + '/' : ''; return `#${id}/${sitio}${a.id}`; };
const recientes = apps.filter((a) => a.alta).sort((a, b) => b.alta.localeCompare(a.alta)).slice(0, 5);
const [ultimoArticulo] = json('datos/articulos.json');
// Los libros propios que se anuncian (ADR 40): a dónde llevan (su ficha, no Amazon) y su rótulo, con <i> para lo que se quita y <u> para lo que
// se pone donde no cabe entero. El cuaderno sale en castellano y en catalán, con el rótulo siempre en catalán; el de R, menos en catalán (estilos.css)
const ANUNCIADOS = [['pau-macs', 'ca', 'PAU 2027<br>Mat<i>emàtiques</i><u>.</u> CCSS', 400, 517], ['libro-r', 'es', 'R<br>2.ª ed<i>ición</i><u>.</u>', 347, 520]];
const librosValla = '<div class="libros-valla"><div>' + ANUNCIADOS.map(([id, l, rotulo, w, h]) => { const a = porId.get(id); return `<a class="anuncio-${id}" href="${enSuAula(a)}" lang="${l}" title="${esc(a.nombre)}"><img src="dibujos/cubiertas/${id}.webp" alt="" width="${w}" height="${h}"><span>${rotulo}</span></a>`; }).join('') + '</div></div>';
// Un ciprés pegado a la pared, detrás del borde de la valla: casi tan alto como el edificio, como uno de verdad junto a
// tres plantas, con el contorno irregular del follaje, la luz por la derecha y unas vetas oscuras (80 × 500, se estira)
const CIPRES = '<svg class="cipres-pared" viewBox="0 0 80 500" preserveAspectRatio="none" aria-hidden="true"><rect x="36" y="470" width="8" height="30" fill="#7a5136"/><path d="M40.5 0.0 40.9 4.0 43.4 16.0 44.3 28.0 46.6 40.0 51.2 52.0 52.6 64.0 53.5 76.0 55.2 88.0 56.4 100.0 58.6 112.0 60.6 124.0 60.0 136.0 63.9 148.0 64.6 160.0 65.8 172.0 65.6 184.0 66.9 196.0 69.9 208.0 67.5 220.0 72.1 232.0 71.4 244.0 71.6 256.0 71.5 268.0 73.1 280.0 74.0 292.0 75.1 304.0 74.5 316.0 75.5 328.0 75.8 340.0 74.3 352.0 73.7 364.0 70.2 376.0 71.7 388.0 67.1 400.0 67.5 412.0 65.9 424.0 67.4 436.0 65.2 448.0 64.6 460.0 64.3 472.0 19.6 472.0 15.6 460.0 13.3 448.0 12.2 436.0 14.4 424.0 10.5 412.0 12.4 400.0 12.1 388.0 6.9 376.0 8.1 364.0 5.4 352.0 6.3 340.0 8.2 328.0 4.7 316.0 8.7 304.0 8.8 292.0 9.1 280.0 8.2 268.0 7.9 256.0 8.3 244.0 9.7 232.0 9.5 220.0 10.0 208.0 14.8 196.0 15.3 184.0 17.0 172.0 18.1 160.0 17.6 148.0 17.0 136.0 21.0 124.0 20.2 112.0 24.8 100.0 27.1 88.0 25.6 76.0 28.8 64.0 30.6 52.0 31.9 40.0 35.4 28.0 36.3 16.0 39.1 4.0 39.5 0.0z" fill="#24563b"/><path d="M44.4 0.0 44.8 4.0 46.8 16.0 47.2 28.0 51.0 40.0 52.8 52.0 52.5 64.0 54.2 76.0 53.2 88.0 55.7 100.0 59.1 112.0 60.5 124.0 60.8 136.0 59.1 148.0 61.1 160.0 65.6 172.0 63.4 184.0 65.4 196.0 64.7 208.0 67.6 220.0 69.2 232.0 67.4 244.0 67.0 256.0 68.2 268.0 67.3 280.0 69.1 292.0 71.6 304.0 69.5 316.0 71.4 328.0 72.7 340.0 71.1 352.0 67.0 364.0 67.7 376.0 65.2 388.0 65.2 400.0 64.4 412.0 66.9 424.0 63.4 436.0 63.4 448.0 60.7 460.0 62.9 472.0 28.0 472.0 26.7 460.0 26.0 448.0 23.2 436.0 25.1 424.0 23.4 412.0 23.4 400.0 18.5 388.0 20.1 376.0 20.2 364.0 19.6 352.0 15.3 340.0 15.6 328.0 17.6 316.0 17.8 304.0 17.3 292.0 19.3 280.0 19.4 268.0 17.4 256.0 18.4 244.0 19.7 232.0 23.3 220.0 24.0 208.0 23.6 196.0 25.7 184.0 26.3 172.0 24.3 160.0 28.3 148.0 26.0 136.0 27.2 124.0 28.5 112.0 33.2 100.0 31.3 88.0 34.3 76.0 34.2 64.0 35.3 52.0 38.7 40.0 39.8 28.0 42.0 16.0 43.4 4.0 43.6 0.0z" fill="#2f6b4a"/><path d="M52.2 0.0 52.3 4.0 52.8 16.0 55.1 28.0 55.2 40.0 54.1 52.0 57.6 64.0 58.4 76.0 57.0 88.0 58.9 100.0 59.9 112.0 59.6 124.0 59.0 136.0 62.1 148.0 61.6 160.0 61.4 172.0 62.0 184.0 62.1 196.0 65.6 208.0 63.7 220.0 62.5 232.0 66.8 244.0 65.7 256.0 65.9 268.0 64.4 280.0 64.0 292.0 63.9 304.0 66.2 316.0 65.9 328.0 66.9 340.0 66.3 352.0 66.0 364.0 63.1 376.0 65.1 388.0 63.1 400.0 66.0 412.0 64.2 424.0 61.6 436.0 60.3 448.0 62.7 460.0 62.7 472.0 40.7 472.0 42.5 460.0 41.0 448.0 41.7 436.0 42.8 424.0 38.6 412.0 42.0 400.0 37.8 388.0 39.2 376.0 40.5 364.0 36.5 352.0 35.9 340.0 37.3 328.0 39.7 316.0 36.1 304.0 38.3 292.0 36.1 280.0 40.3 268.0 37.0 256.0 37.3 244.0 39.0 232.0 39.7 220.0 38.1 208.0 42.3 196.0 42.4 184.0 40.2 172.0 40.2 160.0 43.7 148.0 42.3 136.0 45.0 124.0 45.7 112.0 47.1 100.0 44.1 88.0 45.0 76.0 47.1 64.0 47.6 52.0 49.3 40.0 48.9 28.0 50.6 16.0 51.7 4.0 51.8 0.0z" fill="#3b7f59"/><path d="M37.9 221.0q-0.1 19.2 0.0 38.3 M24.0 275.0q0.5 14.6 0.9 29.3 M35.3 77.6q1.2 10.0 0.6 20.0 M44.0 56.8q0.6 19.6 0.3 39.2 M28.6 103.0q-1.8 14.8 -0.9 29.6 M26.0 136.8q-0.2 14.1 1.0 28.2 M40.5 247.6q0.6 14.5 -0.1 29.0 M49.5 151.3q1.4 20.0 0.6 39.9 M29.3 166.1q-1.7 12.2 0.8 24.4 M46.8 200.2q1.8 13.3 1.0 26.5 M36.6 40.2q-0.1 19.0 1.4 38.0 M23.0 199.0q1.1 15.9 -0.7 31.8 M35.8 74.9q1.0 19.6 -1.1 39.2 M27.6 138.6q1.2 9.7 -1.0 19.3 M33.6 263.7q0.9 11.1 -1.1 22.2 M21.0 297.5q-1.1 13.6 -0.7 27.3 M45.3 428.4q1.5 12.3 -0.9 24.7 M47.0 197.7q-1.6 16.1 1.5 32.1 M32.0 125.3q-0.7 17.5 -0.6 35.0 M32.9 69.4q-1.0 15.4 0.3 30.8 M34.9 188.7q-0.1 19.6 0.2 39.1 M25.0 386.6q1.6 10.7 1.0 21.4 M29.6 139.8q1.8 17.1 -0.9 34.3 M47.8 420.1q-0.3 15.6 -1.2 31.3 M43.7 55.5q0.8 11.6 -0.7 23.2 M39.0 369.5q-1.3 12.2 0.7 24.5" fill="none" stroke="#1f4a33" stroke-width="2" stroke-linecap="round" opacity=".7"/></svg>';
const valla = `<div class="valla" id="valla">` +
  `<div class="tablero"><span class="focos" aria-hidden="true"><i></i><i></i></span><div class="cartel">${librosValla}<ul class="avisos">` +
  avisos.map((m, i) => `<li class="suyo"${m.hasta ? ` data-hasta="${m.hasta}"` : ''}><a${destino(m.url)}><strong data-vm="${i}" lang="es">${esc(m.texto.es)}</strong></a></li>`).join('') +
  (ultimoArticulo?.slug ? `<li><a href="#blog/${esc(ultimoArticulo.slug)}"><small data-k="valla_blog">En el blog</small><strong lang="es">${esc(ultimoArticulo.titulo)}</strong></a></li>` : '') +
  recientes.map((a) => `<li class="con-lista"><a class="a-nuevas" href="#nuevas" data-k="valla_recurso" title="Los últimos recursos" data-ka="title:hueco_nuevas_t">Nuevo recurso</a><a href="${enSuAula(a)}"><strong>${esc(a.nombre)}</strong></a></li>`).join('') +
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
// En el letrero, un cartel luminoso por el que pasa el título del último, con su subtítulo si lo lleva. La cinta lleva dos mitades iguales para que
// la vuelta no se note; si el título es corto, se repite en cada una hasta pasar del ancho del cartel. Unos 6 caracteres por segundo
const { titulo, subtitulo } = json('datos/articulos.json')[0] || {};
const ultimo = titulo && subtitulo ? titulo + (/[.:?!…]$/.test(titulo) ? ' ' : ': ') + subtitulo : titulo;
const titulares = ultimo ? Array(Math.ceil(50 / ultimo.length)).fill(esc(ultimo)) : [];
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
    `<span class="escaparate"><span class="periodico"><span class="cabecera-periodico">Diario de IA Educativa</span><time datetime="${diario.fecha}" data-f="diario">${esc(fechaDiario)}</time>${dibujo(abre)}<strong lang="es">${esc(abre.titular)}</strong></span></span>${quiosquero}` +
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
  .replaceAll('{{SELLO}}', createHash('sha1').update(leer('recursos/estilos.css') + leer('recursos/web.js') + leer('recursos/fiestas.js') + leer('recursos/textos.js') + leer('recursos/busqueda.js') + leer('recursos/lector/version.json')).digest('hex').slice(0, 8))
  .replace('{{PLANTAS}}', () => plantas).replace('{{DIBUJOS}}', () => defs + '\n' + COMUN)
  .replace('{{ARTICULOS}}', () => articulos).replace('{{LUMINOSO}}', () => luminoso)
  .replace('{{ESTILO_DIARIO}}', () => diario?.vineta ? `<style>\n${diario.vineta.css.replace(/<\//g, '')}\n</style>` : '')
  .replace('{{QUIOSCO}}', () => quiosco).replace('{{PERIODICO}}', () => periodico).replace('{{FECHA_DIARIO}}', () => esc(fechaDiario))
  .replace('{{VALLA}}', () => valla).replace('{{TEJADO}}', () => campana + antena + gato).replace('{{ASTROS}}', () => sol + luna).replace('{{GRUPOS}}', () => grupos).replace('{{ESCUDO}}', () => ESCUDO)
  .replaceAll('{{BUZON}}', () => buzon).replace('{{HORMIGUERO}}', hormiguero)
  .replace('{{CIPRES}}', () => CIPRES).replace('{{PINO}}', () => pino)
  .replace('{{IZQUIERDA}}', () => arboles('izquierda')).replace('{{DERECHA}}', () => arboles('derecha'))
  .replace('{{FICHAS}}', () => apps.map(ficha).join('\n'))
  .replace('{{IDIOMAS}}', () => JSON.stringify(idiomas).replace(/</g, '\\u003c'))
  .replace('{{NOMBRES_SERES}}', () => esc(JSON.stringify(nombresSeres)))
  .replace('{{FECHA_ISO}}', () => diario?.fecha || '')
  .replace('{{TEMAS}}', () => JSON.stringify(temas.map((t) => ({ ...t, total: cuenta(t.id) }))))
  // Todos los artículos del blog, para el buscador (web.js hace sus tarjetas)
  .replace('{{BLOG}}', () => JSON.stringify(hay('datos/blog.json') ? json('datos/blog.json') : []).replace(/</g, '\\u003c'));
fs.writeFileSync(new URL('index.html', RAIZ), salida);

// Las páginas para compartir un aula o un artículo (ADR 21): lo que va detrás de # no llega a las redes, que enseñarían
// siempre la tarjeta general. Cada una lleva su título, su descripción y su imagen, y a quien la abre lo pasa enseguida a su
// sitio en la escuela, con el idioma (?lang=) y el apartado (#apartado) si los trae. Sin redirección en la cabecera,
// porque algunas redes la siguen y leerían la tarjeta general
const SITIO = 'https://jjdeharo.github.io/';
const resumir = (s, n = 200) => s.length <= n ? s : s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…';
const compartida = ({ ruta, titulo, descripcion, imagen, alt, destino }) => `<!doctype html>
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- La hace herramientas/construir.mjs: no se edita -->
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Escuela Bilateria">
<meta property="og:url" content="${SITIO}${ruta}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:image" content="${esc(imagen.url)}">${imagen.ancho ? `
<meta property="og:image:width" content="${imagen.ancho}">
<meta property="og:image:height" content="${imagen.alto}">` : ''}
<meta property="og:image:alt" content="${esc(alt)}">
<meta property="og:locale" content="es_ES">
<meta name="twitter:card" content="summary_large_image">
<script>location.replace('/' + location.search + '#' + ${JSON.stringify(destino)} + (location.hash.length > 1 ? '/' + location.hash.slice(1) : ''));</script>
</head>
<body>
<p><a href="/#${esc(destino)}">${esc(titulo)}</a></p>
</body>
</html>
`;
const OG = { url: SITIO + 'recursos/og.png', ancho: 1200, alto: 630 };
const paginas = { aula: new Map(), blog: new Map() };
for (const t of temas) {
  const foto = `recursos/aulas/${t.id}.jpg`;
  for (const l of ['', '-ca', '-gl', '-eu', '-en']) if (!hay(`recursos/aulas/${t.id}${l}.jpg`)) console.warn(`Aula sin imagen para redes: ${t.id}${l} (node herramientas/imagen-aulas.mjs ${t.id})`);
  paginas.aula.set(t.id, compartida({ ruta: `aula/${t.id}/`, titulo: `${t.nombre} · Escuela Bilateria`, descripcion: `${t.frase} ${cuenta(t.id)} recursos.`,
    imagen: hay(foto) ? { url: SITIO + foto, ancho: 1200, alto: 630 } : OG, alt: `El aula «${t.nombre}» de Escuela Bilateria, con sus recursos`, destino: t.id }));
}
for (const a of hay('datos/blog.json') ? json('datos/blog.json') : []) {
  if (!hay(`recursos/blog/articulos/${a.slug}.html`)) continue; // los que no se leen aquí se comparten con su dirección en el blog
  paginas.blog.set(a.slug, compartida({ ruta: `blog/${a.slug}/`, titulo: a.titulo, descripcion: resumir(a.resumen),
    imagen: a.redes || OG, alt: a.titulo, destino: `blog/${a.slug}` }));
}
for (const [carpeta, lista] of Object.entries(paginas)) {
  const dir = new URL(carpeta + '/', RAIZ);
  fs.mkdirSync(dir, { recursive: true });
  for (const d of fs.readdirSync(dir)) if (!lista.has(d)) fs.rmSync(new URL(d, dir), { recursive: true, force: true });
  for (const [id, html] of lista) {
    const f = new URL(`${id}/index.html`, dir);
    if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== html) { fs.mkdirSync(new URL(`${id}/`, dir), { recursive: true }); fs.writeFileSync(f, html); }
  }
}
// Las páginas de las aulas para los buscadores, en cinco idiomas, con el mapa del sitio (ADR 26)
const cuantas = paginasDeAulas({ RAIZ, temas, idiomas, apps, imagen, version, sello: createHash('sha1').update(leer('recursos/paginas.css')).digest('hex').slice(0, 8) });
// Cómo se hacen los vídeos y la página de cada uno, con sus fuentes (ADR 39)
const deVideos = videosPaginas({ RAIZ, apps, temas, idiomas, version, astros: sol + luna });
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
const sinCaptura = apps.filter((a) => !a.recorte && a.tipo !== 'video' && !DIBUJADOS[a.tipo] && !hay(`capturas/${a.id}.webp`)).map(({ id, url }) => ({ id, url }));
fs.writeFileSync(new URL('datos/sin-captura.json', RAIZ), JSON.stringify(sinCaptura, null, 1) + '\n');
// Los documentos que se leen en el lector y en PageKeeper siguen en su sitio, y son los que se miraron al sacar su índice y su texto
if (!process.argv.includes('--sin-red')) {
  await Promise.all(apps.flatMap((a) => [...Object.entries(archivosDe(a)), ...Object.values(epubDe(a)).map((u) => ['epub', u])].map(async ([l, u]) => {
    const suya = u.startsWith('https://jjdeharo.github.io/recursos/') && u.slice('https://jjdeharo.github.io/'.length), sabido = documentos[a.id]?.[l]?.bytes;
    let ahora = null;
    if (suya) { if (hay(suya)) ahora = fs.statSync(new URL(suya, RAIZ)).size; else console.warn(`El documento de ${a.id} no está en ${suya}`); }
    else {
      const r = await fetch(u, { method: 'HEAD', headers: { 'accept-encoding': 'identity' } }).catch(() => null);
      if (r && [404, 410].includes(r.status)) console.warn(`El documento de ${a.id} ya no está: ${u}`);
      if (r?.ok) ahora = +r.headers.get('content-length');
    }
    if (ahora && sabido && ahora !== sabido) console.warn(`El documento de ${a.id} (${l}) ha cambiado: node herramientas/documentos.mjs ${a.id}`);
  })));
}
console.log(`${apps.length} recursos · ${sinCaptura.length} sin captura · ${cuantas} páginas de aulas · ${deVideos} de los vídeos · index.html ${(salida.length / 1024).toFixed(0)} KB`);
