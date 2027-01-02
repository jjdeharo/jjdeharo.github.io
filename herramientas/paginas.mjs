// SPDX-License-Identifier: AGPL-3.0-or-later
// Las páginas de las aulas para los buscadores (ADR 26): una por aula e idioma, en LL/ID/ (es/mates/, ca/mates/…), que abren la
// escuela en esa aula. Llevan además sus recursos escritos en el HTML, para los buscadores que no ejecutan el programa y por si
// la escuela no se puede cargar. Además, el mapa del sitio y robots.txt. Lo llama construir.mjs: nada de esto se edita a mano.
import fs from 'node:fs';
import { AULAS } from '../dibujos/aulas.mjs';
import { COMUN } from '../dibujos/objetos.mjs';

const SITIO = 'https://jjdeharo.github.io/';
const NOMBRES = { es: 'Castellano', ca: 'Català', gl: 'Galego', eu: 'Euskara', en: 'English' };
const REGION = { es: 'es_ES', ca: 'ca_ES', gl: 'gl_ES', eu: 'eu_ES', en: 'en_GB' };
const ENTRAR = { es: 'Entrar en la escuela', ca: 'Entra a l’escola', gl: 'Entrar na escola', eu: 'Sartu eskolan', en: 'Enter the school' };
// El mismo dibujo que el icono de la pestaña
export const ESCUDO = fs.readFileSync(new URL('../recursos/favicon.svg', import.meta.url), 'utf8').trim().replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg class="escudo" aria-hidden="true"');
// Trae la portada y la pone en lugar de la lista, con los datos de esta página en la cabecera; <base> hace que todo lo demás se
// busque desde la portada. Mientras llega no se ve la lista (como mucho 3 s); si ya se ha empezado a usar, se deja. Pieza a pieza
// y en el orden de siempre (estilos, página, programa), no con document.write, que en Firefox a veces deja el programa sin arrancar
const ABRIR = `(() => {
  const d = document, r = d.documentElement, l = r.lang;
  let usada = false;
  const ver = () => r.classList.remove('abriendo'), usar = () => { usada = !r.classList.contains('abriendo'); };
  r.classList.add('abriendo'); setTimeout(ver, 3000);
  const USOS = ['pointerdown', 'keydown', 'wheel', 'touchmove'];
  for (const e of USOS) addEventListener(e, usar, { passive: true });
  const lista = new Promise((s) => { if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', s); else s(); });
  const carga = (n) => new Promise((s) => { n.onload = n.onerror = s; d.head.append(n); });
  const copia = (n) => { const x = d.createElement(n.localName); for (const a of n.attributes) x.setAttribute(a.name, a.value); x.textContent = n.textContent; return x; };
  (async () => {
    const x = await fetch('/index.html');
    if (!x.ok) return ver();
    const n = new DOMParser().parseFromString(await x.text(), 'text/html');
    await lista;
    if (usada) return;
    const viejos = [...d.querySelectorAll('link[rel=stylesheet]')], base = d.createElement('base');
    const nuevos = [...n.querySelectorAll('link[rel=stylesheet]')].map((e) => { const c = copia(e); c.href = new URL(e.getAttribute('href'), location.origin).href; c.media = 'print'; return c; });
    await Promise.all(nuevos.map(carga)); // sin aplicarlos, para no descolocar la lista si aún se ve
    if (usada) return;
    for (const e of USOS) removeEventListener(e, usar);
    r.classList.add('abriendo');
    base.href = '/?lang=' + l; d.head.prepend(base);
    for (const e of viejos) e.remove();
    for (const e of nuevos) e.media = 'all';
    for (const e of n.head.children) if (!e.matches('meta[charset], meta[name=viewport], meta[name=author], meta[name=description], meta[property^="og:"], meta[name^="twitter:"], title, link[rel=alternate], link[rel=stylesheet], link[rel=icon]')) d.head.append(copia(e));
    const programas = [...n.body.querySelectorAll('script[src]')];
    for (const e of programas) e.remove();
    d.body.replaceWith(d.adoptNode(n.body));
    for (const e of programas) await carga(copia(e));
    ver();
  })().catch(ver);
})();`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const corto = (n) => +n.toFixed(2);

