// SPDX-License-Identifier: AGPL-3.0-or-later
// Deja el HTML de un artículo (del blog o del Diario de IA Educativa) en lo que se lee dentro del IES: párrafos,
// títulos, listas, citas, tablas, código, imágenes y fórmulas. Quita botones, scripts, iconos y botones de compartir, y
// todo lo que cargaría algo de otro servidor al abrirlo (marcos y vídeos pasan a ser enlaces).

const VACIOS = new Set(['img', 'br', 'hr', 'source', 'input', 'meta', 'link', 'wbr', 'col', 'area', 'embed', 'track', 'param']);
// Las etiquetas que se quedan, con los atributos que conservan
const PERMITIDAS = {
  p: [], h2: [], h3: [], h4: [], h5: [], h6: [], ul: [], ol: ['start'], li: [], strong: [], b: [], em: [], i: [],
  blockquote: [], figure: [], figcaption: [], pre: [], code: [], table: [], thead: [], tbody: [], tfoot: [], tr: [],
  th: ['colspan', 'rowspan'], td: ['colspan', 'rowspan'], caption: [], br: [], hr: [], sub: [], sup: [], mark: [], kbd: [],
  dl: [], dt: [], dd: [], details: [], summary: [], s: [], u: [], del: [], ins: [], cite: [], q: [], abbr: ['title'], small: [],
};
// Lo que se quita entero, con lo que lleva dentro
const FUERA = new Set(['script', 'style', 'noscript', 'button', 'svg', 'form', 'select', 'textarea', 'template', 'nav', 'object', 'canvas', 'dialog', 'source', 'track', 'input', 'label', 'head', 'title']);

