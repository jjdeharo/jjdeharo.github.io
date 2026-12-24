// SPDX-License-Identifier: AGPL-3.0-or-later
// Copia los artículos del blog: los últimos, con sus portadas, para el tablón de anuncios (datos/articulos.json y
// recursos/blog/); todos, con sus categorías, etiquetas y miniaturas, para el buscador y la lista del tablón
// (datos/blog.json y recursos/blog/miniaturas/), y el texto de cada uno, con sus imágenes reducidas, para leerlo en el
// tablón (recursos/blog/articulos/ y recursos/blog/imagenes/). Se copian al montar la página para que quien la visita no
// tenga que conectarse a otro servidor.
// Uso: node herramientas/blog.mjs
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { limpiar, formulas } from './limpiar.mjs';

const CUANTOS = 6;
const RAIZ = new URL('..', import.meta.url);
const CARPETA = new URL('recursos/blog/', RAIZ);
const MINIATURAS = new URL('miniaturas/', CARPETA);
const TEXTOS = new URL('articulos/', CARPETA);
const IMAGENES = new URL('imagenes/', CARPETA);
// Las imágenes ya reducidas: la dirección original, con el archivo y sus medidas, para no rehacerlas cada vez
const MEDIDAS = new URL('datos/blog-imagenes.json', RAIZ);
const ANCHO = 1000;
const WP = 'https://educacion.bilateria.org/wp-json/wp/v2/';
const pedir = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(`${url} responde ${r.status}`); return r; };
// Todas las páginas de una lista de la API (de 100 en 100)
async function todo(ruta) {
  const lista = [];
  for (let pagina = 1; ; pagina++) {
    const r = await pedir(`${WP}${ruta}${ruta.includes('?') ? '&' : '?'}per_page=100&page=${pagina}`);
    lista.push(...await r.json());
    if (pagina >= Number(r.headers.get('x-wp-totalpages') || 1)) {
      if (lista.length < Number(r.headers.get('x-wp-total') || 0)) throw new Error(`${ruta}: llegan menos de los que hay`);
      return lista;
    }
  }
}

// Texto sin etiquetas ni códigos de HTML
const SIGNOS = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', hellip: '…', laquo: '«', raquo: '»', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const texto = (s) => s.replace(/<[^>]+>/g, '').replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (todo, hex, dec, nombre) =>
  (hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(dec) : SIGNOS[nombre] ?? todo))
  .replace(/\\\(|\\\)/g, '').replace(/\\(La)?TeX\b/g, '$1TeX').replace(/\s+/g, ' ').trim(); // sin las marcas de LaTeX: «\(\LaTeX\)», LaTeX
const TIPO = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const guardar = async (url, destino) => { if (!fs.existsSync(destino)) fs.writeFileSync(destino, Buffer.from(await (await pedir(url)).arrayBuffer())); };

const entradas = await todo('posts?_embed=wp:featuredmedia');
if (entradas.length < 100) throw new Error(`Llegan solo ${entradas.length} artículos: no se cambia nada`);
const nombres = new Map([...await todo('categories'), ...await todo('tags')].map((x) => [x.id, texto(x.name)]));
fs.mkdirSync(MINIATURAS, { recursive: true });

// 1. Los últimos, para el tablón
const articulos = [], todos = [];
for (const x of entradas.slice(0, CUANTOS)) {
  const a = { titulo: texto(x.title.rendered), slug: x.slug, url: x.link, fecha: x.date.slice(0, 10), resumen: texto(x.excerpt.rendered) };
  const subtitulo = texto(x.meta?.bilateria_subtitulo || ''); // campo propio del blog: no todos lo llevan
  if (subtitulo) a.subtitulo = subtitulo;
  const medio = x._embedded?.['wp:featuredmedia']?.[0], t = medio?.media_details?.sizes?.medium_large || medio?.media_details?.sizes?.full;
  if (TIPO[t?.mime_type]) {
    Object.assign(a, { imagen: `${x.id}-${medio.id}.${TIPO[t.mime_type]}`, ancho: t.width, alto: t.height });
    await guardar(t.source_url, new URL(a.imagen, CARPETA));
  }
  articulos.push(a);
}

