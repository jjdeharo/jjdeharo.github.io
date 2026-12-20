// SPDX-License-Identifier: AGPL-3.0-or-later
// Mide el buscador de recursos con búsquedas como las de un docente (herramientas/busquedas.json): cuántas enseñan un recurso adecuado
// entre los cinco primeros, sin abrir el navegador. Con --todo, cada fallo. ADR 30
import fs from 'node:fs';
const leer = (f) => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const ventana = {};
new Function('window', leer('recursos/busqueda.js'))(ventana);
const llano = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const limpio = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const html = leer('index.html');
const es = [...html.matchAll(/<article class="app" data-id="([^"]*)"[^>]*? data-temas="([^"]*)"[^>]*? data-nombre="([^"]*)" data-cerca="([^"]*)" data-buscar="([^"]*)"/g)].map(([, id, temas, ...x]) => { const [nombre, cerca, buscar] = x.map(limpio); return { id, temas, nombre, cerca, buscar }; });
const LENGUAS = { es };
for (const l of ['ca', 'gl', 'eu', 'en']) {
  const d = JSON.parse(leer(`datos/idiomas/${l}.json`));
  LENGUAS[l] = es.map((f) => { const frase = llano(d.apps[f.id] || ''); return { ...f, cerca: f.cerca + ' ' + frase, buscar: [f.buscar, frase, ...f.temas.split(' ').map((t) => llano(d.temas[t.split(':')[0]]?.nombre || ''))].join(' ') }; });
}
export function buscar(q, lengua = 'es') {
  const palabras = llano(q).split(/\s+/).filter(Boolean), fichas = LENGUAS[lengua];
  const con = (s, p) => new RegExp('(^|[^a-z0-9])' + p.replace(/[^a-z0-9]/g, '.')).test(s);
  const puntos = (f) => palabras.reduce((s, p) => s + (f.nombre.startsWith(p) ? 5 : con(f.nombre, p) ? 4 : con(f.cerca, p) ? 3 : con(f.buscar, p) ? 1 : 0), 0);
  const literales = fichas.filter((f) => palabras.every((p) => (p.length > 2 ? f.buscar.includes(p) : con(f.buscar, p)))).map((f) => [puntos(f), f]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
  const { justas, parecidas } = ventana.BUSQUEDA.ordenar(fichas, palabras, lengua);
  const halladas = [...new Set([...literales, ...justas])];
  const ids = (l) => l.map((f) => f.id);
  return { literales: ids(literales), halladas: ids(halladas), parecidas: halladas.length ? [] : ids(parecidas) };
}
export function medir(casos) {
  const r = { casos: 0, literales: 0, halladas: 0, conParecidas: 0, fallos: [], vacias: [] };
  for (const { q, lengua, ids } of casos) {
    const b = buscar(q, lengua), acierta = (l) => l.slice(0, 5).some((x) => ids.includes(x));
    if (!ids.length) { r.vacias.push({ q, ...b }); continue; }
    r.casos++; r.literales += acierta(b.literales); r.halladas += acierta(b.halladas);
    if (acierta([...b.halladas, ...b.parecidas])) r.conParecidas++; else r.fallos.push({ q, lengua, ids, b });
  }
  return r;
}
if (process.argv[1]?.endsWith('busquedas.mjs')) {
  const casos = JSON.parse(fs.readFileSync(process.argv.find((x) => x.endsWith('.json')) || new URL('busquedas.json', import.meta.url), 'utf8'));
  for (const l of ['todas', ...Object.keys(LENGUAS)]) { const r = medir(casos.filter((c) => l === 'todas' || c.lengua === l)); console.log(`${l}: ${r.casos} búsquedas · solo con las palabras tal cual ${r.literales} · ahora ${r.halladas} · con lo más parecido ${r.conParecidas}`); }
  if (process.argv.includes('--todo')) { const r = medir(casos); for (const f of r.fallos) console.log(`✗ ${f.lengua} «${f.q}» (${f.ids.join(', ')}) → ${f.b.halladas.slice(0, 5).join(', ')} ~ ${f.b.parecidas.slice(0, 5).join(', ')}`); for (const f of r.vacias) console.log(`∅ «${f.q}» → ${f.halladas.slice(0, 5).join(', ')} ~ ${f.parecidas.slice(0, 5).join(', ')}`); }
}
