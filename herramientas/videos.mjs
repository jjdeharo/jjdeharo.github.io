// SPDX-License-Identifier: AGPL-3.0-or-later
// Prepara los vídeos del salón de actos (ADR 37) a partir del proyecto videos-ciencia, que está junto a este: de cada vídeo ya
// publicado en YouTube, su portada (en recursos/videos/) y sus datos (datos/videos.json: su dirección, título, duración y capítulos en cada idioma).
// Uso: node herramientas/videos.mjs [ID…]   (sin ID, todos)
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const orden = promisify(execFile);
const RAIZ = fileURLToPath(new URL('..', import.meta.url)), ORIGEN = path.join(RAIZ, '../videos-ciencia');
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const publicados = json(path.join(ORIGEN, 'youtube/publicados.json')), pedidos = process.argv.slice(2);
const salida = path.join(RAIZ, 'datos/videos.json'), datos = fs.existsSync(salida) ? json(salida) : {};
fs.mkdirSync(path.join(RAIZ, 'recursos/videos'), { recursive: true });

for (const f of fs.readdirSync(path.join(ORIGEN, 'youtube')).filter((x) => x.endsWith('.json') && x !== 'publicados.json')) {
  const v = json(path.join(ORIGEN, 'youtube', f)), yt = publicados[v.clave]?.id, id = v.clave.replace(/-(es|ca)$/, '');
  if (!yt || (pedidos.length && !pedidos.includes(id))) continue;
  const nombre = `${id}-${v.idioma}`, { stdout } = await orden('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', v.video]);
  // Los capítulos, de la descripción de YouTube: líneas «1:10 Qué hace una enzima»
  const capitulos = [...v.descripcion.matchAll(/^(\d+):(\d\d) (.+)$/gm)].map(([, m, s, t]) => [m * 60 + +s, t.trim()]);
  (datos[id] ??= {})[v.idioma] = { yt, titulo: v.titulo, segundos: Math.round(+stdout), capitulos };
  await sharp(v.miniatura).resize(720).webp({ quality: 80 }).toFile(path.join(RAIZ, `recursos/videos/${nombre}.webp`));
}
fs.writeFileSync(salida, JSON.stringify(datos, null, 1) + '\n');
console.log(`${Object.keys(datos).length} vídeos en datos/videos.json`);