// 2. Todos, para el buscador: sus categorías y etiquetas, sin repetir y sin «Uncategorized», y una miniatura cuadrada
for (const x of entradas) {
  const vistas = new Set();
  const etiquetas = [...x.categories, ...x.tags].map((id) => nombres.get(id)).filter((n) => {
    const k = n && n.toLowerCase();
    if (!n || k === 'uncategorized' || vistas.has(k)) return false;
    vistas.add(k); return true;
  });
  const a = { titulo: texto(x.title.rendered), slug: x.slug, url: x.link, fecha: x.date.slice(0, 10), resumen: texto(x.excerpt.rendered), etiquetas };
  const medio = x._embedded?.['wp:featuredmedia']?.[0], t = medio?.media_details?.sizes?.thumbnail || medio?.media_details?.sizes?.medium;
  if (TIPO[t?.mime_type]) {
    a.miniatura = `${x.id}-${medio.id}.${TIPO[t.mime_type]}`;
    await guardar(t.source_url, new URL(a.miniatura, MINIATURAS));
  }
  // La imagen que enseñan las redes al compartir el artículo desde aquí (ADR 21): su portada en el blog, la original o, si
  // es muy grande, la de 1024 px. No se copia: la piden las redes, no quien visita la página
  const g = medio?.media_details, grande = g?.width > 2000 ? g.sizes?.large : g && { source_url: medio.source_url, width: g.width, height: g.height };
  if (grande?.source_url && /\.(jpe?g|png|webp)$/i.test(grande.source_url)) a.redes = { url: grande.source_url, ancho: grande.width, alto: grande.height };
  todos.push(a);
}

