// SPDX-License-Identifier: AGPL-3.0-or-later
// El lector de documentos (ADR 32): abre un PDF dentro de la escuela, como un libro o de corrido, con su índice, sus páginas en
// miniatura, la búsqueda, la página oscura y la lectura ampliada. Viene del de la Sala de lectura de ChatGPT-IA-edu
// (chatgpt-ia-edu.github.io/biblioteca), del mismo autor. web.js lo pide la primera vez que se abre un documento, y este, a pdf.js.
const AQUI = new URL('.', import.meta.url), { plano, corrido, donde } = window.BUSQUEDA;
const ICONO = {
  indice: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  buscar: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  izq: '<path d="m15 18-6-6 6-6"/>', der: '<path d="m9 18 6-6-6-6"/>',
  aspecto: '<circle cx="12" cy="12" r="10"/><path d="M12 18a6 6 0 0 0 0-12v12z"/>',
  bajar: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  ampliar: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M16 21h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>',
  reducir: '<path d="M8 3v3a2 2 0 0 1-2 2H3M21 8h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3M16 21v-3a2 2 0 0 1 2-2h3"/>',
  cerrar: '<path d="M18 6 6 18M6 6l12 12"/>', menos: '<path d="M5 12h14"/>', mas: '<path d="M5 12h14M12 5v14"/>',
  sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  luna: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  libro: '<rect x="2.5" y="5" width="8.5" height="14" rx="1"/><rect x="13" y="5" width="8.5" height="14" rx="1"/>',
  seguida: '<rect x="6" y="1.5" width="12" height="9" rx="1"/><rect x="6" y="13.5" width="12" height="9" rx="1"/>',
};
const svg = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONO[n]}</svg>`;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

let pdfjs = null;
async function cargarPdfjs() {
  if (!pdfjs) { const m = await import(new URL('pdfjs/pdf.min.mjs', AQUI)); m.GlobalWorkerOptions.workerSrc = new URL('pdfjs/pdf.worker.min.mjs', AQUI).href; pdfjs = m; }
  return pdfjs;
}

// ventana: el <dialog>; T: los textos, en el idioma de la página; consulta: lo escrito, en palabras y frases; apuntar: por dónde se va;
// entera: si el documento se baja entero, para que la aplicación instalada lo guarde
export default function crear({ ventana, T, consulta, apuntar, entera }) {
  // --- La ventana: se monta cada vez que se abre, en el idioma de la página ---
  const $ = (s) => ventana.querySelector(s), $$ = (s) => [...ventana.querySelectorAll(s)];
  const boton = (clase, n, clave, texto = '', mas = '') => `<button type="button" class="lec-b ${clase}" title="${esc(T(clave))}"${texto ? '' : ` aria-label="${esc(T(clave))}"`}${mas}>${svg(n)}${texto ? `<span>${esc(T(texto))}</span>` : ''}</button>`;
  const montar = () => {
    ventana.innerHTML = `<div class="lec" tabindex="-1">
  <div class="lec-barra">
    ${boton('lec-a-indice', 'indice', 'lec_indice_t', 'lec_indice', ' aria-expanded="false"')}
    <h2 id="lector-titulo"></h2>
    <div class="lec-buscar" role="search">${svg('buscar')}<input type="search" aria-label="${esc(T('lec_buscar'))}" placeholder="${esc(T('lec_buscar'))}" autocomplete="off" spellcheck="false" enterkeyhint="search"><span class="lec-cuantas" role="status"></span>
      ${boton('lec-acierto-ant', 'izq', 'lec_acierto_ant', '', ' hidden')}${boton('lec-acierto-sig', 'der', 'lec_acierto_sig', '', ' hidden')}</div>
    ${boton('lec-a-buscar', 'buscar', 'lec_buscar', '', ' aria-expanded="false"')}
    ${boton('lec-a-aspecto', 'aspecto', 'lec_aspecto_t', 'lec_aspecto', ' aria-expanded="false"')}
    ${boton('lec-bajar', 'bajar', 'lec_bajar')}
    ${boton('lec-ampliar', 'ampliar', 'lec_ampliar')}
    ${boton('lec-cerrar', 'cerrar', 'cerrar')}
  </div>
  <div class="lec-aspecto" role="group" aria-label="${esc(T('lec_aspecto_t'))}" hidden>
    <div class="lec-papel"><button type="button" data-papel="claro">${svg('sol')}${esc(T('lec_clara'))}</button><button type="button" data-papel="oscuro">${svg('luna')}${esc(T('lec_oscura'))}</button></div>
    <label class="lec-color"><input type="checkbox"${colorDeImagenes ? ' checked' : ''}><span>${esc(T('lec_imagenes'))}<small>${esc(T('lec_imagenes_t'))}</small></span></label>
  </div>
  <aside class="lec-indice" aria-label="${esc(T('lec_indice'))}" hidden>
    <div class="lec-pestanas"><div role="tablist"><button type="button" role="tab" id="lec-tab-indice" aria-controls="lec-entradas">${esc(T('lec_indice'))}</button><button type="button" role="tab" id="lec-tab-paginas" aria-controls="lec-miniaturas">${esc(T('lec_paginas'))}</button></div>${boton('lec-cerrar-indice', 'cerrar', 'lec_indice_x')}</div>
    <div id="lec-entradas" role="tabpanel" aria-labelledby="lec-tab-indice"></div>
    <div id="lec-miniaturas" role="tabpanel" aria-labelledby="lec-tab-paginas" hidden></div>
  </aside>
  <div class="lec-mesa" tabindex="-1"><div class="lec-marco"><div class="lec-hoja"></div></div></div>
  <p class="lec-aviso" role="status"></p>
  ${boton('lec-pasar lec-ant', 'izq', 'lec_ant')}${boton('lec-pasar lec-sig', 'der', 'lec_sig')}
  ${boton('lec-reducir', 'reducir', 'lec_reducir')}
  <div class="lec-pie">
    <input type="number" min="1" inputmode="numeric" aria-label="${esc(T('lec_ir'))}"><span class="lec-total"></span><i></i>
    ${boton('lec-menos', 'menos', 'lec_menos')}<button type="button" class="lec-b lec-cien" title="${esc(T('lec_cien'))}">100 %</button>${boton('lec-mas', 'mas', 'lec_mas')}<i></i>
    <div class="lec-modos" role="group" aria-label="${esc(T('lec_modo'))}">${['libro', 'seguida'].map((m) => `<button type="button" data-modo="${m}" title="${esc(T('lec_' + m + '_t'))}">${svg(m)}<span>${esc(T('lec_' + m))}</span></button>`).join('')}</div>
  </div>
