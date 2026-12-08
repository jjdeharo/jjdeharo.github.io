// SPDX-License-Identifier: AGPL-3.0-or-later
// Copia los últimos artículos del blog (datos/articulos.json) y sus portadas (recursos/blog/), para el tablón de
// anuncios. Se copian al montar la página para que quien la visita no tenga que conectarse a otro servidor.
// Uso: node herramientas/blog.mjs
import fs from 'node:fs';

const CUANTOS = 6;
const RAIZ = new URL('..', import.meta.url);
const CARPETA = new URL('recursos/blog/', RAIZ);
const API = `https://educacion.bilateria.org/wp-json/wp/v2/posts?per_page=${CUANTOS}&_embed=wp:featuredmedia`;
const pedir = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`${url} responde ${r.status}`); return r; };

// Texto sin etiquetas ni códigos de HTML
const SIGNOS = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', hellip: '…', laquo: '«', raquo: '»', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' };
const texto = (s) => s.replace(/<[^>]+>/g, '').replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (todo, hex, dec, nombre) =>
  (hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(dec) : SIGNOS[nombre] ?? todo)).replace(/\s+/g, ' ').trim();

const entradas = await (await pedir(API)).json();
if (!Array.isArray(entradas) || entradas.length < CUANTOS) throw new Error('Llegan menos artículos de los esperados: no se cambia nada');
fs.mkdirSync(CARPETA, { recursive: true });
const articulos = [];
for (const x of entradas) {
  const a = { titulo: texto(x.title.rendered), url: x.link, fecha: x.date.slice(0, 10), resumen: texto(x.excerpt.rendered) };
  const medio = x._embedded?.['wp:featuredmedia']?.[0], t = medio?.media_details?.sizes?.medium_large || medio?.media_details?.sizes?.full;
  const tipo = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }[t?.mime_type];
  if (tipo) {
    Object.assign(a, { imagen: `${x.id}-${medio.id}.${tipo}`, ancho: t.width, alto: t.height });
    const destino = new URL(a.imagen, CARPETA);
    if (!fs.existsSync(destino)) fs.writeFileSync(destino, Buffer.from(await (await pedir(t.source_url)).arrayBuffer()));
  }
  articulos.push(a);
}
for (const f of fs.readdirSync(CARPETA)) if (!articulos.some((a) => a.imagen === f)) fs.unlinkSync(new URL(f, CARPETA));
fs.writeFileSync(new URL('datos/articulos.json', RAIZ), JSON.stringify(articulos, null, 1) + '\n');
console.log(`${articulos.length} artículos; el último, «${articulos[0].titulo}»`);
