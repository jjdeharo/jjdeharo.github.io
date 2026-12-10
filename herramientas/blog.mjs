// SPDX-License-Identifier: AGPL-3.0-or-later
// Copia los artículos del blog: los últimos, con sus portadas, para el tablón de anuncios (datos/articulos.json y
// recursos/blog/), y todos, con sus categorías, etiquetas y miniaturas, para el buscador (datos/blog.json y
// recursos/blog/miniaturas/). Se copian al montar la página para que quien la visita no tenga que conectarse a otro
// servidor.
// Uso: node herramientas/blog.mjs
import fs from 'node:fs';

const CUANTOS = 6;
const RAIZ = new URL('..', import.meta.url);
const CARPETA = new URL('recursos/blog/', RAIZ);
const MINIATURAS = new URL('miniaturas/', CARPETA);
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
  const a = { titulo: texto(x.title.rendered), url: x.link, fecha: x.date.slice(0, 10), resumen: texto(x.excerpt.rendered) };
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
  const a = { titulo: texto(x.title.rendered), url: x.link, fecha: x.date.slice(0, 10), resumen: texto(x.excerpt.rendered), etiquetas };
  const medio = x._embedded?.['wp:featuredmedia']?.[0], t = medio?.media_details?.sizes?.thumbnail || medio?.media_details?.sizes?.medium;
  if (TIPO[t?.mime_type]) {
    a.miniatura = `${x.id}-${medio.id}.${TIPO[t.mime_type]}`;
    await guardar(t.source_url, new URL(a.miniatura, MINIATURAS));
  }
  todos.push(a);
}

// Fuera las imágenes que ya no se usan
for (const f of fs.readdirSync(CARPETA, { withFileTypes: true })) if (f.isFile() && !articulos.some((a) => a.imagen === f.name)) fs.unlinkSync(new URL(f.name, CARPETA));
for (const f of fs.readdirSync(MINIATURAS)) if (!todos.some((a) => a.miniatura === f)) fs.unlinkSync(new URL(f, MINIATURAS));
fs.writeFileSync(new URL('datos/articulos.json', RAIZ), JSON.stringify(articulos, null, 1) + '\n');
fs.writeFileSync(new URL('datos/blog.json', RAIZ), JSON.stringify(todos, null, 1) + '\n');
console.log(`${todos.length} artículos, ${todos.filter((a) => a.miniatura).length} con miniatura; el último, «${articulos[0].titulo}»`);
