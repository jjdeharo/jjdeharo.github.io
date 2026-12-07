// SPDX-License-Identifier: AGPL-3.0-or-later
// Monta index.html con el catálogo propio (datos/catalogo.json) y el repositorio de Vibe Coding Educativo.
// Uso: node herramientas/construir.mjs [--sin-red]   (con --sin-red usa la última copia del repositorio)
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { AULAS } from '../dibujos/aulas.mjs';
import { campana, placas, antena, arboles } from '../dibujos/exterior.mjs';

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
  if (/boletin|guia /.test(s) && tiene(x.tipo, 'Colección')) return ['leer'];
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
  const x = a.vce && porFecha.get(a.vce);
  if (a.vce && !x) { console.warn(`Ya no está en Vibe Coding Educativo: ${a.nombre}`); continue; }
  apps.push({ ...a, url: a.url || x.url, palabras: [a.buscar, ...(x ? [x.titulo, x.descripcion, ...(x.palabras_clave || [])] : [])] });
}
const vistas = new Set(catalogo.map((a) => a.vce));
for (const x of mios.filter((y) => !vistas.has(y.fecha))) {
  console.warn(`Nueva en Vibe Coding Educativo: ${x.titulo}`);
  apps.push({ id: slug(x.titulo), url: x.url, temas: temaDe(x), nombre: x.titulo.split(/:| [-—–] /)[0].trim(), frase: corta(x.descripcion), palabras: [x.titulo, x.descripcion, ...(x.palabras_clave || [])] });
}
// Las encontradas por herramientas/descubrir.mjs en GitHub
for (const x of hay('datos/descubiertas.json') ? json('datos/descubiertas.json') : []) {
  if (apps.some((a) => a.url.replace(/\/$/, '') === x.url.replace(/\/$/, ''))) continue;
  apps.push({ id: slug(x.nombre), url: x.url, temas: temaDe({ titulo: x.nombre, descripcion: x.frase, tipo: [], areas: [] }), nombre: x.nombre, frase: corta(x.frase), palabras: [] });
}

// 3. El orden: primero las que tienen sitio propio y, entre ellas, las últimas; los boletines y las guías, al final
const rango = ({ url: u, temas: [t] }) => (t === 'leer' ? 3 : /^https:\/\/(?!jjdeharo)[^/]+\.github\.io/.test(u) ? 0 : /jjdeharo\.github\.io\/(?!utilidades|app\/|labia)/.test(u) ? 1 : 2);
apps.reverse().sort((a, b) => rango(a) - rango(b));

const nombreTema = new Map(temas.map((t) => [t.id, t.nombre]));
for (const a of apps) for (const t of a.temas) if (!nombreTema.has(t.split(':')[0])) throw new Error(`Tema desconocido en ${a.id}: ${t}`);
const cuenta = (id) => apps.filter((a) => a.temas.some((t) => t.split(':')[0] === id)).length;

const imagen = (a) => {
  if (a.recorte) { const [aula, ...caja] = a.recorte; return `<svg class="captura" viewBox="${caja.join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><use href="#d-${aula}" width="400" height="250"/></svg>`; }
  if (hay(`capturas/${a.id}.webp`)) return `<img class="captura" src="capturas/${a.id}.webp" width="640" height="400" loading="lazy" decoding="async" alt="">`;
  return `<svg class="captura" viewBox="0 0 400 250" aria-hidden="true"><use href="#d-${a.temas[0].split(':')[0]}"/></svg>`;
};
const busca = (v) => llano(v.filter(Boolean).join(' ')).replace(/\s+/g, ' ');
const ficha = (a) => `<a class="app" href="${esc(a.url)}" target="_blank" rel="noopener" data-temas="${a.temas.join(' ')}" data-nombre="${esc(llano(a.nombre))}" data-cerca="${esc(busca([a.frase, a.buscar]))}" data-buscar="${esc(busca([a.nombre, a.frase, ...a.palabras, ...a.temas.map((t) => nombreTema.get(t.split(':')[0]))]))}">${imagen(a)}<strong>${esc(a.nombre)}</strong><span>${esc(a.frase)}</span></a>`;

const aula = (t) => `<a class="aula" href="#${t.id}" id="aula-${t.id}" title="${esc(t.frase)}"><svg viewBox="0 0 400 250" aria-hidden="true"><use href="#d-${t.id}"/></svg><span class="losa"><b>${esc(t.nombre)}</b> <small>${cuenta(t.id)}<span class="oculto"> aplicaciones</span></small></span></a>`;
const hueco = (d) => `<div class="hueco" aria-hidden="true"><svg viewBox="0 0 150 250" preserveAspectRatio="xMidYMax slice"><use href="#d-${d}"/></svg><span class="losa"></span></div>`;
const puerta = `<a class="hueco puerta" href="#todas" title="Todas las aplicaciones, por orden alfabético"><svg viewBox="0 0 150 250" aria-hidden="true" preserveAspectRatio="xMidYMax slice"><use href="#d-puerta"/></svg><span class="losa"><b>Todas</b></span></a>`;
const A = temas.map(aula);
const plantas = [...A.slice(0, 2), hueco('escalera'), ...A.slice(2, 4), ...A.slice(4, 6), hueco('escalera2'), ...A.slice(6, 8), ...A.slice(8, 10), puerta, ...A.slice(10)].join('\n');
const defs = Object.entries(AULAS).map(([id, f]) => `<symbol id="d-${id}" viewBox="0 0 ${/escalera|puerta/.test(id) ? 150 : 400} 250">${f().replace(/(\d\.\d)0+(?=\D)/g, '$1')}</symbol>`).join('\n');

const salida = leer('herramientas/plantilla.html')
  .replaceAll('{{TOTAL}}', apps.length).replaceAll('{{VERSION}}', version)
  // El sello cambia con los estilos y el programa, para que el navegador no muestre los de antes
  .replaceAll('{{SELLO}}', createHash('sha1').update(leer('recursos/estilos.css') + leer('recursos/web.js')).digest('hex').slice(0, 8))
  .replace('{{PLANTAS}}', () => plantas).replace('{{DIBUJOS}}', () => defs)
  .replace('{{TEJADO}}', () => placas + campana + antena).replace('{{IZQUIERDA}}', () => arboles('izquierda')).replace('{{DERECHA}}', () => arboles('derecha'))
  .replace('{{FICHAS}}', () => apps.map(ficha).join('\n'))
  .replace('{{TEMAS}}', () => JSON.stringify(temas.map((t) => ({ ...t, total: cuenta(t.id) }))));
fs.writeFileSync(new URL('index.html', RAIZ), salida);
const sinCaptura = apps.filter((a) => !a.recorte && !hay(`capturas/${a.id}.webp`)).map(({ id, url }) => ({ id, url }));
fs.writeFileSync(new URL('datos/sin-captura.json', RAIZ), JSON.stringify(sinCaptura, null, 1) + '\n');
console.log(`${apps.length} aplicaciones · ${sinCaptura.length} sin captura · index.html ${(salida.length / 1024).toFixed(0)} KB`);
