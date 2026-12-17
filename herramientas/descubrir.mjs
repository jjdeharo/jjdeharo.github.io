// SPDX-License-Identifier: AGPL-3.0-or-later
// Busca en GitHub las aplicaciones nuevas de Juan José de Haro, también las de sus organizaciones, y las
// apunta en datos/descubiertas.json. Son los repositorios públicos con página propia, creados desde que
// existe el índice y en los que la mayor parte de los cambios son suyos (ADR 3).
// GITHUB_TOKEN: opcional, para el límite de consultas.
import fs from 'node:fs';
const CUENTA = 'jjdeharo';
const DESDE = process.env.DESDE || '2026-12-07';
const archivo = new URL('../datos/descubiertas.json', import.meta.url);
const antes = fs.existsSync(archivo) ? JSON.parse(fs.readFileSync(archivo)) : [];

const api = async (ruta) => {
  const r = await fetch(`https://api.github.com/${ruta}`, { headers: { accept: 'application/vnd.github+json', ...(process.env.GITHUB_TOKEN && { authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) } });
  if (!r.ok) throw new Error(`GitHub responde ${r.status} a ${ruta}`);
  return r.json();
};

// Los de su cuenta y, por los cambios que ha subido estos días, los de cualquier organización
const nombres = new Set((await api(`users/${CUENTA}/repos?per_page=100&sort=created&direction=desc`)).map((x) => x.full_name));
const DIAS = Number(process.env.DIAS || 8);
const inicio = new Date(Date.now() - DIAS * 864e5).toISOString().slice(0, 10);
for (let pagina = 1; pagina <= 10; pagina++) {
  const { items } = await api(`search/commits?q=author:${CUENTA}+committer-date:>${inicio}&sort=committer-date&per_page=100&page=${pagina}`);
  for (const c of items) if (!c.repository.private && !c.repository.fork) nombres.add(c.repository.full_name);
  if (items.length < 100) break;
  await new Promise((ok) => setTimeout(ok, 7000)); // el límite de búsquedas por minuto de GitHub
}

const nuevas = [];
const fuera = new Set();
for (const nombre of nombres) {
  const [dueno, repo] = nombre.split('/');
  if (nombre === `${CUENTA}/${CUENTA}.github.io`) continue;
  const x = await api(`repos/${nombre}`);
  if (x.created_at.slice(0, 10) < DESDE || !x.has_pages || x.fork || x.archived || !x.description) continue;
  if (x.topics?.includes('fuera-del-indice')) { fuera.add(nombre); continue; }
  if (/^(prueba|test|img|gist)/i.test(repo)) continue;
  const [primero] = await api(`repos/${nombre}/contributors?per_page=1`);
  if (primero?.login !== CUENTA) continue;
  const base = `https://${dueno.toLowerCase()}.github.io/`;
  const url = repo.toLowerCase() === `${dueno}.github.io`.toLowerCase() ? base : `${base}${repo}/`;
  const r = await fetch(url);
  if (!r.ok) continue;
  const html = await r.text();
  if (/http-equiv=["']?refresh|location\.replace\(/i.test(html.slice(0, 3000)) && html.length < 5000) continue; // solo redirige
  const titulo = (html.match(/<title>([^<]+)/i)?.[1] || repo).split(/\s[|·—–-]\s|[:.]\s/)[0].trim();
  nuevas.push({ repo: nombre, alta: x.created_at.slice(0, 10), url, nombre: titulo, frase: x.description.replace(/\s*\.?$/, '.') });
}
// Las de antes se mantienen: con el tiempo dejan de salir entre los cambios recientes. Pero una que ya estaba
// y luego se marca con fuera-del-indice se quita: se mira el tema de cada una, no solo el de las recientes
for (const a of antes) if (!fuera.has(a.repo) && (await api(`repos/${a.repo}`)).topics?.includes('fuera-del-indice')) fuera.add(a.repo);
const todas = [...antes.filter((a) => !fuera.has(a.repo) && !nuevas.some((n) => n.repo === a.repo)), ...nuevas].sort((a, b) => a.repo.localeCompare(b.repo));
fs.writeFileSync(archivo, JSON.stringify(todas, null, 1) + '\n');
console.log(`${nombres.size} repositorios mirados, ${nuevas.length} aplicaciones desde el ${DESDE}`);
for (const n of nuevas) console.log(`  ${n.nombre}: ${n.url}`);
