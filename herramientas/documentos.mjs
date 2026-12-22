// SPDX-License-Identifier: AGPL-3.0-or-later
// Lo que el lector y el buscador necesitan de cada documento del catálogo con PDF (ADR 32): cuántas páginas tiene, su índice y el
// texto de cada página, en recursos/documentos/datos/ID-IDIOMA.json, y el resumen en datos/documentos.json. Se ejecuta a mano al
// añadir un documento o cuando construir.mjs avisa de que uno ha cambiado: node herramientas/documentos.mjs [id…]
import fs from 'node:fs';
globalThis.window = globalThis;
await import('../recursos/busqueda.js');
const { legible, corrido } = globalThis.BUSQUEDA;
const RAIZ = new URL('..', import.meta.url), AQUI = 'https://jjdeharo.github.io/recursos/';
const ruta = (r) => new URL(r, RAIZ);
const apps = JSON.parse(fs.readFileSync(ruta('datos/catalogo.json')));
const resumen = fs.existsSync(ruta('datos/documentos.json')) ? JSON.parse(fs.readFileSync(ruta('datos/documentos.json'))) : {};
const pedidos = process.argv.slice(2);
let pdfjs = null;
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

// El índice del PDF, si sus títulos están de verdad en las páginas a las que lleva; si no, los títulos del texto, por el tamaño de la
// letra. Sale de la Sala de lectura de ChatGPT-IA-edu (herramientas/indices.mjs), del mismo autor
async function indiceDe(doc, lineas, textoPag) {
  const N = doc.numPages, plano = [];
  const recorre = async (items, n) => { for (const it of items || []) { plano.push({ it, n }); await recorre(it.items, n + 1); } };
  await recorre(await doc.getOutline(), 1);
  const suyo = [];
  for (const { it, n } of plano) {
    let dest = it.dest, p = null;
    try {
      if (typeof dest === 'string') dest = await doc.getDestination(dest);
      if (Array.isArray(dest)) p = typeof dest[0] === 'number' ? dest[0] + 1 : (await doc.getPageIndex(dest[0])) + 1;
    } catch { /* un destino roto */ }
    const t = legible(it.title || ''), clave = norm(t).slice(0, 30);
    suyo.push({ t, p, n: Math.min(n, 3), vale: p && clave.length >= 4 && [p, p - 1, p + 1].some((q) => textoPag[q]?.includes(clave)) });
  }
  const buenos = suyo.filter((e) => e.vale && !/_/.test(e.t));
  if (buenos.length >= 3 && buenos.length / suyo.length >= .6) return buenos.map(({ t, p, n }) => ({ t, p, n }));
  const peso = new Map(); for (const l of lineas) peso.set(l.tam, (peso.get(l.tam) || 0) + l.t.length);
  const cuerpo = [...peso].sort((a, b) => b[1] - a[1])[0][0], veces = new Map();
  for (const l of lineas) veces.set(norm(l.t), (veces.get(norm(l.t)) || 0) + 1);
  const titulos = [];
  for (const l of lineas) {
    if (l.tam < cuerpo * 1.15 || !/\p{L}{3}/u.test(l.t) || l.t.length > 120 || veces.get(norm(l.t)) > Math.max(2, N * .15)) continue;
    const u = titulos.at(-1);
    if (u && u.p === l.p && u.tam === l.tam && u.y - l.y < l.tam * 1.8 && u.y >= l.y) { u.t += ' ' + l.t; u.y = l.y; } else titulos.push({ ...l });
  }
  const porPagina = (u) => titulos.filter((x) => x.p === u.p && x.tam === u.tam).length;
  const limpios = titulos.filter((u) => porPagina(u) <= 5 && u.t.length <= 110 && u.t.replace(/[^\p{L}]/gu, '').length >= 3);
  let tamanos = [...new Set(limpios.map((u) => u.tam))].filter((t) => new Set(limpios.filter((u) => u.tam === t).map((u) => u.p)).size >= 2).sort((a, b) => b - a).slice(0, 3);
  while (tamanos.length > 1 && limpios.filter((u) => tamanos.includes(u.tam)).length > Math.max(40, N * 1.2)) tamanos = tamanos.slice(0, -1);
  return limpios.filter((u) => tamanos.includes(u.tam)).map((u) => ({ t: legible(u.t), p: u.p, n: tamanos.indexOf(u.tam) + 1 })).filter((e, i, a) => !i || norm(e.t) !== norm(a[i - 1].t))
    // «Capítulo 3» y su nombre, en una sola entrada
    .reduce((r, e) => { const u = r.at(-1); if (u && u.p === e.p && /^(cap[ií]tulo|cap[ií]tol|chapter)\s+\d+$/i.test(u.t)) { u.t += '. ' + e.t; u.n = Math.min(u.n, e.n); } else r.push(e); return r; }, [])
    .map((e, i, a) => ({ ...e, n: [...new Set(a.map((x) => x.n))].sort().indexOf(e.n) + 1 })); // sin saltos de nivel
}

