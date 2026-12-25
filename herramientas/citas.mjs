// SPDX-License-Identifier: AGPL-3.0-or-later
// Las citas completas de los artículos de un vídeo, para su página de fuentes (ADR 39). Toma los DOI de su ficha de YouTube, en el
// proyecto videos-ciencia, que está junto a este, y los que estén en datos/fuentes.json sin cita ({ "doi": "10…" }); pide sus datos a
// Crossref y añade los que falten, en formato APA. Los que ya están no se tocan: así se conserva lo corregido a mano (títulos cortados o en mayúsculas, autores que faltan).
// Uso: node herramientas/citas.mjs ID…
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('..', import.meta.url)), ORIGEN = path.join(RAIZ, '../videos-ciencia/youtube');
const salida = path.join(RAIZ, 'datos/fuentes.json');
const datos = fs.existsSync(salida) ? JSON.parse(fs.readFileSync(salida, 'utf8')) : {};
const pedir = async (u) => {
  for (let i = 0; ; i++) {
    const r = await fetch(u, { signal: AbortSignal.timeout(25000) }).catch(() => null);
    if (r?.ok) return r.json();
    if (i === 3) throw new Error(`No responde: ${u}`);
    await new Promise((s) => setTimeout(s, 1500 * (i + 1)));
  }
};
const limpio = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/<(\/?)(?:em|italic|b|strong)>/g, (_, c) => `<${c}i>`)
  .replace(/<(?!\/?(?:i|sub|sup)>)[^>]*>/g, '').replace(/\s+/g, ' ').replace(/<sup> ?,? ?<\/sup>/g, '').replace(/&(?!amp;)/g, '&amp;').trim();
const deMayusculas = (s) => /[A-ZÀ-Þ]{3}/.test(s) && s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s'’-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()) : s;
const autor = (a) => {
  if (!a.family) return limpio(a.name || '');
  const iniciales = (a.given || '').replace(/\./g, '. ').split(/\s+/).filter(Boolean).map((p) => p.split('-').filter(Boolean).map((x) => x[0].toUpperCase() + '.').join('-')).join(' ');
  return deMayusculas(limpio(a.family)) + (iniciales ? `, ${iniciales}` : '') + (a.suffix ? `, ${a.suffix}` : '');
};
// APA: hasta 20 autores, todos; si son más, los 19 primeros, puntos suspensivos y el último
const autores = (l) => l.length > 20 ? `${l.slice(0, 19).join(', ')}, … ${l.at(-1)}` : l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0] || '';
const citar = (m) => {
  const año = (m['published-print'] || m.published || m.issued)?.['date-parts']?.[0]?.[0], quien = autores((m.author || []).map(autor).filter(Boolean));
  const titulo = limpio(m.title?.[0] || '').replace(/\.$/, ''), revista = limpio(m['container-title']?.at(-1) || '');
  const donde = `<i>${revista}</i>${m.volume ? `, <i>${m.volume}</i>` : ''}${m.issue ? `(${m.issue})` : ''}${m.page || m['article-number'] ? `, ${(m.page || m['article-number']).replace(/-/g, '–')}` : ''}`;
  const fin = /[?!]$/.test(titulo) ? '' : '.';
  return `${quien}${quien.endsWith('.') ? '' : '.'} (${año}). ${titulo}${fin} ${m.type === 'book-chapter' ? 'En ' : ''}${donde}.`;
};

for (const id of process.argv.slice(2)) {
  const ficha = JSON.parse(fs.readFileSync(path.join(ORIGEN, `${{ fotosintesis: 'fotosintesis-es', respiracion: 'respiracion-celular' }[id] || id}.json`), 'utf8')), video = (datos[id] ??= { secciones: [], articulos: [] });
  const sinCita = video.articulos.filter((a) => !a.cita).map((a) => a.doi);
  video.articulos = video.articulos.filter((a) => a.cita);
  const cortos = [...new Set([...ficha.descripcion.matchAll(/https:\/\/doi\.org\/(\S+)/g)].map((m) => m[1]).concat(sinCita))], pendientes = [...cortos], nuevos = [];
  await Promise.all(Array.from({ length: 5 }, async () => {
    for (let c; (c = pendientes.shift());) {
      // Los DOI abreviados se cambian por los enteros
      const doi = (c.startsWith('10.') ? c : (await pedir(`https://doi.org/api/handles/10/${c}`)).values.find((v) => v.type === 'HS_ALIAS').data.value).toLowerCase();
      if (video.articulos.some((a) => a.doi === doi) || nuevos.some((a) => a.doi === doi)) continue;
      nuevos.push({ doi, cita: citar((await pedir(`https://api.crossref.org/works/${encodeURIComponent(doi)}`)).message) });
    }
  }));
  video.articulos = [...video.articulos, ...nuevos].sort((a, b) => a.cita.localeCompare(b.cita, 'es'));
  console.log(`${id}: ${nuevos.length} citas nuevas, ${video.articulos.length} en total`);
}
fs.writeFileSync(salida, JSON.stringify(datos, null, 1) + '\n');