</div>`;
  };

  // --- El estado: el documento abierto, la página y cómo se lee ---
  const L = { id: '', doc: null, n: 0, p: 1, dos: false, zoom: 1, base: null, modo: 'libro', busca: null, aciertos: [], textos: [], indice: [], ocupado: false, pendiente: null };
  let turno = 0, tarea = null, papel = '', temaDePapel = '', colorDeImagenes = true;
  const mesa = () => $('.lec-mesa'), hoja = () => $('.lec-hoja'), caja = () => $('.lec');
  const avisar = (html) => { const a = $('.lec-aviso'); a.innerHTML = html; a.hidden = !html; };

  async function abrir({ clave, lengua, nombre, pdf, datos, pagina, modo, buscado }) {
    const suTurno = ++turno, ajeno = () => suTurno !== turno;
    soltar(); montar(); conectar();
    Object.assign(L, { id: clave, doc: null, n: 0, p: pagina || 1, zoom: 1, base: null, busca: null, aciertos: [], textos: [], indice: [], lengua, pdf, ocupado: false, pendiente: null });
    $('#lector-titulo').textContent = nombre; $('#lector-titulo').lang = /^(miae|vibe)/.test(clave) ? lengua : '';
    ponerModo(modo || L.modo); ponerPapel(); colocarPie(); avisar(esc(T('lec_abriendo')));
    $('.lec-buscar input').value = buscado || '';
    caja().focus({ preventScroll: true });
    const losDatos = fetch(datos).then((r) => (r.ok ? r.json() : null)).catch(() => null);
    try {
      const pj = await cargarPdfjs(); if (ajeno()) return;
      tarea = pj.getDocument({ url: pdf, disableRange: entera, disableAutoFetch: !entera, disableStream: !entera, verbosity: 0 });
      const doc = await tarea.promise; if (ajeno()) return;
      const una = (await doc.getPage(1)).getViewport({ scale: 1 }); if (ajeno()) return;
      Object.assign(L, { doc, n: doc.numPages, base: { w: una.width, h: una.height } });
    } catch {
      if (!ajeno()) avisar(`${esc(T('lec_no_abre'))} <a href="${esc(pdf)}" target="_blank" rel="noopener">${esc(T('lec_fuera'))}</a>`);
      return;
    }
    avisar(''); caja().classList.add('lista');
    $('.lec-total').textContent = '/ ' + L.n; $('.lec-pie input').max = L.n;
    L.p = Math.min(Math.max(1, L.p), L.n);
    const d = await losDatos; if (ajeno()) return;
    L.textos = d?.textos || []; L.indice = d?.indice || [];
    if (buscado) buscar();
    mostrar(L.p, 0);
  }
  function soltar() {
    vigia?.disconnect(); vigia = null; vigiaMini?.disconnect(); vigiaMini = null;
    aLaVista.clear(); LIENZOS.clear(); cancelAnimationFrame(inercia);
    tarea?.destroy().catch(() => {}); tarea = null; L.doc = null;
  }
  function cerrar() { turno++; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); soltar(); ventana.replaceChildren(); }

  // --- Las páginas: un pliego (dos páginas, si caben) o todas en columna ---
  const pliego = (p) => { if (!L.dos) return [p]; if (p <= 1) return [null, 1]; const i = p % 2 ? p - 1 : p; return [i, i < L.n ? i + 1 : null]; };
  const visibles = () => pliego(L.p).filter(Boolean);
  function medidas() {
    const W = mesa().clientWidth, H = mesa().clientHeight, r = L.base.h / L.base.w;
    if (L.modo === 'seguida') { L.dos = false; const w = Math.min(W - (W < 820 ? 16 : 120), 880); return { w: Math.floor(w * L.zoom), h: Math.floor(w * r * L.zoom) }; }
    L.dos = W > 900 && W > H * 1.15 && L.n > 2;
    const cols = L.dos ? 2 : 1, ancho = W - (W < 820 ? 16 : 150), ampliada = caja().classList.contains('max');
    let h = H - (ampliada ? 16 : W < 820 ? 70 : 90), w = h / r;
    if (w * cols > ancho) { w = ancho / cols; h = w * r; }
    return { w: Math.floor(w * L.zoom), h: Math.floor(h * L.zoom) };
  }
  // Los dibujos de las páginas se guardan mientras no ocupen demasiado, y ninguno pasa de lo que admiten los móviles
  const LIENZOS = new Map(), TOPE_UNO = 12e6, TOPE = matchMedia('(pointer: coarse)').matches ? 4e7 : 9e7;
  function lienzo(n, w) {
    const clave = n + ':' + w, hay = LIENZOS.get(clave);
    if (hay) { LIENZOS.delete(clave); LIENZOS.set(clave, hay); return hay.lienzo; }
    const escala = Math.min(Math.min(2, devicePixelRatio || 1), Math.sqrt(TOPE_UNO / (w * w * L.base.h / L.base.w))), doc = L.doc;
    const uno = { px: w * w * escala * escala * L.base.h / L.base.w, lienzo: (async () => {
      const pag = await doc.getPage(n), vp = pag.getViewport({ scale: w / pag.getViewport({ scale: 1 }).width * escala });
      const c = document.createElement('canvas'); c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
      await pag.render({ canvas: c, canvasContext: c.getContext('2d'), viewport: vp }).promise;
      c.imagenes = await imagenesDe(pag, vp, c).catch(() => []);
      return c;
    })() };
    uno.lienzo.catch(() => LIENZOS.delete(clave));
    LIENZOS.set(clave, uno);
    let total = 0; for (const x of LIENZOS.values()) total += x.px;
    for (const [k, x] of LIENZOS) { if (total <= TOPE || LIENZOS.size <= 4) break; LIENZOS.delete(k); total -= x.px; }
    return uno.lienzo;
  }
  // Una copia para la pantalla y, si la página lleva imágenes, otra encima solo con ellas, que en la página oscura conserva su color
  function copia(c) {
    const r = document.createDocumentFragment(), d = document.createElement('canvas'); d.width = c.width; d.height = c.height; d.getContext('2d').drawImage(c, 0, 0); r.append(d);
    if (c.imagenes?.length) {
      const k = document.createElement('canvas'), x = k.getContext('2d'); k.className = 'lec-imagenes'; k.width = c.width; k.height = c.height;
      for (const m of c.imagenes) { const a = Math.floor(m.x) + 1, b = Math.floor(m.y) + 1, w = Math.ceil(m.w) - 2, h = Math.ceil(m.h) - 2; if (w > 0 && h > 0) x.drawImage(c, a, b, w, h, a, b, w, h); }
      r.append(k);
    }
    return r;
  }
  // Dónde pinta la página sus imágenes: cada una ocupa el cuadrado unidad, así que su sitio sale de la matriz acumulada en ese punto
  // de la lista de operaciones (como en PageKeeper, del mismo autor). La que cubre casi toda la página puede ser el papel de un escaneo, que se oscurece
  const por = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
  async function imagenesDe(pag, vp, c) {
    const { OPS } = pdfjs, { fnArray, argsArray } = await pag.getOperatorList(), pila = [], r = [];
    const pinta = new Set([OPS.paintImageXObject, OPS.paintInlineImageXObject, OPS.paintImageMaskXObject]);
    let m = vp.transform;
    fnArray.forEach((op, i) => {
      if (op === OPS.save) pila.push(m); else if (op === OPS.restore) m = pila.pop() ?? vp.transform; else if (op === OPS.transform) m = por(m, argsArray[i]);
      else if (pinta.has(op)) {
        const xs = [m[4], m[0] + m[4], m[2] + m[4], m[0] + m[2] + m[4]], ys = [m[5], m[1] + m[5], m[3] + m[5], m[1] + m[3] + m[5]], x = Math.min(...xs), y = Math.min(...ys), w = Math.max(...xs) - x, h = Math.max(...ys) - y;
        if (w >= 4 && h >= 4) r.push({ x, y, w, h });
      }
    });
    const area = (x) => x.w * x.h, toda = c.width * c.height, sueltas = r.filter((x) => area(x) < toda * .7);
    const cubre = sueltas.length < r.length || sueltas.reduce((s, x) => s + area(x), 0) >= toda * .85;
    return !cubre || !(await esPapel(pag, c)) ? r : sueltas.length < r.length ? sueltas : [];
  }
  // Un escaneo es casi todo claro y sin color, o lleva muchas letras encima
  async function esPapel(pag, c) {
    const k = document.createElement('canvas'); k.width = 48; k.height = Math.max(1, Math.round(48 * c.height / c.width));
    const x = k.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, k.width, k.height);
    const d = x.getImageData(0, 0, k.width, k.height).data; let claro = 0;
    for (let i = 0; i < d.length; i += 4) if (.2126 * d[i] + .7152 * d[i + 1] + .0722 * d[i + 2] > 170 && Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]) < 40) claro++;
    const parte = claro / (k.width * k.height);
    return parte >= .85 || (parte >= .6 && (await pag.getTextContent()).items.reduce((s, i) => s + (i.str || '').trim().length, 0) >= 300);
  }

  // Encima del dibujo: lo buscado, los enlaces y, para quien usa un lector de pantalla, el texto
  async function vestir(cara, n, w) {
    const doc = L.doc, pag = await doc.getPage(n); if (doc !== L.doc || +cara.dataset.n !== n) return;
    const vp = pag.getViewport({ scale: w / pag.getViewport({ scale: 1 }).width });
    cara.querySelectorAll('.lec-enlace, .lec-texto').forEach((x) => x.remove());
    if (L.textos[n - 1]) { const t = document.createElement('p'); t.className = 'oculto lec-texto'; t.lang = L.lengua; t.textContent = L.textos[n - 1]; cara.append(t); }
    marcar(cara, n, vp);
    for (const a of await pag.getAnnotations()) {
      if (a.subtype !== 'Link' || !(a.url || a.dest) || doc !== L.doc) continue;
      const [x1, y1, x2, y2] = vp.convertToViewportRectangle(a.rect), e = document.createElement(a.url ? 'a' : 'button');
      e.className = 'lec-enlace'; e.draggable = false;
      e.style.cssText = `left:${Math.min(x1, x2) / vp.width * 100}%;top:${Math.min(y1, y2) / vp.height * 100}%;width:${Math.abs(x2 - x1) / vp.width * 100}%;height:${Math.abs(y2 - y1) / vp.height * 100}%`;
      if (a.url) { e.href = a.url; e.target = '_blank'; e.rel = 'noopener'; e.title = a.url; e.setAttribute('aria-label', a.url); }
      else { e.type = 'button'; e.setAttribute('aria-label', T('lec_salto')); e.onclick = async () => { const d = typeof a.dest === 'string' ? await doc.getDestination(a.dest) : a.dest; if (d) ir(typeof d[0] === 'number' ? d[0] + 1 : await doc.getPageIndex(d[0]) + 1); }; }
      cara.append(e);
    }
  }
  const regla = document.createElement('canvas').getContext('2d'); regla.font = '100px sans-serif';
  async function marcar(cara, n, vp) {
    const doc = L.doc, busca = L.busca;
    cara.querySelectorAll('.lec-marca').forEach((x) => x.remove());
    if (!busca || !L.aciertos.includes(n)) return;
    const pag = await doc.getPage(n), { items } = await pag.getTextContent(); if (doc !== L.doc || busca !== L.busca || +cara.dataset.n !== n) return;
    vp ??= pag.getViewport({ scale: parseFloat(cara.style.width) / pag.getViewport({ scale: 1 }).width });
    // El texto de la página de corrido, con el trozo del que sale cada letra
    const { s, trozos } = corrido(items), { t, de } = plano(s);
    for (const [a, b] of donde(t, busca)) for (const { i, desde } of trozos) {
      const x1 = Math.max(de[a], desde) - desde, x2 = Math.min(de[b - 1] + 1, desde + i.str.length) - desde;
      if (x1 >= x2 || !i.str.slice(x1, x2).trim()) continue;
      const m = pdfjs.Util.transform(vp.transform, i.transform), alto = Math.hypot(m[2], m[3]), ancho = i.width * vp.scale, todo = regla.measureText(i.str).width || 1;
      const antes = regla.measureText(i.str.slice(0, x1)).width / todo * ancho, largo = regla.measureText(i.str.slice(x1, x2)).width / todo * ancho;
      const e = document.createElement('div'); e.className = 'lec-marca';
      e.style.cssText = `left:${m[4] + antes - 1}px;top:${m[5] - alto * .95}px;width:${largo + 2}px;height:${alto * 1.2}px`;
      cara.append(e);
    }
  }
  async function pintarCara(cara, n, m) {
    cara.replaceChildren(); cara.classList.toggle('vacia', !n); cara.style.width = m.w + 'px'; cara.style.height = m.h + 'px';
    if (!n) { delete cara.dataset.n; return; }
    cara.dataset.n = n;
    const c = await lienzo(n, m.w).catch(() => null);
    if (!c || +cara.dataset.n !== n || parseFloat(cara.style.width) !== m.w) return;
    cara.replaceChildren(copia(c)); vestir(cara, n, m.w).catch(() => {});
  }
  // De corrido: todas las páginas en columna, pero solo se pintan las que están a la vista o cerca
  let vigia = null; const aLaVista = new Set();
  function seguida(m) {
    const h = hoja();
    if (h.classList.contains('seguida') && h.children.length === L.n) for (const c of h.children) { c.style.width = m.w + 'px'; c.style.height = m.h + 'px'; }
    else {
      vigia?.disconnect(); aLaVista.clear(); h.className = 'lec-hoja seguida'; h.replaceChildren();
      for (let n = 1; n <= L.n; n++) { const c = document.createElement('div'); c.className = 'lec-cara'; c.dataset.n = n; c.style.width = m.w + 'px'; c.style.height = m.h + 'px'; h.append(c); }
      vigia = new IntersectionObserver((es) => { for (const { target: c, isIntersecting } of es) { if (isIntersecting) { aLaVista.add(c); pintarSeguida(c); } else { aLaVista.delete(c); c.replaceChildren(); delete c.dataset.pintada; } } }, { root: mesa(), rootMargin: '900px 0px' });
      for (const c of h.children) vigia.observe(c);
    }
    for (const c of aLaVista) pintarSeguida(c);
  }
  async function pintarSeguida(cara) {
    const m = medidas(), n = +cara.dataset.n; if (+cara.dataset.pintada === m.w) return;
    cara.dataset.pintada = m.w;
    const c = await lienzo(n, m.w).catch(() => null);
    if (!c || +cara.dataset.pintada !== m.w || !cara.isConnected) return;
    cara.replaceChildren(copia(c)); vestir(cara, n, m.w).catch(() => {});
  }
  function bajarA(p, suave) {
    const c = hoja().children[p - 1], M = mesa(); if (!c) return;
    M.scrollTo({ top: c.getBoundingClientRect().top - M.getBoundingClientRect().top + M.scrollTop - 12, behavior: suave && !quieto() ? 'smooth' : 'instant' });
  }
  let cuadro = 0;
  const alDesplazar = () => {
    if (L.modo !== 'seguida' || !L.doc) return;
    cancelAnimationFrame(cuadro);
    cuadro = requestAnimationFrame(() => {
      const c = hoja()?.children; if (!c?.length) return;
      const linea = mesa().getBoundingClientRect().top + mesa().clientHeight * .4; let a = 0, b = c.length - 1;
      while (a < b) { const k = (a + b) >> 1; if (c[k].getBoundingClientRect().bottom < linea) a = k + 1; else b = k; }
      if (L.p !== a + 1) { L.p = a + 1; alDia(); }
    });
  };
  function ponerModo(modo) {
    L.modo = modo === 'seguida' ? 'seguida' : 'libro'; vigia?.disconnect(); vigia = null; aLaVista.clear();
    caja().classList.toggle('seguida', L.modo === 'seguida');
    for (const b of $$('.lec-modos button')) b.setAttribute('aria-pressed', String(b.dataset.modo === L.modo));
  }
  function cambiarModo(modo) {
    if (modo === L.modo) return;
    ponerModo(modo); L.zoom = 1; mesa().classList.remove('ampliada'); hoja().className = 'lec-hoja'; hoja().replaceChildren(); mesa().scrollTo(0, 0);
    if (L.doc) mostrar(L.p, 0);
  }

  // Ir a una página. sentido: 1 adelante, -1 atrás, 0 sin pasar la hoja; quieta: en la columna, no se desplaza (al cambiar el tamaño)
  async function mostrar(p, sentido, quieta) {
    if (!L.doc) return;
    p = Math.max(1, Math.min(L.n, p));
    if (L.modo === 'seguida') { const antes = L.p; seguida(medidas()); L.p = p; alDia(); if (!quieta) bajarA(p, sentido && Math.abs(p - antes) <= 2); return; }
    if (L.ocupado) { L.pendiente = p; return; }
    const antes = pliego(L.p), m = medidas(), ahora = pliego(p), h = hoja(), suTurno = turno;
    const gira = sentido && !quieto() && h.children.length === ahora.length && antes.join() !== ahora.join();
    h.className = 'lec-hoja' + (L.dos ? ' dos' : ''); L.p = p; alDia();
    if (!gira) {
      // Si son las mismas páginas (otro tamaño), el dibujo de antes se estira hasta que llega el nuevo
      if (h.children.length !== ahora.length) h.replaceChildren(...ahora.map((_, i) => { const c = document.createElement('div'); c.className = 'lec-cara' + (L.dos ? (i ? ' der' : ' izq') : ''); return c; }));
      ahora.forEach((n, i) => {
        const c = h.children[i];
        if (n && +c.dataset.n === n && c.querySelector('canvas')) { c.style.width = m.w + 'px'; c.style.height = m.h + 'px'; c.querySelectorAll('.lec-marca').forEach((x) => x.remove()); lienzo(n, m.w).then((d) => { if (+c.dataset.n === n && parseFloat(c.style.width) === m.w) { c.replaceChildren(copia(d)); vestir(c, n, m.w).catch(() => {}); } }, () => {}); } else pintarCara(c, n, m);
      });
      cercanas(m); return;
    }
    L.ocupado = true;
    const caras = [...h.children], nuevos = await Promise.all(ahora.map((n) => (n ? lienzo(n, m.w).catch(() => null) : null)));
    if (suTurno !== turno) return;
    const hojilla = document.createElement('div'), delante = document.createElement('div'), dorso = document.createElement('div');
    hojilla.className = 'lec-hojilla'; dorso.className = 'dorso'; hojilla.append(delante, dorso); hojilla.style.width = m.w + 'px'; hojilla.style.height = m.h + 'px';
    const pon = (d, c) => { if (c) d.append(copia(c)); else d.style.background = 'none'; };
    let hasta, desde = 'rotateY(0deg)', queda = null;
    if (L.dos) {
      const k = sentido > 0 ? 1 : 0;
      pon(delante, caras[k].querySelector('canvas') && await lienzo(antes[k], m.w).catch(() => null)); pon(dorso, nuevos[1 - k]);
      hojilla.style.left = k * m.w + 'px'; hojilla.style.transformOrigin = k ? 'left center' : 'right center'; hasta = `rotateY(${k ? -180 : 180}deg)`;
      h.append(hojilla); pintarCara(caras[k], ahora[k], m); queda = () => pintarCara(caras[1 - k], ahora[1 - k], m);
    } else if (sentido > 0) { pon(delante, await lienzo(antes[0], m.w).catch(() => null)); hojilla.style.transformOrigin = 'left center'; hasta = 'rotateY(-100deg)'; h.append(hojilla); pintarCara(caras[0], ahora[0], m); }
    else { pon(delante, nuevos[0]); hojilla.style.transformOrigin = 'left center'; desde = 'rotateY(-100deg)'; hasta = 'rotateY(0deg)'; h.append(hojilla); queda = () => pintarCara(caras[0], ahora[0], m); }
    if (suTurno !== turno) return;
    const fin = async () => { await queda?.(); hojilla.remove(); if (suTurno !== turno) return; L.ocupado = false; cercanas(m); if (L.pendiente) { const x = L.pendiente; L.pendiente = null; mostrar(x, 0); } };
    const a = hojilla.animate([{ transform: desde }, { transform: hasta }], { duration: L.dos ? 560 : 380, easing: 'cubic-bezier(.45,.05,.35,1)', fill: 'forwards' });
    a.onfinish = a.oncancel = fin;
  }
  const cercanas = (m) => { for (const n of pliego(Math.min(L.n, L.p + (L.dos ? 2 : 1)))) if (n) lienzo(n, m.w).catch(() => {}); };
  const ir = (p) => mostrar(p, visibles().includes(p) ? 0 : p > L.p ? 1 : -1);
  const siguiente = () => { const u = visibles().at(-1); if (u < L.n) mostrar(L.modo === 'seguida' ? L.p + 1 : u + 1, 1); };
  const anterior = () => { const u = visibles()[0]; if (u > 1) mostrar(u - 1, -1); };
  function alDia() {
    const v = visibles();
    if (document.activeElement !== $('.lec-pie input')) $('.lec-pie input').value = v[0];
    $('.lec-ant').disabled = v[0] <= 1; $('.lec-sig').disabled = v.at(-1) >= L.n;
    $('.lec-cien').textContent = Math.round(L.zoom * 100) + ' %';
    marcarIndice(); apuntar(L.id, { p: v[0], m: L.modo });
  }

  // --- El índice y las páginas en miniatura ---
  let vigiaMini = null;
  function verIndice(si) {
    $('.lec-indice').hidden = !si; $('.lec-a-indice').setAttribute('aria-expanded', String(si));
    if (si) pestana(L.indice.length ? 'indice' : 'paginas'); else if ($('.lec-indice').contains(document.activeElement)) $('.lec-a-indice').focus();
  }
  function pestana(cual) {
    for (const x of ['indice', 'paginas']) { const t = $('#lec-tab-' + x); t.setAttribute('aria-selected', String(x === cual)); t.tabIndex = x === cual ? 0 : -1; }
    const e = $('#lec-entradas'), m = $('#lec-miniaturas'); e.hidden = cual !== 'indice'; m.hidden = cual !== 'paginas';
    if (cual === 'indice' && !e.childElementCount) {
      e.innerHTML = L.indice.length ? (L.indice[0].p > 1 ? `<button type="button" data-p="1"><span>${esc(T('lec_principio'))}</span><small>1</small></button>` : '') +
        L.indice.map((x, i) => `<button type="button" class="n${x.n}" data-i="${i}" data-p="${x.p}"><span lang="${L.lengua}">${esc(x.t)}</span><small>${x.p}</small></button>`).join('') : `<p>${esc(T('lec_sin_indice'))}</p>`;
    }
    if (cual === 'paginas' && !m.childElementCount && L.base) {
      m.style.setProperty('--forma', (L.base.w / L.base.h).toFixed(3));
      m.innerHTML = Array.from({ length: L.n }, (_, i) => `<button type="button" data-p="${i + 1}" aria-label="${esc(T('lec_pagina', i + 1))}"><span class="lec-mini"></span>${i + 1}</button>`).join('');
      vigiaMini = new IntersectionObserver((es) => { for (const { target: b, isIntersecting } of es) if (isIntersecting) { vigiaMini.unobserve(b); lienzo(+b.dataset.p, 110).then((c) => b.firstChild.append(copia(c)), () => {}); } }, { root: m, rootMargin: '300px 0px' });
      for (const b of m.children) vigiaMini.observe(b);
    }
    marcarIndice(true);
  }
  function marcarIndice(centrar) {
    if ($('.lec-indice').hidden) return;
    const v = visibles(); let aqui = -1; L.indice.forEach((x, i) => { if (x.p <= v.at(-1)) aqui = i; });
    for (const b of $$('#lec-entradas button')) b.toggleAttribute('aria-current', +(b.dataset.i ?? -1) === aqui);
    for (const b of $$('#lec-miniaturas button')) b.toggleAttribute('aria-current', v.includes(+b.dataset.p));
    if (centrar) $('.lec-indice [role=tabpanel]:not([hidden]) [aria-current]')?.scrollIntoView({ block: 'center' });
  }

  // --- Buscar: las páginas que lo llevan todo, como en el buscador de la escuela ---
  function buscar() {
    const texto = $('.lec-buscar input').value.trim(), q = texto.length >= 2 ? consulta(texto) : null;
    L.busca = q && (q.frases.length || q.palabras.length) ? q : null;
    if (L.textos.length && L.suyos !== L.textos) { L.llanos = L.textos.map((t) => plano(t).t); L.suyos = L.textos; }
    const llanos = L.textos.length ? L.llanos : [];
    L.aciertos = L.busca ? llanos.flatMap((t, i) => (donde(t, L.busca).length ? [i + 1] : [])) : [];
    $('.lec-cuantas').textContent = L.busca ? (L.aciertos.length ? T('lec_aciertos', L.aciertos.length) : T('lec_nada')) : '';
    for (const b of ['.lec-acierto-ant', '.lec-acierto-sig']) { $(b).disabled = !L.aciertos.length; $(b).hidden = !L.busca; }
    for (const c of $$('.lec-hoja .lec-cara[data-n]')) if (c.querySelector('canvas')) marcar(c, +c.dataset.n).catch(() => {});
  }
  function acierto(d) {
    const v = visibles(); if (!L.aciertos.length) return;
    const p = d > 0 ? L.aciertos.find((n) => n > v.at(-1)) ?? L.aciertos[0] : L.aciertos.findLast((n) => n < v[0]) ?? L.aciertos.at(-1);
    if (!v.includes(p)) ir(p);
  }

  // --- El aspecto: la página sigue el tema de la escuela hasta que se elige aquí; al cambiar el tema, vuelve a seguirlo ---
  function ponerPapel() {
    const tema = document.documentElement.dataset.tema === 'oscuro' ? 'oscuro' : 'claro'; if (temaDePapel !== tema) { papel = ''; temaDePapel = tema; }
    const p = papel || tema, c = caja(); if (!c) return;
    c.classList.toggle('oscura', p === 'oscuro'); c.classList.toggle('en-color', colorDeImagenes);
    for (const b of $$('.lec-papel button')) b.setAttribute('aria-pressed', String(b.dataset.papel === p));
    $('.lec-color').hidden = p !== 'oscuro';
  }
  new MutationObserver(ponerPapel).observe(document.documentElement, { attributes: true, attributeFilter: ['data-tema'] });
  const verAspecto = (si) => { $('.lec-aspecto').hidden = !si; $('.lec-a-aspecto').setAttribute('aria-expanded', String(si)); if (si) $('.lec-papel [aria-pressed=true]').focus(); };

  // --- Ampliar la zona de lectura: sin barras y, donde el navegador lo deja, a pantalla completa ---
  function ampliar(si) {
    const c = caja(); if (!c || c.classList.contains('max') === si) return;
    c.classList.toggle('max', si);
    if (si) (c.requestFullscreen || c.webkitRequestFullscreen)?.call(c)?.catch?.(() => {}); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    $(si ? '.lec-reducir' : '.lec-ampliar').focus({ preventScroll: true });
    if (L.doc) mostrar(L.p, 0);
  }
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) ampliar(false); });
  // La barra de abajo sube a la de arriba si el título conserva sitio para leerse
  function colocarPie() {
    const pie = $('.lec-pie'), barra = $('.lec-barra'); if (!pie) return;
    const arriba = innerWidth > 1000; caja().classList.toggle('pie-arriba', arriba);
    if (arriba) barra.insertBefore(pie, $('.lec-buscar')); else caja().append(pie);
    if (arriba && $('#lector-titulo').clientWidth < 150) { caja().classList.remove('pie-arriba'); caja().append(pie); }
  }
  let espera = 0, ancho = innerWidth;
  addEventListener('resize', () => {
    if (!ventana.open || !caja()) return;
    // El teclado del móvil, al buscar o escribir la página, no cambia el tamaño de lo que se lee
    if (innerWidth === ancho && ventana.contains(document.activeElement) && document.activeElement.matches('input:not([type=checkbox])') && matchMedia('(pointer: coarse)').matches) return;
    ancho = innerWidth; colocarPie(); clearTimeout(espera); espera = setTimeout(() => mostrar(L.p, 0), 150);
  });

  // --- El tamaño, anclado al punto que hay bajo el dedo o el ratón ---
  function zoom(z, px, py) {
    const M = mesa(), r = M.getBoundingClientRect(), nuevo = Math.max(1, Math.min(4, Math.round(z * 20) / 20)); if (nuevo === L.zoom || !L.doc || L.ocupado) return;
    px ??= r.left + M.clientWidth / 2; py ??= r.top + M.clientHeight / 2;
    const a = $('.lec-marco').getBoundingClientRect(), fx = (px - a.left) / a.width, fy = (py - a.top) / a.height;
    L.zoom = nuevo; M.classList.toggle('ampliada', nuevo > 1); mostrar(L.p, 0, true);
    const b = $('.lec-marco').getBoundingClientRect(); M.scrollLeft += b.left + fx * b.width - px; M.scrollTop += b.top + fy * b.height - py;
  }
  let inercia = 0;
  function gestos() {
    const M = mesa(), marco = $('.lec-marco'), dedos = new Map();
    let i = null, pinza = null, toque = 0, espera = 0, movido = false;
    const arrastra = () => L.zoom > 1 || L.modo === 'seguida';
    const desliza = (vx, vy) => { const paso = () => { if (Math.abs(vx) < .02 && Math.abs(vy) < .02) return; M.scrollLeft -= vx * 16; M.scrollTop -= vy * 16; vx *= .95; vy *= .95; inercia = requestAnimationFrame(paso); }; inercia = requestAnimationFrame(paso); };
    M.addEventListener('pointerdown', (e) => {
      cancelAnimationFrame(inercia); if (e.button > 0) return;
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY }); movido = false;
      if (dedos.size === 1) i = { x: e.clientX, y: e.clientY, t: Date.now(), sl: M.scrollLeft, st: M.scrollTop, cara: e.target.closest('.lec-cara'), enlace: e.target.closest('.lec-enlace'), lx: e.clientX, ly: e.clientY, lt: Date.now(), vx: 0, vy: 0 };
      if (dedos.size === 2) { const [a, b] = [...dedos.values()], r = marco.getBoundingClientRect(), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2; pinza = { d: Math.hypot(a.x - b.x, a.y - b.y), cx, cy, f: 1 }; marco.style.transformOrigin = `${cx - r.left}px ${cy - r.top}px`; i = null; movido = true; }
    });
    const mueve = (e) => {
      if (!dedos.has(e.pointerId)) return;
      dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinza && dedos.size === 2) { const [a, b] = [...dedos.values()]; pinza.f = Math.max(1 / L.zoom, Math.min(4 / L.zoom, Math.hypot(a.x - b.x, a.y - b.y) / pinza.d)); marco.style.transform = `scale(${pinza.f})`; return; }
      if (!i) return;
      const dx = e.clientX - i.x, dy = e.clientY - i.y; if (Math.abs(dx) > 5 || Math.abs(dy) > 5) movido = true;
      if (!arrastra() || !movido) return;
      M.classList.add('arrastre'); M.scrollLeft = i.sl - dx; M.scrollTop = i.st - dy;
      const t = Date.now(), dt = Math.max(1, t - i.lt); i.vx = .7 * i.vx + .3 * (e.clientX - i.lx) / dt; i.vy = .7 * i.vy + .3 * (e.clientY - i.ly) / dt; i.lx = e.clientX; i.ly = e.clientY; i.lt = t;
    };
    const suelta = (e) => {
      if (!dedos.has(e.pointerId)) return;
      if (pinza) { const { f, cx, cy } = pinza; marco.style.transform = marco.style.transformOrigin = ''; pinza = null; dedos.clear(); i = null; if (Math.abs(f - 1) > .03) zoom(L.zoom * f, cx, cy); return; }
      dedos.delete(e.pointerId); M.classList.remove('arrastre');
      const x = i; i = null; if (!x || e.type === 'pointercancel') return;
      const dx = e.clientX - x.x, dy = e.clientY - x.y, ahora = Date.now(), fija = !arrastra();
      if (fija && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) siguiente(); else anterior(); }
      else if (movido) { if (arrastra() && e.pointerType !== 'mouse' && ahora - x.lt < 80 && !quieto()) desliza(x.vx, x.vy); }
      else if (ahora - x.t < 400 && !x.enlace) {
        // Dos toques amplían ahí o devuelven el tamaño; uno, en una página, la pasa
        if (ahora - toque < 320) { toque = 0; clearTimeout(espera); if (L.zoom > 1) zoom(1); else zoom(2.5, e.clientX, e.clientY); return; }
        toque = ahora;
        if (fija && x.cara) espera = setTimeout(() => { if (L.dos ? x.cara.classList.contains('izq') : e.clientX < M.clientWidth / 3) anterior(); else siguiente(); }, 330);
      }
    };
    M.addEventListener('pointermove', mueve); M.addEventListener('pointerup', suelta); M.addEventListener('pointercancel', suelta);
    M.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') suelta(e); });
    // Arrastrar desde un enlace no lo abre
    M.addEventListener('click', (e) => { if (movido && e.target.closest('.lec-enlace')) { e.preventDefault(); e.stopPropagation(); } }, true);
    M.addEventListener('wheel', (e) => {
      if (!e.ctrlKey && !e.metaKey) {
        if (arrastra()) return;
        e.preventDefault(); const t = Date.now(); if (Math.abs(e.deltaY) < 4 || t - (gestos.rueda || 0) < 350) return;
        gestos.rueda = t; if (e.deltaY > 0) siguiente(); else anterior(); return;
      }
      e.preventDefault(); zoom(L.zoom * Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * .004), e.clientX, e.clientY);
    }, { passive: false });
    M.addEventListener('scroll', alDesplazar, { passive: true });
  }

  // --- Los botones ---
  function conectar() {
    const al = (s, f) => { $(s).onclick = f; };
    al('.lec-cerrar', () => ventana.close());
    al('.lec-a-indice', () => verIndice($('.lec-indice').hidden)); al('.lec-cerrar-indice', () => verIndice(false));
    al('#lec-tab-indice', () => pestana('indice')); al('#lec-tab-paginas', () => pestana('paginas'));
    $('.lec-pestanas').onkeydown = (e) => { if (!e.target.matches('[role=tab]') || !/^Arrow(Left|Right)$/.test(e.key)) return; e.preventDefault(); e.stopPropagation(); const x = e.target.id === 'lec-tab-indice' ? 'paginas' : 'indice'; pestana(x); $('#lec-tab-' + x).focus(); };
    $('.lec-indice').addEventListener('click', (e) => { const b = e.target.closest('[data-p]'); if (!b) return; ir(+b.dataset.p); if (innerWidth < 1000) { verIndice(false); caja().focus({ preventScroll: true }); } });
    al('.lec-a-aspecto', () => verAspecto($('.lec-aspecto').hidden));
    for (const b of $$('.lec-papel button')) b.onclick = () => { papel = b.dataset.papel === temaDePapel ? '' : b.dataset.papel; ponerPapel(); };
    $('.lec-color input').onchange = (e) => { colorDeImagenes = e.target.checked; ponerPapel(); };
    caja().addEventListener('pointerdown', (e) => { if (!$('.lec-aspecto').hidden && !e.target.closest('.lec-aspecto, .lec-a-aspecto')) verAspecto(false); });
    al('.lec-a-buscar', () => verBuscar(!caja().classList.contains('buscando')));
    let t = 0; const campo = $('.lec-buscar input');
    campo.oninput = () => { clearTimeout(t); t = setTimeout(buscar, 200); };
    campo.onkeydown = (e) => { if (e.key !== 'Enter') return; e.preventDefault(); clearTimeout(t); buscar(); acierto(e.shiftKey ? -1 : 1); };
    al('.lec-acierto-ant', () => acierto(-1)); al('.lec-acierto-sig', () => acierto(1));
    al('.lec-ant', anterior); al('.lec-sig', siguiente);
    al('.lec-ampliar', () => ampliar(true)); al('.lec-reducir', () => ampliar(false));
    al('.lec-menos', () => zoom(L.zoom - .5)); al('.lec-mas', () => zoom(L.zoom + .5)); al('.lec-cien', () => zoom(1));
    for (const b of $$('.lec-modos button')) b.onclick = () => cambiarModo(b.dataset.modo);
    const num = $('.lec-pie input');
    num.onfocus = () => num.select(); num.onblur = () => { num.value = visibles()[0]; };
    num.onchange = () => { const n = Math.round(+num.value); if (n >= 1 && n <= L.n) ir(n); else num.value = visibles()[0]; };
    num.onkeydown = (e) => { if (e.key === 'Enter') { num.onchange(); num.blur(); caja().focus({ preventScroll: true }); } };
    al('.lec-bajar', async () => {
      const b = $('.lec-bajar'); if (!L.doc || b.getAttribute('aria-disabled')) return; b.setAttribute('aria-disabled', 'true');
      try {
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([await L.doc.getData()], { type: 'application/pdf' })); a.download = decodeURIComponent(L.pdf.split('/').pop());
        caja().append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 9000);
      } catch { open(L.pdf, '_blank', 'noopener'); }
      b.removeAttribute('aria-disabled');
    });
    gestos();
  }
  // El buscador, en las pantallas estrechas, se despliega
  const verBuscar = (si) => { caja().classList.toggle('buscando', si); $('.lec-a-buscar').setAttribute('aria-expanded', String(si)); if (si) $('.lec-buscar input').focus(); };
  // Escape cierra primero lo que esté abierto dentro
  const algoAbierto = () => {
    if (!caja()) return false;
    if (!$('.lec-aspecto').hidden) { verAspecto(false); $('.lec-a-aspecto').focus(); return true; }
    if (!$('.lec-indice').hidden) { verIndice(false); return true; }
    if (document.activeElement === $('.lec-buscar input')) { verBuscar(false); mesa().focus({ preventScroll: true }); return true; }
    if (caja().classList.contains('max')) { ampliar(false); return true; }
    return false;
  };
  ventana.addEventListener('cancel', (e) => { if (algoAbierto()) e.preventDefault(); });
  ventana.addEventListener('keydown', (e) => {
    if (!caja()) return;
    if (e.key === 'Escape') { if (algoAbierto()) e.preventDefault(); return; }
    if ((e.ctrlKey || e.metaKey) && e.key === 'f') { e.preventDefault(); verBuscar(true); $('.lec-buscar input').select(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input') || e.target.closest('.lec-indice')) return;
    const M = mesa(), baja = { ArrowDown: 80, ArrowUp: -80 }[e.key] ?? (e.key === ' ' && !e.target.closest('button, a') ? M.clientHeight * .85 * (e.shiftKey ? -1 : 1) : 0);
    const hacer = { ArrowRight: siguiente, PageDown: siguiente, ArrowLeft: anterior, PageUp: anterior, Home: () => ir(1), End: () => ir(L.n), '+': () => zoom(L.zoom + .5), '=': () => zoom(L.zoom + .5), '-': () => zoom(L.zoom - .5), 0: () => zoom(1) }[e.key];
    if (baja) { e.preventDefault(); if (L.modo === 'seguida' || L.zoom > 1) M.scrollBy({ top: baja }); else if (baja > 0) siguiente(); else anterior(); } else if (hacer) { e.preventDefault(); hacer(); }
  });
  return { abrir, cerrar, ir: (p) => { if (L.doc && p) ir(p); } };
}