export function paginas({ RAIZ, temas, idiomas, apps, imagen, version, sello }) {
  const ventana = {};
  new Function('window', fs.readFileSync(new URL('recursos/textos.js', RAIZ), 'utf8'))(ventana);
  const LENGUAS = Object.keys(NOMBRES), ruta = (l, id) => `${l}/${id}/`;
  const enLengua = (l) => {
    const d = idiomas[l] || {}, T = (k, ...a) => { const v = ventana.TEXTOS[l]?.[k] ?? ventana.TEXTOS.es[k]; return typeof v === 'function' ? v(...a) : v; };
    return { T, tema: (t) => ({ nombre: d.temas?.[t.id]?.nombre || t.nombre, frase: d.temas?.[t.id]?.frase || t.frase, apartado: ([id, n]) => d.temas?.[t.id]?.apartados?.[id] || n }), frase: (a) => d.apps?.[a.id] };
  };
  const simbolo = (id) => (AULAS[id] ? `<symbol id="d-${id}" viewBox="0 0 ${id === 'puerta' ? 150 : 400} 250">${AULAS[id]().replace(/\d+\.\d{3,}/g, (n) => corto(+n))}</symbol>` : '');
  const alternativas = (url) => [...LENGUAS.map((l) => [l, url(l)]), ['x-default', url('x')]];

  const pagina = (t, l) => {
    const { T, tema, frase } = enLengua(l), { nombre, frase: que, apartado } = tema(t);
    // Como en el aula: primero los que tienen este tema como principal
    const suyos = [true, false].flatMap((si) => apps.filter((a) => a.temas.some((x) => x.split(':')[0] === t.id) && (a.temas[0].split(':')[0] === t.id) === si));
    if (t.id === 'salon') suyos.sort((a, b) => a.lugar - b.lugar); // los vídeos, en el orden del libro de Biología (ADR 37)
    const es = (a, id) => a.temas.includes(`${t.id}:${id}`);
    const grupos = t.apartados ? [...t.apartados.map((x) => [x[0], apartado(x), suyos.filter((a) => es(a, x[0]))]), ['otras', T('otras'), suyos.filter((a) => !t.apartados.some(([id]) => es(a, id)))]].filter((g) => g[2].length) : [[null, null, suyos]];
    const ficha = (a) => { const f = frase(a); return `<li><a href="${esc(a.url)}" target="_blank" rel="noopener"><span class="foto">${imagen(a).replace(/(src|href)="(capturas|recursos)\//g, '$1="/$2/')}</span><strong lang="es">${esc(a.nombre)}</strong></a><p${f || l === 'es' ? '' : ' lang="es"'}>${esc(f || a.frase)}</p>${a.pago ? `<b>${T('de_pago')}</b>` : ''}${a.cuaderno ? `<b>${T('cuaderno_google')}</b>` : ''}</li>`; };
    const cuerpo = grupos.map(([id, n, lista]) => `${id ? `<h2 id="${id}">${esc(n)}</h2>\n` : `<h2 class="oculto">${T('recursos', lista.length)}</h2>\n`}<ul class="recursos">\n${lista.map(ficha).join('\n')}\n</ul>`).join('\n');
    const usados = [...new Set([t.id, ...[...cuerpo.matchAll(/href="#d-([\w-]+)"/g)].map((m) => m[1])])];
    const comun = /#d-libreta|#redondo/.test(cuerpo) ? COMUN : '';
    const deEscuela = t.id === 'casa' ? '' : ` · ${ventana.TEXTOS[l].titulo_pagina.split(' · ')[1]}`;
    const titulo = `${nombre}${deEscuela} · Escuela Bilateria`;
    let descripcion = `${que} ${T('recursos', suyos.length)}: ${suyos.map((a) => a.nombre).join(', ')}`;
    if (descripcion.length > 160) descripcion = descripcion.slice(0, 159).replace(/[,\s]+[^,]*$/, '') + '…'; else descripcion += '.';
    const alternar = alternativas((x) => SITIO + ruta(x === 'x' ? 'es' : x, t.id)).map(([x, u]) => `<link rel="alternate" hreflang="${x}" href="${u}">`).join('\n');
    return `<!doctype html>
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- La hace herramientas/paginas.mjs: no se edita -->
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="author" content="Juan José de Haro">
<link rel="canonical" href="${SITIO}${ruta(l, t.id)}">
${alternar}
<link rel="icon" href="/recursos/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/recursos/paginas.css?v=${sello}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Escuela Bilateria">
<meta property="og:url" content="${SITIO}${ruta(l, t.id)}">
<meta property="og:title" content="${esc(`${nombre} · Escuela Bilateria`)}">
<meta property="og:description" content="${esc(que)}">
<meta property="og:image" content="${SITIO}recursos/${[`aulas/${t.id}${l === 'es' ? '' : '-' + l}.jpg`, `aulas/${t.id}.jpg`].find((f) => fs.existsSync(new URL(`recursos/${f}`, RAIZ))) || 'og.png'}">
<meta property="og:image:alt" content="${esc(`${nombre} · Escuela Bilateria`)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${REGION[l]}">
<meta name="twitter:card" content="summary_large_image">
<script>document.documentElement.dataset.tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
${ABRIR}</script>
</head>
<body style="--pared:${t.pared};--letra:${t.texto}">
<svg class="defs" width="0" height="0" aria-hidden="true"><defs>
${comun}${usados.map(simbolo).join('').replaceAll('EN EL AIRE', T('en_el_aire'))}
</defs></svg>
<header>
<a class="escuela" href="/?lang=${l}">${ESCUDO}Escuela Bilateria</a>
<nav aria-label="${esc(T('idioma_t'))}">${LENGUAS.map((x) => `<a href="/${ruta(x, t.id)}" hreflang="${x}" lang="${x}"${x === l ? ' aria-current="page"' : ''}>${NOMBRES[x]}</a>`).join('')}</nav>
<button type="button" id="tema" hidden data-noche="${esc(T('ver_noche'))}" data-dia="${esc(T('ver_dia'))}"><svg class="a-noche" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg><svg class="a-dia" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg><span></span></button>
</header>
<main>
<div class="aula">
<div><h1>${esc(nombre)}</h1>
<p>${esc(que)}</p>
<a class="entrar" href="/?lang=${l}#${t.id}">${ENTRAR[l]}</a></div>
<svg viewBox="0 0 400 250" aria-hidden="true"><use href="#d-${t.id}"/></svg>
</div>
${cuerpo}
<nav class="aulas" aria-labelledby="aulas"><h2 id="aulas">${esc(T('todas_aulas'))}</h2>
<ul>${temas.map((x) => `<li><a href="/${ruta(l, x.id)}" style="--pared:${x.pared};--letra:${x.texto}"${x === t ? ' aria-current="page"' : ''}>${esc(tema(x).nombre)}</a></li>`).join('')}</ul></nav>
</main>
<footer><p>${T('pie', version).replace('href="#creditos"', `href="/?lang=${l}#creditos"`).replace(/href="https/g, 'target="_blank" rel="noopener" href="https')}</p></footer>
<script>
(() => {
  const b = document.getElementById('tema'), r = document.documentElement, s = matchMedia('(prefers-color-scheme: dark)');
  const poner = (t) => { r.dataset.tema = t; const x = t === 'oscuro' ? b.dataset.dia : b.dataset.noche; b.lastChild.textContent = b.title = x; };
  b.onclick = () => poner(r.dataset.tema === 'oscuro' ? 'claro' : 'oscuro');
  s.addEventListener('change', () => poner(s.matches ? 'oscuro' : 'claro'));
  poner(r.dataset.tema); b.hidden = false;
})();
</script>
</body>
</html>
`;
  };

  const escribir = (f, texto) => { const u = new URL(f, RAIZ); if (!fs.existsSync(u) || fs.readFileSync(u, 'utf8') !== texto) { fs.mkdirSync(new URL('.', u), { recursive: true }); fs.writeFileSync(u, texto); } };
  const ids = new Set(temas.map((t) => t.id));
  for (const l of LENGUAS) {
    for (const t of temas) escribir(ruta(l, t.id) + 'index.html', pagina(t, l));
    for (const d of fs.readdirSync(new URL(l + '/', RAIZ))) if (!ids.has(d)) fs.rmSync(new URL(`${l}/${d}`, RAIZ), { recursive: true, force: true });
  }
  // El mapa: la portada y las aulas, cada dirección con las de los otros idiomas
  const entrada = (url, todas) => `<url><loc>${url}</loc>${todas.map(([l, u]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${u}"/>`).join('')}</url>`;
  const grupo = (url) => { const todas = alternativas(url); return [...new Set(todas.map(([, u]) => u))].map((u) => entrada(u, todas)); };
  escribir('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${[...grupo((l) => SITIO + (l === 'x' ? '' : `?lang=${l}`)), ...temas.flatMap((t) => grupo((l) => SITIO + ruta(l === 'x' ? 'es' : l, t.id)))].join('\n')}
</urlset>
`);
  escribir('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITIO}sitemap.xml\n`);
  return LENGUAS.length * temas.length;
}