// 3. El texto de cada uno, para leerlo en el tablón
fs.mkdirSync(TEXTOS, { recursive: true }); fs.mkdirSync(IMAGENES, { recursive: true });
const medidas = fs.existsSync(MEDIDAS) ? JSON.parse(fs.readFileSync(MEDIDAS)) : {};
const usadas = new Set();
// De cada imagen, la versión de WordPress de unos 1000 px de ancho (la de srcset), reducida y en WebP
function mejor(a) {
  const opciones = (a.srcset || '').split(',').map((o) => o.trim().split(/\s+/)).filter(([u, w]) => u && /^\d+w$/.test(w)).map(([u, w]) => [u, parseInt(w)]);
  return (opciones.filter(([, w]) => w >= ANCHO).sort((x, y) => x[1] - y[1])[0] || opciones.sort((x, y) => y[1] - x[1])[0] || [a.src])[0];
}
async function reducir(url) {
  if (medidas[url] && fs.existsSync(new URL(medidas[url].archivo, IMAGENES))) return medidas[url];
  const original = Buffer.from(await (await pedir(url)).arrayBuffer());
  const nombre = createHash('sha1').update(url).digest('hex').slice(0, 12);
  let r;
  if (/\.svg(\?|$)/i.test(url) || original.subarray(0, 200).toString().includes('<svg')) {
    fs.writeFileSync(new URL(nombre + '.svg', IMAGENES), original); r = { archivo: nombre + '.svg' };
  } else {
    const info = await sharp(original, { animated: true, limitInputPixels: false }).resize({ width: ANCHO, withoutEnlargement: true }).webp({ quality: 74 }).toFile(new URL(nombre + '.webp', IMAGENES).pathname);
    r = { archivo: nombre + '.webp', ancho: info.width, alto: info.pageHeight || info.height };
  }
  return (medidas[url] = r);
}
const DIRECCION = new URL(entradas[0].link).origin;
const slugs = new Set(entradas.map((x) => x.slug));
const QUITAR = /\b(shariff|wp-block-latest-posts|wp-block-categories|wp-block-archives|wp-block-search|wp-block-buttons|sharedaddy|jp-relatedposts|lightbox-trigger)\b/;
let fallos = 0;
const sinTexto = new Set(); // las entradas que no son artículos (la lista de la portada del blog): fuera de la lista
for (const x of entradas) {
  const { html, pintadas } = await formulas(x.content.rendered);
  // Las imágenes y las portadas de los vídeos, copiadas antes de limpiar
  const copias = new Map();
  const pendientes = [...html.matchAll(/<img\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi)].map((m) => {
    const a = Object.fromEntries([...m[1].matchAll(/([\w-]+)\s*=\s*"([^"]*)"/g)].map((y) => [y[1].toLowerCase(), y[2].replace(/&amp;/g, '&')]));
    return [a.src, a.src && mejor(a)];
  });
  for (const m of html.matchAll(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})/g)) pendientes.push([`yt:${m[1]}`, `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg`]);
  for (const [clave, url] of pendientes) {
    if (!url || copias.has(clave)) continue;
    try { const r = await reducir(new URL(url, DIRECCION).href); copias.set(clave, r); usadas.add(r.archivo); }
    catch (e) { fallos++; console.warn(`Sin la imagen ${url}: ${e.message}`); }
  }
  const imagen = (a) => { const r = copias.get(a.src); return r && { src: 'recursos/blog/imagenes/' + r.archivo, ancho: r.ancho, alto: r.alto }; };
  // Los enlaces a otro artículo del blog se quedan en el tablón; los que van a un punto del mismo artículo se quitan
  const enlace = (href) => {
    if (href.startsWith('#')) return null;
    let u; try { u = new URL(href, x.link); } catch { return null; }
    if (!/^(https?|mailto):$/.test(u.protocol)) return null;
    const partes = u.pathname.split('/').filter(Boolean);
    if (u.origin === DIRECCION && partes.length === 1 && slugs.has(partes[0]) && !u.search) return partes[0] === x.slug ? null : { href: '#blog/' + partes[0] };
    return { href: u.href, fuera: true };
  };
  // Un marco o un vídeo pasa a ser un enlace; los de YouTube, con su portada
  const marco = (a) => {
    const yt = (a.src || '').match(/youtube(?:-nocookie)?\.com\/embed\/([\w-]{6,})/);
    if (yt) {
      const r = copias.get(`yt:${yt[1]}`);
      return `<a class="video" href="https://www.youtube.com/watch?v=${yt[1]}" target="_blank" rel="noopener">${r ? `<img src="recursos/blog/imagenes/${r.archivo}" alt="" width="${r.ancho}" height="${r.alto}" loading="lazy" decoding="async">` : ''}<span>Ver el vídeo${a.title ? ` «${a.title.replace(/[<>&"]/g, '')}»` : ''} en YouTube</span></a>`;
    }
    if (!a.src || !/^https?:/.test(new URL(a.src, x.link).protocol)) return '';
    return `<p class="marco"><a href="${new URL(a.src, x.link).href.replace(/"/g, '&quot;')}" target="_blank" rel="noopener">Abrir ${a.title ? `«${a.title.replace(/[<>&"]/g, '')}»` : 'el contenido insertado'} en una pestaña nueva</a></p>`;
  };
  const limpio = limpiar(html, { pintadas, fondos: true, enlace, imagen, marco, quitar: (c) => QUITAR.test(c) });
  if (limpio.replace(/<[^>]+>/g, '').trim().length < 200) { sinTexto.add(x.slug); continue; }
  const destino = new URL(x.slug + '.html', TEXTOS);
  if (!fs.existsSync(destino) || fs.readFileSync(destino, 'utf8') !== limpio + '\n') fs.writeFileSync(destino, limpio + '\n');
}
for (const f of fs.readdirSync(TEXTOS)) { const slug = f.replace(/\.html$/, ''); if (!slugs.has(slug) || sinTexto.has(slug)) fs.unlinkSync(new URL(f, TEXTOS)); }
for (let i = todos.length - 1; i >= 0; i--) if (sinTexto.has(todos[i].slug)) todos.splice(i, 1);
for (const f of fs.readdirSync(IMAGENES)) if (!usadas.has(f)) fs.unlinkSync(new URL(f, IMAGENES));
for (const k in medidas) if (!usadas.has(medidas[k].archivo)) delete medidas[k];
fs.writeFileSync(MEDIDAS, JSON.stringify(Object.fromEntries(Object.entries(medidas).sort()), null, 1) + '\n');

// Fuera las imágenes que ya no se usan
for (const f of fs.readdirSync(CARPETA, { withFileTypes: true })) if (f.isFile() && !articulos.some((a) => a.imagen === f.name)) fs.unlinkSync(new URL(f.name, CARPETA));
for (const f of fs.readdirSync(MINIATURAS)) if (!todos.some((a) => a.miniatura === f)) fs.unlinkSync(new URL(f, MINIATURAS));
fs.writeFileSync(new URL('datos/articulos.json', RAIZ), JSON.stringify(articulos, null, 1) + '\n');
fs.writeFileSync(new URL('datos/blog.json', RAIZ), JSON.stringify(todos, null, 1) + '\n');
console.log(`${todos.length} artículos, ${todos.filter((a) => a.miniatura).length} con miniatura y ${usadas.size} imágenes en sus textos${fallos ? ` (${fallos} no se han podido copiar)` : ''}; el último, «${articulos[0].titulo}»`);