const SIGNOS = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', hellip: '…', laquo: '«', raquo: '»', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', times: '×', minus: '−', le: '≤', ge: '≥' };
export const descodificar = (s) => s.replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (todo, hex, dec, nombre) =>
  hex ? String.fromCodePoint(parseInt(hex, 16)) : dec ? String.fromCodePoint(dec) : SIGNOS[nombre] ?? todo);
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function atributos(s) {
  const a = {};
  for (const m of s.matchAll(/([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g)) a[m[1].toLowerCase()] = descodificar(m[2] ?? m[3] ?? m[4] ?? '');
  return a;
}

// Las fórmulas de LaTeX (\(…\) en la línea; \[…\] y $$…$$ aparte), en SVG, como las pinta MathJax en el blog. Las que
// están dentro de un código se dejan como texto
let mathjax;
async function preparar() {
  if (mathjax) return mathjax;
  const [{ mathjax: mj }, { TeX }, { SVG }, { liteAdaptor }, { RegisterHTMLHandler }, { AllPackages }] = await Promise.all([
    import('mathjax-full/js/mathjax.js'), import('mathjax-full/js/input/tex.js'), import('mathjax-full/js/output/svg.js'),
    import('mathjax-full/js/adaptors/liteAdaptor.js'), import('mathjax-full/js/handlers/html.js'), import('mathjax-full/js/input/tex/AllPackages.js')]);
  const adaptador = liteAdaptor();
  RegisterHTMLHandler(adaptador);
  const doc = mj.document('', { InputJax: new TeX({ packages: AllPackages }), OutputJax: new SVG({ fontCache: 'none' }) });
  return (mathjax = (tex, aparte) => adaptador.innerHTML(doc.convert(tex, { display: aparte })));
}
const FORMULA = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]|\$\$([\s\S]+?)\$\$/g;
export async function formulas(html) {
  const trozos = html.split(/(<pre[\s>][\s\S]*?<\/pre>|<code[\s>][\s\S]*?<\/code>)/i);
  if (!trozos.some((t, i) => i % 2 === 0 && new RegExp(FORMULA.source).test(t))) return { html, pintadas: [] };
  const pintar = await preparar(), pintadas = [];
  const fuera = trozos.map((t, i) => i % 2 ? t : t.replace(FORMULA, (todo, linea, aparte1, aparte2) => {
    const tex = descodificar((linea ?? aparte1 ?? aparte2).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')).trim();
    const aparte = linea === undefined;
    try {
      const svg = pintar(tex, aparte).replace('<svg ', `<svg aria-label="${esc(tex)}" `);
      pintadas.push(`<span class="formula${aparte ? ' aparte' : ''}">${svg}</span>`);
      return `\u0000F${pintadas.length - 1}\u0000`;
    } catch { return todo; }
  }));
  return { html: fuera.join(''), pintadas };
}

// enlace(href) → { href, fuera } o null (el texto queda sin enlace); imagen(atributos) → { src, ancho, alto } o null;
// marco(atributos) → el HTML que sustituye a un marco o un vídeo; quitar(clases) → true si el bloque sobra
export function limpiar(html, { enlace = () => null, imagen = () => null, marco = () => '', quitar = () => false, pintadas = [] } = {}) {
  const salida = [], pila = [];
  let salto = null; // { nombre, hondo }: se está saltando un bloque
  for (const m of html.matchAll(/<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|[^<]+|</g)) {
    const [todo, cierra, nombreOriginal, resto] = m;
    if (todo.startsWith('<!--')) continue;
    if (!nombreOriginal) { if (!salto) salida.push(todo === '<' ? '&lt;' : todo); continue; }
    const nombre = nombreOriginal.toLowerCase(), autocierre = /\/\s*$/.test(resto || '');
    if (salto) {
      if (nombre === salto.nombre && !VACIOS.has(nombre) && !autocierre) salto.hondo += cierra ? -1 : 1;
      if (salto.hondo === 0) salto = null;
      continue;
    }
    if (cierra) {
      const i = pila.findLastIndex((e) => e.nombre === nombre);
      if (i < 0) continue;
      while (pila.length > i) { const e = pila.pop(); if (e.sale) salida.push(`</${e.sale}>`); }
      continue;
    }
    const a = atributos(resto || '');
    const saltar = () => { if (!VACIOS.has(nombre) && !autocierre) salto = { nombre, hondo: 1 }; };
    if (FUERA.has(nombre) || quitar(a.class || '')) { saltar(); continue; }
    if (nombre === 'iframe' || nombre === 'video' || nombre === 'embed') { salida.push(marco(a, nombre)); saltar(); continue; }
    if (nombre === 'img') {
      const r = imagen(a);
      if (r) salida.push(`<img src="${esc(r.src)}" alt="${esc(a.alt || '')}"${r.ancho ? ` width="${r.ancho}" height="${r.alto}"` : ''} loading="lazy" decoding="async">`);
      continue;
    }
    if (nombre === 'audio') {
      // El audio solo se pide a su servidor si se pulsa el botón de escuchar
      if (a.src) salida.push(`<audio controls preload="none" src="${esc(a.src)}"></audio>`);
      saltar(); continue;
    }
    if (nombre === 'a') {
      const r = a.href && enlace(a.href);
      if (r) { salida.push(`<a href="${esc(r.href)}"${r.fuera ? ' target="_blank" rel="noopener"' : ''}>`); pila.push({ nombre, sale: 'a' }); }
      else pila.push({ nombre, sale: '' });
      continue;
    }
    const sale = nombre === 'h1' ? 'h2' : nombre;
    if (PERMITIDAS[sale]) {
      const extra = PERMITIDAS[sale].filter((k) => a[k]).map((k) => ` ${k}="${esc(a[k])}"`).join('');
      salida.push(`<${sale}${extra}>`);
      if (!VACIOS.has(sale) && !autocierre) pila.push({ nombre, sale });
      continue;
    }
    // Las demás (div, span…) se quitan y se queda lo que llevan dentro
    if (!VACIOS.has(nombre) && !autocierre) pila.push({ nombre, sale: '' });
  }
  while (pila.length) { const e = pila.pop(); if (e.sale) salida.push(`</${e.sale}>`); }
  return salida.join('')
    .replace(/\u0000F(\d+)\u0000/g, (t, n) => pintadas[n] ?? '')
    // Fuera los párrafos y figuras que han quedado vacíos
    .replace(/<(p|figure|figcaption|li|h\d)>(?:\s|&nbsp;|<br>)*<\/\1>/g, '')
    .replace(/\n{3,}/g, '\n\n').trim();
}