async function leer(url) {
  if (url.startsWith(AQUI)) return fs.readFileSync(ruta('recursos/' + decodeURIComponent(url.slice(AQUI.length))));
  const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} ${url}`);
  return Buffer.from(await r.arrayBuffer());
}
fs.mkdirSync(ruta('recursos/documentos/datos'), { recursive: true });
const principal = (a) => a.archivo || a.formatos?.pdf || a.formatos?.epub; // de los dos formatos, el PDF es el que da páginas y texto (ADR 34)
for (const a of apps) {
  if (!principal(a) || (pedidos.length && !pedidos.includes(a.id))) continue;
  for (const [l, url] of Object.entries(typeof principal(a) === 'string' ? { es: principal(a) } : principal(a))) {
    if (!/\.(pdf|epub)$/i.test(url)) continue;
    const bytes = await leer(url), tamano = bytes.length;
    // De un EPUB, el lector saca solo lo que necesita (ADR 33)
    if (/\.epub$/i.test(url)) { (resumen[a.id] ??= {})[l] = { bytes: tamano }; console.log(`${a.id} (${l}): EPUB`); continue; }
    pdfjs ??= await import('pdfjs-dist/legacy/build/pdf.mjs'); // npm install --no-save pdfjs-dist
    const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes), verbosity: 0 }).promise, textos = [], textoPag = [], lineas = [];
    for (let p = 1; p <= doc.numPages; p++) {
      const { items } = await (await doc.getPage(p)).getTextContent(), suyas = [];
      textos.push(legible(corrido(items).s));
      textoPag[p] = norm(textos.at(-1));
      for (const i of items) {
        if (!i.str?.trim()) continue;
        const tam = Math.round(Math.hypot(i.transform[2], i.transform[3]) * 2) / 2, y = Math.round(i.transform[5]);
        const linea = suyas.find((x) => Math.abs(x.y - y) < 2 && x.tam === tam);
        const x = i.transform[4];
        if (linea) { linea.t += (/\s$/.test(linea.t) || /^\s/.test(i.str) || Math.abs(x - linea.fin) < tam * .15 ? '' : ' ') + i.str; linea.fin = x + i.width; }
        else suyas.push({ y, tam, t: i.str.trimStart(), p, fin: x + i.width });
      }
      lineas.push(...suyas.sort((x, y) => y.y - x.y));
    }
    // Si el índice que sale no sirve, el bueno se escribe a mano en datos/indices.json, con la página de cada apartado
    const aMano = fs.existsSync(ruta('datos/indices.json')) ? JSON.parse(fs.readFileSync(ruta('datos/indices.json')))[`${a.id}-${l}`] : null;
    const indice = aMano || await indiceDe(doc, lineas, textoPag);
    const { width, height } = (await doc.getPage(1)).getViewport({ scale: 1 });
    fs.writeFileSync(ruta(`recursos/documentos/datos/${a.id}-${l}.json`), JSON.stringify({ indice: indice.length >= 3 ? indice : [], textos }) + '\n');
    (resumen[a.id] ??= {})[l] = { paginas: doc.numPages, bytes: tamano, forma: +(height / width).toFixed(3) };
    console.log(`${a.id} (${l}): ${doc.numPages} páginas, ${indice.length} entradas de índice${aMano ? ' a mano' : ''}`);
    if (process.env.VER) for (const e of indice) console.log('  '.repeat(e.n) + e.t + ' … ' + e.p);
  }
}
for (const id of Object.keys(resumen)) if (!apps.some((a) => a.id === id && principal(a))) delete resumen[id];
fs.writeFileSync(ruta('datos/documentos.json'), JSON.stringify(resumen, null, 1) + '\n');
