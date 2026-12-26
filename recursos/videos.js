// SPDX-License-Identifier: AGPL-3.0-or-later
// La cabecera de las páginas de los vídeos (ADR 39), que no abren la escuela: el buscador lleva a ella, el idioma cambia de página, y el
// sol y el menú de accesibilidad hacen lo mismo que allí (web.js), con lo que se eligió en ella
(() => {
  const $ = (s) => document.querySelector(s), raiz = document.documentElement, T = JSON.parse($('#textos').textContent), menu = $('#menu');
  const ICONO = { copiar: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>', enviar: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11zM21.854 2.147l-10.94 10.939"/>', hecho: '<path d="M20 6 9 17l-5-5"/>' };
  const el = (n, a = {}, ...h) => { const e = document.createElement(n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); e.append(...h); return e; };

  const ponTema = (t) => { raiz.dataset.tema = t; const r = t === 'oscuro' ? T.ver_dia : T.ver_noche, b = $('#tema'); b.setAttribute('aria-label', r); b.title = r; $('#tema .nube > span').textContent = r; };
  ponTema(raiz.dataset.tema);
  $('#tema').addEventListener('click', () => ponTema(raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro'));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => ponTema(e.matches ? 'oscuro' : 'claro'));

  $('#buscador').addEventListener('submit', (e) => { e.preventDefault(); const q = $('#q').value.trim(); if (q) location.href = `/?lang=${e.currentTarget.dataset.lengua}#buscar=${encodeURIComponent(q)}`; });

  let abridor = null;
  const situar = (b) => {
    const r = b.getBoundingClientRect(), m = menu.getBoundingClientRect();
    menu.style.left = Math.max(12, Math.min(r.right - m.width, innerWidth - m.width - 12)) + 'px';
    menu.style.top = (r.bottom + 6 + m.height < innerHeight - 8 ? r.bottom + 6 : Math.max(8, r.top - m.height - 6)) + 'px';
  };
  const abrir = (b, ...dentro) => {
    menu.setAttribute('aria-label', b.getAttribute('aria-label') || b.textContent.trim());
    menu.replaceChildren(...dentro); menu.showPopover(); abridor = b; b.setAttribute('aria-expanded', 'true'); situar(b); (menu.querySelector('[aria-current]') || menu.querySelector('button, a')).focus({ preventScroll: true });
  };
  menu.addEventListener('toggle', (e) => {
    if (e.newState !== 'closed' || !abridor) return;
    const b = abridor; b.setAttribute('aria-expanded', 'false');
    if (menu.contains(document.activeElement) || document.activeElement === document.body) b.focus({ preventScroll: true });
    setTimeout(() => { if (abridor === b) abridor = null; }); // el mismo clic que lo cierra no lo vuelve a abrir
  });
  addEventListener('scroll', () => { if (abridor && menu.matches(':popover-open')) situar(abridor); }, { passive: true });

  const opcion = (icono, texto, hacer) => { const o = el('button', { type: 'button' }); o.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONO[icono]}</svg>`; o.append(el('span', {}, texto)); o.onclick = () => hacer(o); return o; };
  $('#acciones').addEventListener('click', (e) => {
    const b = e.currentTarget, url = $('link[rel=canonical]').href;
    if (b === abridor) { menu.hidePopover(); return; }
    abrir(b, el('p', {}, T.compartir + ' ', el('b', {}, b.dataset.que)),
      ...(navigator.share ? [opcion('enviar', T.enviar, () => { menu.hidePopover(); navigator.share({ url }).catch(() => {}); })] : []),
      opcion('copiar', T.copiar, async (o) => {
        try { await navigator.clipboard.writeText(url); } catch { const a = el('textarea', { style: 'position:fixed;opacity:0' }); a.value = url; menu.append(a); a.select(); document.execCommand('copy'); a.remove(); }
        o.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONO.hecho}</svg>`; o.append(el('span', { role: 'status' }, T.copiado));
        setTimeout(() => { if (o.isConnected && menu.matches(':popover-open')) menu.hidePopover(); }, 1300);
      }));
  });

  // El idioma: cada uno es un enlace a esta página en él, que dice la propia página (hreflang)
  const idioma = $('#idioma'), lenguas = idioma.dataset.lenguas.split(' ').map((x) => x.split(':'));
  idioma.setAttribute('aria-label', `${idioma.title}: ${lenguas.find(([l]) => l === raiz.lang)[1]}, ${raiz.lang.toUpperCase()}`);
  idioma.addEventListener('click', () => {
    if (idioma === abridor) { menu.hidePopover(); return; }
    abrir(idioma, ...lenguas.map(([l, nombre]) => {
      const a = el('a', { class: 'lengua', lang: l, hreflang: l, href: new URL($(`link[hreflang=${l}]`).href).pathname + location.hash, ...(l === raiz.lang && { 'aria-current': 'page' }) });
      a.innerHTML = '<svg class="marca" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'; a.append(el('span', {}, nombre));
      a.addEventListener('click', () => menu.hidePopover());
      return a;
    }));
  });

  const ajustar = (k, v) => {
    const d = raiz.dataset, a = {};
    if (v) d[k] = v; else delete d[k];
    for (const x of ['letra', 'espacio', 'calma']) if (d[x]) a[x] = d[x];
    try { if (Object.keys(a).length) localStorage.setItem('bilateria-accesible', JSON.stringify(a)); else localStorage.removeItem('bilateria-accesible'); } catch { /* vale para esta visita */ }
  };
  $('#accesible').addEventListener('click', (e) => {
    const b = e.currentTarget, d = raiz.dataset, marcas = [];
    if (b === abridor) { menu.hidePopover(); return; }
    const boton = (texto, puesto, hacer, estilo) => {
      const o = el('button', { type: 'button', ...(estilo && { style: estilo }) });
      o.innerHTML = '<svg class="marca" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'; o.append(el('span', {}, texto));
      marcas.push(() => o.setAttribute('aria-pressed', String(puesto())));
      o.onclick = () => { hacer(); for (const m of marcas) m(); situar(b); };
      return o;
    };
    const interruptor = (k, texto) => boton(texto, () => Boolean(d[k]), () => ajustar(k, d[k] ? '' : '1'));
    const dentro = [el('div', { role: 'group', 'aria-labelledby': 'tam-texto' }, el('p', { id: 'tam-texto' }, T.tam_texto),
      ...T.tam_niveles.map((x, i) => boton(x, () => +(d.letra || 1) === i + 1, () => ajustar('letra', i ? String(i + 1) : ''), `font-size:${[1, 1.15, 1.3, 1.5][i]}rem`))),
    el('hr'), interruptor('espacio', T.mas_espacio), ...(matchMedia('(prefers-reduced-motion: reduce)').matches ? [] : [interruptor('calma', T.sin_movimiento)])];
    for (const m of marcas) m();
    abrir(b, ...dentro);
  });
})();
