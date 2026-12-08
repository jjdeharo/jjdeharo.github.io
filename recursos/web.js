// SPDX-License-Identifier: AGPL-3.0-or-later
// La portada, los temas y el buscador. La dirección dice qué se ve: #mates (un tema), #todas o #buscar=palabras.
'use strict';
(() => {
  const $ = (s) => document.querySelector(s);
  const temas = JSON.parse($('#temas').textContent);
  const fichas = [...document.querySelectorAll('#fichas .app')];
  const q = $('#q'), portada = $('#portada'), cesped = $('.cesped'), vista = $('#vista'), lado = $('#lado'), contenido = $('#contenido');
  const llano = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const el = (etiqueta, atributos = {}, ...hijos) => { const n = document.createElement(etiqueta); for (const k in atributos) n.setAttribute(k, atributos[k]); n.append(...hijos); return n; };
  const volver = () => { const a = el('a', { class: 'volver', href: '#' }); a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7M19 12H5"/></svg>Todas las aulas'; return a; };
  const rejilla = (lista, clase = '') => el('div', { class: ('rejilla ' + clase).trim() }, ...lista);
  const alfabetico = (a, b) => a.dataset.nombre.localeCompare(b.dataset.nombre, 'es');

  const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // La franja del tema se queda fija arriba: se mide para que los saltos no dejen nada debajo de ella
  const medir = () => {
    const cabeza = $('.cabeza'), fila = $('.apartados');
    const fijo = cabeza && getComputedStyle(cabeza).display !== 'contents' ? cabeza : fila;
    document.documentElement.style.setProperty('--fijo', (fijo ? fijo.offsetHeight : 0) + 'px');
  };
  // El botón del apartado que se está viendo. Si se ha pulsado uno, ese, hasta que la persona vuelva a desplazarse
  let elegido = '';
  function marcar() {
    const titulos = [...contenido.querySelectorAll('h3[id^=apartado-]')];
    if (!titulos.length) return;
    const limite = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fijo')) + innerHeight * 0.25;
    const visto = titulos.filter((h) => h.getBoundingClientRect().top <= limite).pop() || titulos[0];
    const id = elegido || visto.id.slice(9);
    for (const b of contenido.querySelectorAll('.apartados button')) {
      const si = b.dataset.apartado === id;
      if (si === b.hasAttribute('aria-current')) continue;
      b.toggleAttribute('aria-current', si);
      if (si) { b.setAttribute('aria-current', 'true'); const f = b.parentElement; f.scrollTo({ left: b.offsetLeft - f.offsetLeft - 16, behavior: quieto() ? 'auto' : 'smooth' }); }
    }
  }
  addEventListener('scroll', marcar, { passive: true });
  addEventListener('resize', () => { medir(); marcar(); });
  for (const e of ['wheel', 'touchmove', 'pointerdown', 'mousedown', 'keydown']) addEventListener(e, (ev) => { if (ev.type !== 'keydown' || /^(Arrow|Page|Home|End)/.test(ev.key)) elegido = ''; }, { passive: true });

  function verTema(t) {
    vista.classList.remove('ancha');
    vista.style.setProperty('--pared', t.pared); vista.style.setProperty('--letra', t.texto);
    const fijo = el('div', { class: 'fijo' }, el('ul', { 'aria-label': 'Temas' }, ...temas.map((o) => el('li', {}, el('a', { href: '#' + o.id, ...(o === t && { 'aria-current': 'page' }) }, o.nombre)))));
    fijo.insertAdjacentHTML('afterbegin', `<svg class="dibujo" viewBox="0 0 400 250" aria-hidden="true"><use href="#d-${t.id}"/></svg>`);
    lado.replaceChildren(fijo);
    const fichasDe = (t) => [true, false].flatMap((si) => fichas.filter((f) => f.dataset.temas.split(' ').some((x) => x.split(':')[0] === t.id) && (f.dataset.temas.split(/[ :]/)[0] === t.id) === si)); // primero, las que tienen este tema como principal
    const apps = el('div', { class: 'apps' });
    const franja = el('div', { class: 'franja' }, volver(), el('h2', { id: 'rotulo', tabindex: -1 }, t.nombre));
    const cabeza = el('div', { class: 'cabeza' }, franja);
    elegido = '';
    if (t.apartados) {
      const suyas = fichasDe(t);
      const es = (f, id) => f.dataset.temas.split(' ').includes(`${t.id}:${id}`);
      const grupos = t.apartados.map(([id, nombre]) => [id, nombre, suyas.filter((f) => es(f, id))]);
      grupos.push(['otras', 'Otras', suyas.filter((f) => !t.apartados.some(([id]) => es(f, id)))]); // las recién llegadas
      const llenos = grupos.filter((g) => g[2].length);
      cabeza.append(el('nav', { class: 'apartados', 'aria-label': 'Apartados' }, ...llenos.map(([id, nombre]) => {
        const b = el('button', { type: 'button', 'data-apartado': id }, nombre);
        b.onclick = () => { elegido = id; marcar(); document.getElementById('apartado-' + id).scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth' }); };
        return b;
      })));
      apps.append(...llenos.flatMap(([id, nombre, lista]) => [el('h3', { id: 'apartado-' + id }, nombre, el('small', {}, String(lista.length), el('span', { class: 'oculto' }, ' aplicaciones'))), rejilla(lista)]));
    } else { franja.append(el('p', {}, t.frase)); apps.append(rejilla(fichasDe(t))); }
    etiquetas(t.id);
    contenido.replaceChildren(cabeza, apps);
    medir(); marcar();
    document.title = `${t.nombre}. IES Bilateria`;
  }

  // Cada aplicación dice en qué temas y apartados está. Dentro de un aula, solo los de las otras aulas (aula = su id)
  function etiquetas(aula) {
    for (const f of fichas) {
      const d = f.querySelector('.donde');
      let quedan = 0;
      for (const i of d.children) { i.hidden = i.dataset.t === aula; if (!i.hidden) quedan++; }
      d.hidden = !quedan; d.classList.toggle('tambien', Boolean(aula));
    }
  }
  function verLista(rotulo, lista, nota, clase) {
    vista.classList.add('ancha');
    lado.replaceChildren();
    etiquetas('');
    contenido.replaceChildren(el('div', { class: 'apps' }, volver(), el('h2', { id: 'rotulo', tabindex: -1 }, rotulo), el('p', { class: 'nota' }, ...(nota || [])), rejilla(lista, clase)));
    document.title = `${rotulo}. IES Bilateria`;
  }

  // Todas las palabras tienen que estar; primero las que las llevan en el nombre
  const con = (s, p) => new RegExp('(^|[^a-z0-9])' + p.replace(/[^a-z0-9]/g, '.')).test(s);
  function buscar(texto) {
    const palabras = llano(texto).split(/\s+/).filter(Boolean);
    const puntos = (f) => palabras.reduce((s, p) => s + (f.dataset.nombre.startsWith(p) ? 5 : con(f.dataset.nombre, p) ? 4 : con(f.dataset.cerca, p) ? 3 : con(f.dataset.buscar, p) ? 1 : 0), 0);
    return fichas.filter((f) => palabras.every((p) => f.dataset.buscar.includes(p))).map((f) => [puntos(f), f]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
  }

  let antes = '';
  function pintar() {
    const h = decodeURIComponent(location.hash.slice(1));
    const t = temas.find((x) => x.id === h);
    const texto = h.startsWith('buscar=') ? h.slice(7) : '';
    const dentro = Boolean(t || texto || h === 'todas');
    portada.hidden = cesped.hidden = dentro; vista.hidden = !dentro; document.body.classList.toggle('dentro', dentro);
    if (document.activeElement !== q) q.value = texto;
    if (t) verTema(t);
    else if (h === 'todas') verLista('Todas las aplicaciones', [...fichas].sort(alfabetico), [`${fichas.length}, por orden alfabético.`]);
    else if (texto) {
      const r = buscar(texto);
      const nota = r.length ? [] : ['Prueba con otra palabra o entra en un aula.'];
      verLista(r.length ? `${r.length} ${r.length === 1 ? 'aplicación' : 'aplicaciones'} con «${texto}»` : `Ninguna aplicación con «${texto}»`, r, nota);
    } else document.title = 'IES Bilateria · aplicaciones gratuitas';
    antes = h;
  }

  // Al entrar en un aula o salir de ella, el dibujo crece o vuelve a su sitio
  function cambiar() {
    const h = decodeURIComponent(location.hash.slice(1));
    const buscando = h.startsWith('buscar=') && (antes.startsWith('buscar=') || document.activeElement === q);
    const aula = document.getElementById('aula-' + h) || document.getElementById('aula-' + antes);
    const dibujo = aula && aula.querySelector('svg');
    const despues = () => { if (!buscando) { scrollTo(0, 0); const r = $('#rotulo'); if (r && !vista.hidden && document.activeElement !== q) r.focus({ preventScroll: true }); } };
    if (buscando || !document.startViewTransition || quieto()) { pintar(); despues(); return; }
    const nombrar = (si) => { if (dibujo) dibujo.style.viewTransitionName = si && !portada.hidden ? 'aula' : ''; };
    nombrar(true);
    const tr = document.startViewTransition(() => { nombrar(false); pintar(); despues(); nombrar(true); });
    tr.finished.finally(() => nombrar(false));
  }
  addEventListener('hashchange', cambiar);

  let volverA = '';
  q.addEventListener('input', () => {
    const v = q.value.trim();
    const h = location.hash;
    if (!h.startsWith('#buscar=')) volverA = h;
    if (v.length >= 2) { const n = '#buscar=' + encodeURIComponent(v); if (h.startsWith('#buscar=')) { history.replaceState(null, '', n); pintar(); } else location.hash = n; }
    else if (!v && h.startsWith('#buscar=')) location.hash = volverA || '#';
  });
  q.addEventListener('keydown', (e) => { if (e.key === 'Escape') { q.value = ''; q.dispatchEvent(new Event('input')); } });
  $('#buscador').addEventListener('submit', (e) => { e.preventDefault(); q.blur(); });

  const raiz = document.documentElement;
  // El botón enseña adonde lleva: la luna con el tema claro, el sol con el oscuro (los dibujos, en estilos.css)
  const ponTema = (t) => {
    raiz.dataset.tema = t;
    const rotulo = t === 'oscuro' ? 'Pasar al tema claro' : 'Pasar al tema oscuro';
    $('#tema').setAttribute('aria-label', rotulo); $('#tema').title = rotulo;
  };
  ponTema(raiz.dataset.tema);
  $('#tema').addEventListener('click', () => ponTema(raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro'));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => ponTema(e.matches ? 'oscuro' : 'claro'));

  for (const a of document.querySelectorAll('footer a')) { a.target = '_blank'; a.rel = 'noopener'; }
  pintar();
})();
