// SPDX-License-Identifier: AGPL-3.0-or-later
// Copia el número del día del Diario de IA Educativa (datos/diario.json), con el texto de cada noticia, y sus dibujos
// (recursos/diario/), para el quiosco de la portada, donde se lee entero. Se copian al montar la página para que quien la visita no tenga que conectarse a otro servidor.
// Uso: node herramientas/diario.mjs
import fs from 'node:fs';
import { limpiar, atributos, descodificar } from './limpiar.mjs';

const RAIZ = new URL('..', import.meta.url);
const CARPETA = new URL('recursos/diario/', RAIZ);
const DIARIO = 'https://diarioiaeducativa.github.io/';
const pedir = async (url) => { const r = await fetch(url, { signal: AbortSignal.timeout(30000) }); if (!r.ok) throw new Error(`${url} responde ${r.status}`); return r; };

const { noticias } = await (await pedir(DIARIO + 'noticias.json')).json();
// El número más reciente: las noticias que salen el último día. Vienen en el orden de su portada, la principal primero
const dia = noticias.map((n) => n.sale).sort().at(-1);
const hoy = noticias.filter((n) => n.sale === dia);
if (hoy.length < 3) throw new Error(`El número del ${dia} trae solo ${hoy.length} noticias: no se cambia nada`);
fs.mkdirSync(CARPETA, { recursive: true });
// El texto de una noticia: su cuerpo, el enlace a la conversación del grupo de donde sale y dónde se ha comprobado
const ENLACE = (href) => { try { const u = new URL(href, DIARIO); return /^https?:$/.test(u.protocol) ? { href: u.href, fuera: true } : null; } catch { return null; } };
const quitarEtiquetas = (s) => descodificar(s.replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
async function texto(url) {
  const html = await (await pedir(url)).text();
  // Una breve es un párrafo con sus enlaces (la fuente y la conversación)
  const breve = html.match(/<p class="breve-texto">([\s\S]*?)<\/p>/);
  if (breve) {
    const enlaces = html.match(/<p class="breve-enlaces">([\s\S]*?)<\/p>/)?.[1] || '';
    return { texto: quitarEtiquetas(breve[1]), fuentes: [...enlaces.matchAll(/<a([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({ url: ENLACE(atributos(m[1]).href)?.href, texto: quitarEtiquetas(m[2]) })).filter((f) => f.url) };
  }
  const desde = html.indexOf('<div class="cuerpo">'), hasta = html.indexOf('<div class="solo-papel cola-papel"', desde);
  if (desde < 0 || hasta < 0) throw new Error(`${url}: no se encuentra el cuerpo de la noticia`);
  const cuerpo = limpiar(html.slice(desde + 20, hasta), { enlace: ENLACE });
  const cola = html.slice(hasta, html.indexOf('</div></div>', hasta));
  const origen = cola.match(/<p class="origen"[^>]*><a([^>]*)>([\s\S]*?)<\/a>/);
  const comprobado = cola.match(/<section class="comprobado"[\s\S]*?<\/section>/)?.[0] || '';
  return {
    cuerpo,
    ...(origen && { origen: { url: ENLACE(atributos(origen[1]).href)?.href, texto: quitarEtiquetas(origen[2]) } }),
    fuentes: [...comprobado.matchAll(/<a([^>]*)>([\s\S]*?)<\/a>/g)].map((m) => ({ url: ENLACE(atributos(m[1]).href)?.href, texto: quitarEtiquetas(m[2]) })).filter((f) => f.url),
  };
}
const numero = { fecha: dia, fecha_texto: hoy[0].sale_texto, url: DIARIO, noticias: [] };
for (const n of hoy) {
  const x = { tipo: n.tipo, id: n.id.split('/').pop(), seccion: n.seccion_nombre, antetitulo: n.antetitulo, titular: n.titular, entradilla: n.entradilla, url: n.url };
  if (n.imagen && n.imagen.startsWith(DIARIO) && n.imagen.endsWith('.svg')) {
    x.imagen = n.imagen.split('/').pop(); x.imagen_alt = n.imagen_alt || '';
    const destino = new URL(x.imagen, CARPETA);
    if (!fs.existsSync(destino)) fs.writeFileSync(destino, await (await pedir(n.imagen)).text());
  }
  Object.assign(x, await texto(n.url));
  numero.noticias.push(x);
}
// La viñeta de Tiza y Algoritmo, de la portada del Diario: sus tres dibujos y los colores con que se pintan, de día y
// de noche
try {
  const portada = await (await pedir(DIARIO)).text();
  const desde = portada.indexOf('<section class="vineta'), hasta = portada.indexOf('</section>', desde);
  const seccion = desde < 0 ? '' : portada.slice(desde, hasta);
  if (seccion && seccion.includes(numero.fecha_texto)) {
    const paneles = [...seccion.matchAll(/<svg class="panel"[\s\S]*?<\/svg>/g)].map((m) => m[0].replace(/<script[\s\S]*?<\/script>/gi, '').replace(/\son\w+="[^"]*"/gi, ''));
    const origen = seccion.match(/<p class="vineta-origen">[\s\S]*?<a href="([^"]+)">([\s\S]*?)<\/a>/);
    const css = await (await pedir(DIARIO + 'comun.css')).text();
    // Las reglas de primer nivel: las variables de color (de día, :root; de noche, :root[data-theme="dark"]) y las de la viñeta
    const reglas = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(?<=^|\})\s*([^{}@]+?)\s*\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2].trim()]);
    const variables = (sel) => reglas.filter(([s]) => s === sel).map(([, cuerpo]) => cuerpo.split(';').map((d) => d.trim()).filter((d) => d.startsWith('--')).join('; ')).filter(Boolean).join('; ');
    const propias = reglas.filter(([s]) => /^\.vineta \./.test(s) && !/\.tira\b/.test(s)).map(([s, c]) => `${s.replace(/\.vineta /g, '.vineta-diario ')} { ${c} }`);
    if (paneles.length && propias.length) numero.vineta = {
      paneles,
      css: `.vineta-diario { ${variables(':root')} }\n[data-tema=oscuro] .vineta-diario { ${variables(':root[data-theme="dark"]')} }\n${propias.join('\n')}`,
      ...(origen && { origen: { id: origen[1].split('/').pop().replace(/\.html$/, ''), titular: descodificar(origen[2].replace(/<[^>]+>/g, '')) } }),
    };
  }
} catch (e) { console.warn(`Sin la viñeta: ${e.message}`); }
for (const f of fs.readdirSync(CARPETA)) if (!numero.noticias.some((n) => n.imagen === f)) fs.unlinkSync(new URL(f, CARPETA));
fs.writeFileSync(new URL('datos/diario.json', RAIZ), JSON.stringify(numero, null, 1) + '\n');
console.log(`Diario del ${dia}: ${hoy.length} noticias${numero.vineta ? ' y la viñeta' : ''}; abre con «${hoy[0].titular}»`);
