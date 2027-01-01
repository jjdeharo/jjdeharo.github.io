// SPDX-License-Identifier: AGPL-3.0-or-later
// La portada, los temas y el buscador. La dirección dice qué se ve: #mates (un tema), #mates/funciones
// (uno de sus apartados), #todas, #nuevas, #azar, #creditos,
// #salon (el salón de actos, con los vídeos), #salon/genetica (uno de sus temas), #salon/genetica/id (un vídeo, listo para verlo),
// #buzon (el buzón, para escribir al autor), #buzon/id (sobre ese recurso),
// #documento/id (un documento, en el lector), #documento/id/12 (en esa página),
// #blog (el tablón del blog), #blog/artículo (uno, para leerlo), #diario (el Diario de IA Educativa del día), #diario/noticia, #buscar=palabras (en las aplicaciones, la Biblioteca y el blog) o #apps=una,otra (las que alguien ha elegido para compartirlas).
// Por fuera, cada aula tiene su dirección en cada idioma, /es/mates/, la que dan los buscadores (ADR 26).
// El idioma lo elige la cabecera de la página (?lang= o el del navegador) y lo cambia el selector, sin recargar (ADR 9).
'use strict';
(() => {
  const GUION = document.currentScript.src;
  const $ = (s) => document.querySelector(s);
  // Sin movimiento: porque lo pide el sistema o porque se ha elegido en «Accesibilidad» (ADR 35)
  const menosMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
  // Las fiestas (ADR 36): nieve el 24 y el 25 de diciembre, y fuegos artificiales desde las 16:00 del 31 hasta las 14:00 de Año Nuevo,
  // con el reloj de quien la visita. Con ?fiesta=nieve o ?fiesta=ano se ven cualquier día.
  // Las pruebas automáticas no las ven si no lo piden así, para que comprueben la página de siempre
  {
    const h = new Date(), mes = h.getMonth(), dia = h.getDate(), hora = h.getHours(), prueba = new URLSearchParams(location.search).get('fiesta');
    const tipo = ['nieve', 'ano'].includes(prueba) ? prueba : navigator.webdriver ? '' : mes === 11 && (dia === 24 || dia === 25) ? 'nieve' : (mes === 11 && dia === 31 && hora >= 16) || (mes === 0 && dia === 1 && hora < 14) ? 'ano' : '';
    if (tipo) {
      window.FIESTA = { tipo, ano: h.getFullYear() + (mes === 11 ? 1 : 0) };
      const s = document.createElement('script'); s.src = document.currentScript.src.replace('web.js', 'fiestas.js');
      addEventListener('load', () => document.head.append(s), { once: true });
    }
  }
  const CALMA = { get matches() { return menosMovimiento.matches || Boolean(document.documentElement.dataset.calma); } };
  let LANG = document.documentElement.lang || 'es';
  // Los textos de las vistas, en recursos/textos.js; si falta uno en un idioma, el castellano
  const T = (k, ...a) => { const v = (window.TEXTOS[LANG] || {})[k] ?? window.TEXTOS.es[k]; return typeof v === 'function' ? v(...a) : v; };
  const temas = JSON.parse($('#temas').textContent);
  const fichas = [...document.querySelectorAll('#fichas .app')];
  // Cada aula tiene su dirección, /es/mates/ (y /es/mates/#funciones, uno de sus apartados); lo demás va en la portada, con # (ADR 26).
  // Por dentro todo se nombra con #: HASH() dice qué se ve (#mates/funciones), DIR() da la dirección de una vista e irA() lleva a
  // ella sin recargar. <base> es la portada, en el idioma en que se está. La aplicación instalada no sale de /index.html (ADR 22)
  const conRutas = !location.pathname.endsWith('/index.html');
  const aulaDe = () => { const m = location.pathname.match(/^\/(?:es|ca|gl|eu|en)\/([\w-]+)\/$/); return m && temas.some((t) => t.id === m[1]) ? m[1] : ''; };
  if (!$('base')) { const b = document.createElement('base'); b.href = location.pathname + (new URLSearchParams(location.search).has('lang') ? '?lang=' + LANG : ''); document.head.prepend(b); }
  const HASH = () => (aulaDe() ? '#' + aulaDe() + (location.hash.length > 1 ? '/' + location.hash.slice(1) : '') : location.hash);
  const DIR = (h) => { const x = h.replace(/^#/, ''), [id, ...resto] = x.split('/'); return conRutas && temas.some((t) => t.id === id) ? `/${LANG}/${id}/${resto.length ? '#' + resto.join('/') : ''}` : document.baseURI + (x ? '#' + x : ''); };
  const avisarCambio = () => dispatchEvent(new HashChangeEvent('hashchange'));
  const irA = (h) => { if (DIR(h) === DIR(HASH())) { if (h.length < 2) scrollTo(0, 0); return; } history.pushState(null, '', DIR(h)); avisarCambio(); };
  // Los enlaces de antes (#mates) pasan a la dirección del aula
  const ponerDireccion = () => { if (conRutas && !aulaDe() && temas.some((t) => t.id === location.hash.slice(1).split('/')[0])) history.replaceState(history.state, '', DIR(location.hash)); };
  const suya = Boolean(aulaDe());
  const articulos = JSON.parse($('#blog').textContent);
  const q = $('#q'), portada = $('#portada'), cesped = $('.cesped'), vista = $('#vista'), contenido = $('#contenido');
  const llano = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
  const el = (etiqueta, atributos = {}, ...hijos) => { const n = document.createElement(etiqueta); for (const k in atributos) n.setAttribute(k, atributos[k]); n.append(...hijos); return n; };
  const volver = () => { const a = el('a', { class: 'volver', href: '#' }); a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 19-7-7 7-7M19 12H5"/></svg>'; a.append(T('todas_aulas')); return a; };
  // Las fichas de recursos, en el móvil, una por fila (.filas, ADR 31)
  const rejilla = (lista, clase = 'filas') => el('div', { class: ('rejilla ' + clase).trim() }, ...lista);
  // Por orden alfabético, sin contar los signos del principio: «¿Con tilde o sin tilde?», en la C
  const sinSignos = (f) => f.dataset.nombre.replace(/^[^\p{L}\p{N}]+/u, '');
  const alfabetico = (a, b) => sinSignos(a).localeCompare(sinSignos(b), 'es');

  for (const a of articulos) Object.assign(a, { t: llano(a.titulo), e: llano(a.etiquetas.join(' ')), r: llano(a.resumen) });
  const quieto = () => CALMA.matches;

  // La franja del tema se queda fija arriba: se mide para que los saltos no dejen nada debajo de ella
  const medir = () => {
    const cabeza = $('.cabeza'), fila = $('.apartados');
    const fijo = cabeza && getComputedStyle(cabeza).display !== 'contents' ? cabeza : fila;
    document.documentElement.style.setProperty('--fijo', (fijo ? fijo.offsetHeight : 0) + 'px');
  };
  // El botón del apartado que se está viendo. Si se ha pulsado uno, ese, hasta que la persona vuelva a desplazarse
  let elegido = '';
  function marcar() {
    const titulos = [...contenido.querySelectorAll('.rotulo')];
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

  // Dentro de un aula se está dentro (ADR 17): su dibujo a lo ancho, con la pared y el suelo alargados hasta los bordes
  // (una franja detrás estira su primera columna), la puerta con la placa encima y un corcho. Al final, el plano de la escuela
  const escA = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const dibujoDe = (id, clase = '', caja = '0 0 400 250', ajuste = '') => `<svg class="${clase}" viewBox="${caja}"${ajuste ? ` preserveAspectRatio="${ajuste}"` : ''} aria-hidden="true"><use href="#d-${id}" width="${id === 'puerta' ? 150 : id === 'salon-ancho' ? 1000 : 400}" height="${id === 'salon-ancho' ? 100 : 250}"/></svg>`;
  // La puerta del aula, por donde se ha entrado: lleva a la fachada
  const PUERTA_AULA = '<svg class="puerta-aula" viewBox="0 0 98 168" aria-hidden="true"><rect width="98" height="168" fill="#e2c597" rx="4"/><rect x="4" y="4" width="90" height="164" fill="#8c5a34" rx="3"/>' +
    '<rect x="12" y="12" width="74" height="156" fill="#2b2230"/><g class="hoja"><rect x="12" y="12" width="74" height="156" fill="#b98549"/><rect x="22" y="22" width="54" height="40" fill="#bfe4f6" stroke="#8c5a34" stroke-width="3"/><path d="M49 22v40M22 42h54" stroke="#8c5a34" stroke-width="2"/>' +
    '<rect x="22" y="76" width="54" height="34" fill="none" stroke="#8c5a34" stroke-width="2.5" rx="2"/><rect x="22" y="118" width="54" height="34" fill="none" stroke="#8c5a34" stroke-width="2.5" rx="2"/><rect x="68" y="90" width="10" height="5" fill="#f2b632" rx="2"/></g></svg>';
  // La del vestíbulo es la de la calle, la verde de la fachada, vista desde dentro
  const PUERTA_CALLE = '<svg class="puerta-aula calle" viewBox="0 0 120 168" aria-hidden="true"><path d="M2 168V58Q2 0 60 0T118 58V168z" fill="#8c5a34"/><path d="M10 168V60Q10 8 60 8T110 60V168z" fill="#2b2230"/><g class="hoja"><path d="M10 168V60Q10 8 60 8V168z" fill="#2f7f4f"/><path d="M16 74V61Q16 15 56 14V74z" fill="var(--cielo-aula, #bfe4f6)"/><path d="M18 50H56M37 20V74" fill="none" stroke="#24633d" stroke-width="3"/><rect x="16" y="84" width="34" height="32" rx="2" fill="#24633d"/><rect x="16" y="124" width="34" height="32" rx="2" fill="#24633d"/><circle cx="55" cy="104" r="3.500" fill="#f2b632"/></g><g class="hoja"><path d="M110 168V60Q110 8 60 8V168z" fill="#2f7f4f"/><path d="M104 74V61Q104 15 64 14V74z" fill="var(--cielo-aula, #bfe4f6)"/><path d="M102 50H64M83 20V74" fill="none" stroke="#24633d" stroke-width="3"/><rect x="70" y="84" width="34" height="32" rx="2" fill="#24633d"/><rect x="70" y="124" width="34" height="32" rx="2" fill="#24633d"/><circle cx="65" cy="104" r="3.500" fill="#f2b632"/></g></svg>';
  // Y en medio, un corcho con de qué trata el aula y cuántos recursos tiene
  const letreroSalida = () => el('span', { class: 'letrero-salida', 'aria-hidden': 'true' }, T('sal_salida'));
  function escena(t, n) {
    const salir = el('a', { class: 'salir-arriba', href: '#', title: T('todas_aulas') }, el('span', { class: 'oculto' }, T('todas_aulas')));
    salir.insertAdjacentHTML('afterbegin', t.dibujo === 'vestibulo' ? PUERTA_CALLE : PUERTA_AULA);
    salir.append(letreroSalida());
    // al pulsarla, se abre y después se sale a la escuela, donde el gato sale de dentro de la torre de la campana
    salir.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      porLaPuerta = true;
      if (CALMA.matches) return;
      e.preventDefault(); salir.classList.add('abierta');
      setTimeout(() => irA(''), 450);
    });
    const e = el('div', { class: 'escena' }, el('p', { class: 'placa', 'aria-hidden': 'true' }, t.nombre), salir,
      ...(t.frase ? [el('div', { class: 'aula-corcho', 'aria-hidden': 'true' }, el('p', { class: 'aula-frase' }, t.frase), el('p', { class: 'aula-total' }, el('b', {}, String(n)), T('recursos', n).replace(String(n), '').trim()))] : []));
    if (t.dibujo) e.classList.add(t.dibujo);
    e.insertAdjacentHTML('afterbegin', dibujoDe(t.dibujo || t.id, 'fondo', '.5 0 1 250', 'none') + dibujoDe(t.dibujo || t.id, 'dibujo'));
    const ser = !t.dibujo && estaElSer(t.id) && serDelAula(t.id);
    if (ser) { const [x, y, w, h] = ser.caja, sobre = el('div', { class: 'sobre-dibujo' }, ser.enlace); ser.enlace.style.cssText = `left:${x / 4}%;top:${y / 2.5}%;width:${w / 4}%;height:${h / 2.5}%`; e.querySelector('.dibujo').after(sobre); }
    return e;
  }
  // El animal del aula (ADR 43): encima del que lleva el dibujo, que entonces no se ve, va el mismo en un enlace a su ficha
  const NOMBRES_SERES = JSON.parse($('#ser').dataset.nombres), nombreSer = (id) => (NOMBRES_SERES[LANG] || NOMBRES_SERES.es)[id];
  // No está siempre: se sortea al entrar, y vale hasta que se sale del aula (pintar lo olvida). Con el enlace de su ficha, está
  const PROBABILIDAD_SER = 1 / 3, sorteo = { aula: '', sale: false };
  const estaElSer = (id) => { if (sorteo.aula !== id) Object.assign(sorteo, { aula: id, sale: Math.random() < PROBABILIDAD_SER }); return sorteo.sale; };
  const aulaDelSer = (ser) => document.getElementById('ser-' + ser)?.closest('symbol').id.slice(2);
  function serDelAula(id) {
    const g = document.querySelector(`#d-${id} .ser-dibujado`); if (!g) return null;
    const ser = g.id.slice(4), caja = g.dataset.caja.split(' ').map(Number), enlace = el('a', { class: 'ser-aula', href: '#ser/' + ser, 'aria-label': nombreSer(ser), title: nombreSer(ser) });
    enlace.innerHTML = `<svg viewBox="${g.dataset.caja}" aria-hidden="true">${g.innerHTML}</svg>`;
    return { caja, enlace };
  }
  // El gato acompaña dentro (ADR 18): sale por la puerta del aula (en el móvil, entra por la izquierda), da unos pasos y se
  // sienta a su lado, y al sentarse sugiere un recurso del aula (lo nuevo o lo que no se ha abierto) en un bocadillo que se
  // queda hasta que se pulsa. Sentado no se mueve: solo al pulsarlo cambia de sitio, por el suelo libre entre la puerta y el
  // dibujo, y sugiere otro. En la Biblioteca no entra: ya está dibujado, durmiendo bajo la mesa
  // Los recursos que se abren y los que el gato ha sugerido, para que no repita ni sugiera los que ya se conocen: solo en este
  // navegador, sin enviarse a ningún sitio, y cada uno se olvida a los 13 meses, como lo demás que se guarda (ADR 13)
  const ABIERTOS = 'bilateria-abiertos', SUGERIDOS = 'bilateria-sugeridos', enEstaVisita = {};
  const guardados = (cual) => {
    let a = {}; try { a = JSON.parse(localStorage.getItem(cual)) || {}; } catch { /* sin nada guardado */ }
    const limite = new Date(Date.now() - 395 * 864e5).toISOString().slice(0, 10);
    for (const [id, dia] of Object.entries(a)) if (dia < limite) delete a[id];
    return a;
  };
  const abiertos = () => guardados(ABIERTOS), sugeridos = () => Object.assign(enEstaVisita, guardados(SUGERIDOS));
  const apuntarAbierto = (e) => {
    const a = e.target.closest?.('.app .abrir'), f = a?.closest('.app');
    if (!f || (a.getAttribute('href') || '#').startsWith('#') || document.body.classList.contains('eligiendo')) return;
    const todos = abiertos(); todos[f.dataset.id] = new Date().toISOString().slice(0, 10);
    try { localStorage.setItem(ABIERTOS, JSON.stringify(todos)); } catch { /* vale para esta visita */ }
  };
  document.addEventListener('click', apuntarAbierto); document.addEventListener('auxclick', apuntarAbierto);
  // El gato se sienta y se levanta poco a poco (ADR 15). El dibujo de perfil pasa por las posturas que cada pieza lleva en
  // data-p: 0, andando; 1, sentado de perfil; 2, sentado de frente; 3, de frente con la cabeza y la cola hacia el otro lado.
  // donde es el elemento que lleva el sentido (izq o der) y svg, el gato, que son el mismo en el tejado
  const NUMERO = /-?\d*\.?\d+/g, suave = (x) => x * x * (3 - 2 * x);
  const mezcla = (a, b, x) => { const n = b.match(NUMERO); let i = 0; return a.replace(NUMERO, (v) => (+v + (n[i++] - v) * x).toFixed(2)); };
  const ponPostura = (svg, en) => { const k = Math.min(Math.floor(en), 2); for (const n of svg.querySelectorAll('[data-p]')) { const f = n.dataset.p.split('|'); n.setAttribute('d', mezcla(f[k], f[k + 1], en - k)); } };
  const haciaDonde = (donde, izq) => { donde.classList.toggle('izq', izq); donde.classList.toggle('der', !izq); };
  // los pasos son [postura de salida, de llegada, ms]; si empieza otro movimiento, este se abandona
  const enMarcha = new WeakMap();
  const pararPostura = (svg) => { cancelAnimationFrame(enMarcha.get(svg)); svg.classList.remove('posa'); ponPostura(svg, 0); for (const n of svg.querySelectorAll('.pata')) n.style.transform = ''; };
  function cambiaPostura(svg, pasos, despues, cadaVez) {
    cancelAnimationFrame(enMarcha.get(svg));
    let i = 0, desde;
    const cuadro = (ahora) => {
      desde ??= ahora;
      const [a, b, ms] = pasos[i], x = Math.min((ahora - desde) / ms, 1);
      ponPostura(svg, a + (b - a) * suave(x)); cadaVez?.(i, suave(x));
      if (x === 1) { i++; desde = ahora; if (i === pasos.length) { despues(); return; } }
      enMarcha.set(svg, requestAnimationFrame(cuadro));
    };
    enMarcha.set(svg, requestAnimationFrame(cuadro));
  }
  // al llegar: baja la parte de atrás, con las patas como le han quedado, y después se vuelve hacia quien mira
  function seSienta(svg, despues) {
    const patas = [...svg.querySelectorAll('.pata')].map((n) => { const m = new DOMMatrix(getComputedStyle(n).transform); return [n, Math.atan2(m.b, m.a) * 180 / Math.PI]; });
    const endereza = (x) => { for (const [n, g] of patas) n.style.transform = `rotate(${(g * (1 - x)).toFixed(1)}deg)`; };
    endereza(0); svg.classList.add('posa');
    cambiaPostura(svg, [[0, 1, 460], [1, 1, 90], [1, 2, 280]], () => { pararPostura(svg); svg.classList.remove('anda'); svg.classList.add('mueve'); despues?.(); }, (i, x) => { if (!i) endereza(Math.min(1, x * 2)); });
  }
  // al echar a andar, lo mismo al revés y más deprisa; si va hacia el otro lado, antes vuelve la cabeza y pasa la cola
  function seLevanta(donde, svg, izq, despues) {
    const ibaIzq = !donde.classList.contains('der');
    svg.classList.remove('mueve'); svg.classList.add('anda', 'posa');
    haciaDonde(donde, ibaIzq); ponPostura(svg, 2);
    const arriba = () => { haciaDonde(donde, izq); cambiaPostura(svg, [[2, 1, 180], [1, 0, 280]], () => { pararPostura(svg); despues(); }); };
    if (ibaIzq === izq) arriba(); else cambiaPostura(svg, [[2, 3, 200]], arriba);
  }
  // anda hasta su sitio y afloja el paso al llegar
  function frena(svg, segundos) {
    setTimeout(() => { if (svg.classList.contains('anda') && !svg.classList.contains('posa')) for (const n of svg.querySelectorAll('.pata')) for (const a of n.getAnimations()) a.updatePlaybackRate(.6); }, Math.max(0, segundos * 1000 - 450));
  }
  // Se presenta la primera vez que habla en cada visita (no se guarda: al recargar, otra vez)
  let presentado = false;
  function gatoEnElAula(t) {
    const escena = contenido.querySelector('.escena'), modelo = $('.tejado .gato');
    if (!escena || !modelo) return;
    const duerme = t.id === 'leer';
    const quieto = CALMA.matches;
    const boton = el('button', { type: 'button', class: 'gato-aula', 'aria-label': T(t.id === 'todas' ? 'gato_t_escuela' : t.dibujo ? 'gato_solo' : 'gato_t') });
    const svg = modelo.cloneNode(true); svg.setAttribute('class', duerme ? 'dormido' : 'gato'); svg.removeAttribute('style'); pararPostura(svg); // puede copiarse a medio sentarse
    boton.append(svg);
    const bocadillo = el('p', { class: 'bocadillo', 'aria-live': 'polite' }); bocadillo.hidden = true;
    escena.append(boton, bocadillo);
    // el suelo libre, en px desde el borde izquierdo de la escena
    const tramo = () => {
      const e = escena.getBoundingClientRect(), puerta = escena.querySelector('.salir-arriba'), d = escena.querySelector('.dibujo').getBoundingClientRect();
      const p = puerta && getComputedStyle(puerta).display !== 'none' ? puerta.getBoundingClientRect() : null, medio = boton.offsetWidth / 2 + 8;
      return [p ? p.right - e.left + medio : 24 + medio, d.left - e.left + (t.dibujo ? d.width * .15 : 0) - medio]; // en el despacho, el suelo libre sigue hasta la planta
    };
    let aqui, anda = false;
    const ir = (x, despues, entrada) => {
      const izq = x < aqui, px = Math.abs(x - aqui); aqui = x;
      if (quieto || px < 2) { haciaDonde(boton, izq); boton.style.left = x + 'px'; despues?.(); return; }
      anda = true;
      const echaAAndar = () => {
        const s = entrada ? Math.min(Math.max(px / 70, 1.4), 2.2) : px / 90; // al entrar, despacio, para verlo salir
        haciaDonde(boton, izq); svg.classList.add('anda');
        boton.style.transitionDuration = s.toFixed(2) + 's';
        boton.style.left = x + 'px';
        frena(svg, s);
        boton.addEventListener('transitionend', () => seSienta(svg, () => { anda = false; despues?.(); }), { once: true });
      };
      if (entrada) echaAAndar(); else seLevanta(boton, svg, izq, echaAAndar);
    };
    const otroSitio = () => {
      const [a, b] = tramo(); if (b - a < 10) return aqui;
      for (let i = 0; i < 20; i++) { const x = a + Math.random() * (b - a); if (Math.abs(x - aqui) >= 60) return x; }
      return a + Math.random() * (b - a);
    };
    // encima del gato; en tableta y móvil, a su lado, a ras de suelo, para no tapar la placa del aula
    const decir = () => {
      bocadillo.hidden = false;
      // en la Biblioteca, a su izquierda, por donde tiene la cabeza, para no tapar a quien lee en la mesa
      if (duerme) {
        const x = aqui - boton.offsetWidth / 2; bocadillo.classList.add('al-lado', 'antes');
        bocadillo.style.maxWidth = Math.min(250, x - 18) + 'px';
        bocadillo.style.left = Math.max(8, x - 10 - bocadillo.offsetWidth) + 'px'; bocadillo.style.bottom = '4%';
        return;
      }
      const e = escena.clientWidth, lado = e <= 1000; // sin la puerta, la placa cuelga encima de él
      bocadillo.classList.toggle('al-lado', lado);
      const w = bocadillo.offsetWidth;
      if (lado) {
        bocadillo.style.left = Math.min(aqui + boton.offsetWidth / 2 + 12, e - w - 8) + 'px';
        bocadillo.style.bottom = `calc(4% + ${Math.max(0, (boton.offsetHeight - bocadillo.offsetHeight) / 2)}px)`;
        return;
      }
      bocadillo.style.left = Math.min(Math.max(aqui - 30, 8), e - w - 8) + 'px'; // hacia la derecha, sin tapar la puerta
      bocadillo.style.bottom = `calc(4% + ${boton.offsetHeight + 12}px)`;
      bocadillo.style.setProperty('--pico', (aqui - parseFloat(bocadillo.style.left)) + 'px');
    };
    // Qué sugiere, entre lo que no se ha abierto (o entre todo, si ya se ha abierto todo): lo que aún no ha sugerido nunca en este
    // navegador, primero lo llegado en el último mes, de lo más nuevo a lo más antiguo, y después lo demás, al azar. Cuando ya lo
    // ha sugerido todo, vuelve a lo que hace más tiempo que no dice: así no repite al volver a entrar
    const sugerir = () => {
      const todas = [...contenido.querySelectorAll('.apps .app')], ya = abiertos(), dichos = sugeridos();
      const sinAbrir = todas.filter((f) => !ya[f.dataset.id]), mes = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
      const esNueva = (f) => (f.dataset.alta || '') >= mes, grupo = sinAbrir.length ? sinAbrir : todas;
      if (!grupo.length) return;
      const sinDecir = grupo.filter((f) => !dichos[f.dataset.id]), nuevas = sinDecir.filter(esNueva).sort((a, b) => b.dataset.alta.localeCompare(a.dataset.alta));
      const f = nuevas[0] || sinDecir[Math.floor(Math.random() * sinDecir.length)] || grupo.reduce((a, b) => (dichos[b.dataset.id] < dichos[a.dataset.id] ? b : a));
      const clave = (!sinAbrir.length ? 'gato_todo' : esNueva(f) ? 'gato_nuevo' : 'gato_prueba') + (duerme ? '_leer' : t.id === 'todas' && (!sinAbrir.length || esNueva(f)) ? '_escuela' : '');
      dichos[f.dataset.id] = new Date().toISOString();
      try { localStorage.setItem(SUGERIDOS, JSON.stringify(dichos)); } catch { /* vale para esta visita */ }
      const ap = f.dataset.temas.split(' ').find((x) => x.split(':')[0] === t.id)?.split(':')[1];
      const destino = `#${t.id}/${ap ? ap + '/' : ''}${f.dataset.id}`;
      const enlace = el('a', { href: destino }, f.querySelector('.abrir strong')?.textContent || f.dataset.id);
      enlace.onclick = () => { bocadillo.hidden = true; }; // lleva a la dirección de la ficha, que la abre ampliada
      bocadillo.replaceChildren(el('small', {}, (presentado ? '' : T('gato_soy') + ' ') + T(clave)), enlace);
      presentado = true;
      decir();
    };
    // En la Biblioteca duerme bajo la mesa, en el sitio del dibujo: al poco de entrar abre un ojo, susurra una sugerencia y sigue
    // durmiendo; al pulsarlo, levanta la cabeza y da otra
    if (duerme) {
      boton.classList.add('dormilon'); svg.setAttribute('viewBox', '168 205 78 45'); svg.innerHTML = $('#gato-dormido').innerHTML;
      const coloca = () => { const e = escena.getBoundingClientRect(), d = escena.querySelector('.dibujo').getBoundingClientRect(); aqui = d.left - e.left + d.width * 207 / 400; boton.style.left = aqui + 'px'; boton.style.width = d.width * 78 / 400 + 'px'; };
      let tDuerme;
      const habla = (como, espera) => {
        anda = true; clearTimeout(tDuerme);
        setTimeout(() => {
          if (!boton.isConnected) return;
          boton.classList.remove('mira', 'despierto'); boton.classList.add(como);
          setTimeout(() => { anda = false; if (!boton.isConnected) return; sugerir(); tDuerme = setTimeout(() => boton.classList.remove('mira', 'despierto'), 4000); }, quieto ? 0 : 450);
        }, quieto ? 0 : espera);
      };
      requestAnimationFrame(() => { coloca(); escena.classList.add('con-gato'); boton.classList.add('dentro'); habla('mira', 2000); });
      boton.onclick = () => { if (anda) return; bocadillo.hidden = true; habla('despierto', 0); };
      new ResizeObserver(() => { coloca(); if (!bocadillo.hidden) decir(); }).observe(escena);
      return;
    }
    // En el vestíbulo no entra por la puerta: vive en una caja de cartón con su nombre. Se le ven las orejas, asoma la cabeza y
    // sugiere; al pulsarlo, se esconde y vuelve a asomarse con otra cosa (ADR 28)
    if (t.dibujo === 'vestibulo') {
      boton.classList.add('en-caja');
      svg.setAttribute('viewBox', '-60 -76 120 76');
      svg.innerHTML = '<use href="#caja-detras"/><clipPath id="boca"><path d="M-60-90H60V-2H-60z"/></clipPath><g clip-path="url(#boca)"><g class="asoma">' + modelo.querySelector('.sentado').outerHTML + '</g></g><use href="#caja-delante"/>';
      const coloca = () => { const [a] = tramo(), p = escena.querySelector('.salir-arriba'); aqui = p && getComputedStyle(p).display !== 'none' ? a + 8 : boton.offsetWidth / 2 + 6; boton.style.left = aqui + 'px'; };
      const asoma = (ms) => { anda = true; setTimeout(() => { if (!boton.isConnected) return; boton.classList.add('fuera'); setTimeout(() => { anda = false; if (boton.isConnected) sugerir(); }, quieto ? 0 : 380); }, quieto ? 0 : ms); };
      requestAnimationFrame(() => { coloca(); boton.classList.add('dentro'); asoma(1100); });
      boton.onclick = () => { if (anda) return; bocadillo.hidden = true; boton.classList.remove('fuera'); asoma(900); };
      new ResizeObserver(() => { coloca(); if (!bocadillo.hidden) decir(); }).observe(escena);
      return;
    }
    // entra: se abre la puerta, sale andando, se sienta a su lado y la puerta se cierra; en el móvil, sin puerta, entra por
    // la izquierda. Sentado, ya no se mueve si no se pulsa
    requestAnimationFrame(() => {
      const puerta = escena.querySelector('.salir-arriba');
      const hayPuerta = puerta && getComputedStyle(puerta).display !== 'none';
      if (hayPuerta && !quieto) puerta.classList.add('abierta');
      setTimeout(() => {
        // las medidas, ya con la página colocada
        const [a, b] = tramo();
        if (b - a < 10) { boton.remove(); puerta?.classList.remove('abierta'); return; }
        const destino = a + Math.random() * Math.min(40, b - a);
        if (quieto) { aqui = destino; boton.style.left = aqui + 'px'; boton.classList.add('dentro'); sugerir(); return; }
        const p = hayPuerta ? puerta.querySelector('svg').getBoundingClientRect() : null;
        aqui = p ? p.left + p.width / 2 - escena.getBoundingClientRect().left : -boton.offsetWidth;
        boton.style.left = aqui + 'px';
        boton.classList.add('dentro');
        void boton.offsetLeft; // que se coloque en la puerta antes de echar a andar
        requestAnimationFrame(() => ir(destino, () => { sugerir(); if (p) setTimeout(() => puerta.classList.remove('abierta'), 300); }, true));
      }, hayPuerta && !quieto ? 450 : 0);
    });
    boton.onclick = () => { if (anda) return; bocadillo.hidden = true; ir(otroSitio(), sugerir); };
    // si cambia el ancho y se queda fuera del suelo libre, vuelve a él
    new ResizeObserver(() => { if (anda || aqui === undefined) return; const [a, b] = tramo(); if (aqui < a || aqui > b) { aqui = Math.min(Math.max(aqui, a), Math.max(a, b)); boton.style.left = aqui + 'px'; } if (!bocadillo.hidden) decir(); }).observe(escena);
  }
  const enFachada = () => [...document.querySelectorAll('.plantas > :is(.aula, .hueco)')].map((a) => {
    const id = a.getAttribute('href').slice(1), t = temas.find((x) => x.id === id);
    // la puerta del edificio saca a la fachada, como la del aula
    if (id === 'salon') return { id, dibujo: 'salon-ancho', nombre: t.nombre, pared: t.pared, ancha: true };
    return t ? { id, dibujo: id, nombre: t.nombre, pared: t.pared, estrecha: a.classList.contains('estrecha') } : { id: '', dibujo: 'puerta', nombre: T('todas_aulas'), pared: '#f4ead2', estrecha: true };
  });
  // Al final del aula, el plano de la escuela, con la que se está viendo encendida: cada aula lleva a ella
  // En la búsqueda no se está en ninguna: se encienden las que tienen resultados (con = cuántos hay en cada una)
  function plano(t, con) {
    const titulo = T(con && Object.keys(con).length ? 'donde_hay' : con || t.id === 'todas' ? 'ir_aula' : 'otra_aula');
    const plantas = el('div', { class: 'plantas-plano' });
    for (const a of enFachada()) {
      if (t.id === 'todas' && !a.id) { a.id = 'todas'; a.nombre = T('todo_instituto'); } // en el vestíbulo, la puerta es donde se está
      const p = el('a', { href: '#' + a.id, title: con?.[a.id] ? `${a.nombre}: ${T('resultados', con[a.id])}` : a.nombre, style: `--pared:${a.pared}`, class: [a.estrecha && 'estrecha', a.ancha && 'ancha', con?.[a.id] && 'con'].filter(Boolean).join(' '), ...(a.id === t.id && { 'aria-current': 'page' }) });
      p.innerHTML = dibujoDe(a.dibujo, '', a.dibujo === 'puerta' ? '0 0 150 250' : a.ancha ? '0 0 1000 100' : '0 0 400 250', 'xMidYMid slice') + `<span class="oculto">${escA(a.nombre)}</span>` + (con?.[a.id] ? `<b>${con[a.id]}<span class="oculto">${escA(T('sr_resultados', con[a.id]))}</span></b>` : '');
      plantas.append(p);
    }
    // El blog, en el letrero del tejado, como en la fachada: abre el tablón y, desde la búsqueda, con lo buscado ya puesto
    const letrero = el('a', { href: '#blog', class: con?.blog ? 'letrero-plano con' : 'letrero-plano', ...(con?.blog && { title: `${T('lugar_blog')}: ${T('resultados', con.blog)}` }) }, el('strong', {}, 'Bilateria'), el('span', {}, T('lugar_blog')),
      ...(con?.blog ? [el('b', {}, String(con.blog), el('span', { class: 'oculto' }, T('sr_resultados', con.blog)))] : []));
    if (con?.blog) letrero.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button || !HTMLDialogElement.prototype.showModal) return;
      e.preventDefault(); e.stopPropagation(); qBlog.value = hecha.texto; buscarEnElBlog(); ir('blog');
    });
    return el('nav', { class: con && Object.keys(con).length ? 'plano buscado' : 'plano', 'aria-label': titulo }, el('h3', {}, titulo), letrero,
      el('div', { class: 'tejado-plano', 'aria-hidden': 'true' }), plantas, el('div', { class: 'cesped-plano', 'aria-hidden': 'true' }));
  }

  const aOtraAula = (clave = 'otra_aula') => opcion('puerta', T(clave), () => { menu.hidePopover(); contenido.querySelector('.plano')?.scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth' }); });
  function verTema(t) {
    if (t.id === 'salon') { verSalon(t, decodeURIComponent(HASH().slice(1))); return; }
    vista.classList.remove('ancha');
    vista.style.setProperty('--pared', t.pared); vista.style.setProperty('--letra', t.texto);
    const fichasDe = (t) => [true, false].flatMap((si) => fichas.filter((f) => f.dataset.temas.split(' ').some((x) => x.split(':')[0] === t.id) && (f.dataset.temas.split(/[ :]/)[0] === t.id) === si)); // primero, las que tienen este tema como principal
    const apps = el('div', { class: 'apps' }), forma = t.id === 'leer' ? '' : 'filas'; // en el móvil, la Biblioteca va en columnas (ADR 31)
    const franja = el('div', { class: 'franja' }, volver(), el('div', { class: 'linea' }, el('h2', { id: 'rotulo', tabindex: -1 }, t.nombre), botonAcciones(() => [compartirEsto(t.nombre, () => paginaAula(t.id)),
      [elegirOpcion(), aOtraAula()]])));
    const cabeza = el('div', { class: 'cabeza' }, franja);
    elegido = '';
    if (t.apartados) {
      const suyas = fichasDe(t);
      const es = (f, id) => f.dataset.temas.split(' ').includes(`${t.id}:${id}`);
      const grupos = t.apartados.map(([id, nombre]) => [id, nombre, suyas.filter((f) => es(f, id))]);
      grupos.push(['otras', T('otras'), suyas.filter((f) => !t.apartados.some(([id]) => es(f, id)))]); // las recién llegadas
      const llenos = grupos.filter((g) => g[2].length);
      cabeza.append(el('nav', { class: 'apartados', 'aria-label': T('apartados') }, ...llenos.map(([id, nombre]) => {
        const b = el('button', { type: 'button', 'data-apartado': id }, nombre);
        b.onclick = () => { elegido = id; marcar(); document.getElementById('apartado-' + id).scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth' }); };
        return b;
      })));
      apps.append(...llenos.flatMap(([id, nombre, lista]) => [el('div', { class: 'rotulo', id: 'apartado-' + id }, el('h3', {}, nombre), el('small', {}, String(lista.length), el('span', { class: 'oculto' }, T('sr_recursos'))), botonCompartir(nombre, () => paginaAula(t.id, '#' + id), true)), rejilla(lista, forma)]));
    } else { franja.append(el('p', {}, t.frase)); apps.append(rejilla(fichasDe(t), forma)); }
    etiquetas(t.id);
    apps.append(plano(t));
    contenido.replaceChildren(escena(t, fichasDe(t).length), cabeza, apps);
    gatoEnElAula(t);
    medir(); marcar();
    document.title = `${t.nombre}${t.id === 'casa' ? '' : ' · ' + T('titulo_pagina').split(' · ')[1]} · Escuela Bilateria`; // como en su página (paginas.mjs)
  }

  // «Todo» es el vestíbulo, adonde se entra por la puerta de la fachada (ADR 24): todos los recursos por orden alfabético,
  // en grupos de letras seguidas de al menos 13 recursos, con sus botones, como los apartados de un aula
  function porLetras() {
    const grupos = [];
    for (const f of [...fichas].sort(alfabetico)) {
      const letra = llano(sinSignos(f))[0].toUpperCase(), g = grupos.at(-1);
      if (g && (g.hasta === letra || g.lista.length < 13)) { g.hasta = letra; g.lista.push(f); } else grupos.push({ de: letra, hasta: letra, lista: [f] });
    }
    if (grupos.length > 1 && grupos.at(-1).lista.length < 13) { const g = grupos.pop(); grupos.at(-1).lista.push(...g.lista); }
    grupos[0].de = 'A'; grupos.at(-1).hasta = 'Z';
    return grupos.map((g) => [g.de === g.hasta ? g.de : `${g.de}-${g.hasta}`, g.lista]);
  }
  function verVestibulo() {
    const t = { id: 'todas', dibujo: 'vestibulo', nombre: T('vestibulo'), frase: T('vestibulo_frase'), pared: '#27704a', texto: '#ffffff' };
    vista.classList.remove('ancha');
    vista.style.setProperty('--pared', t.pared); vista.style.setProperty('--letra', t.texto);
    elegido = '';
    etiquetas('');
    const grupos = porLetras();
    const letras = el('nav', { class: 'apartados letras', 'aria-label': T('apartados') }, ...grupos.map(([nombre]) => {
      const b = el('button', { type: 'button', 'data-apartado': nombre }, nombre);
      b.onclick = () => { elegido = nombre; marcar(); document.getElementById('apartado-' + nombre).scrollIntoView({ behavior: quieto() ? 'auto' : 'smooth' }); };
      return b;
    }));
    contenido.replaceChildren(escena(t, fichas.length), el('div', { class: 'cabeza' }, el('div', { class: 'franja' }, volver(), el('div', { class: 'linea' }, el('h2', { id: 'rotulo', tabindex: -1 }, T('todo_instituto')),
      botonAcciones(() => [compartirEsto(T('todo_instituto'), () => enlace('todas')), [elegirOpcion(), aOtraAula('ir_aula')]])), el('p', {}, T('por_orden', fichas.length))), letras),
      el('div', { class: 'apps' }, ...grupos.flatMap(([nombre, lista]) => [el('div', { class: 'rotulo', id: 'apartado-' + nombre }, el('h3', {}, nombre), el('small', {}, String(lista.length), el('span', { class: 'oculto' }, T('sr_recursos')))), rejilla(lista)]), plano(t)));
    gatoEnElAula(t);
    medir(); marcar();
    document.title = `${T('todo_instituto')}. Escuela Bilateria`;
  }

  // El salón de actos (ADR 37): la pantalla del escenario, con los vídeos de la cartelera de un lado y, al otro, el programa de mano con
  // los capítulos. Al elegir uno se corre el telón y empieza; mientras se ve, se apagan las luces. Los pone el
  // reproductor de YouTube, que no se carga hasta que se elige uno: antes, en la pantalla está solo su portada, que es nuestra
  const VOCES = { es: 'Castellano', ca: 'Català' };
  const reloj = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  const breve = (titulo) => titulo.split(titulo.includes(':') ? ':' : ',')[0]; // «Vacunas, sueros y fallos de la inmunidad: alergia…» lleva comas en el nombre
  const cartelera = () => fichas.filter((f) => f.dataset.video).map((f) => ({ id: f.dataset.id, alta: f.dataset.alta, lugar: +f.dataset.lugar || 0, tema: f.dataset.temas.split(/[ :]/)[1], href: '#salon/' + f.dataset.temas.split(/[ :]/)[1] + '/' + f.dataset.id, f, ...JSON.parse(f.dataset.video) }));
  let proyectar = () => {}, callarSalon = () => {}, oirSalon = null;
  function verSalon(t, direccion) {
    vista.classList.remove('ancha');
    vista.style.setProperty('--pared', t.pared); vista.style.setProperty('--letra', t.texto);
    const todos = cartelera();
    let voz = LANG === 'ca' ? 'ca' : 'es', puesto = null;
    const de = (v) => v[voz] || v.es;
    const pantalla = el('div', { class: 'pantalla' });
    // La voz, en dos ondas de la cortina, encima de la pantalla: cambia también los títulos y las portadas de la cartelera
    const letrero = el('div', { class: 'letrero-voz' });
    const telones = el('div', { class: 'telones', 'aria-hidden': 'true' }, el('i'), el('i'));
    // Las páginas de cómo se hacen los vídeos y sus fuentes (ADR 39), en el idioma de la web. Aparte, para no cortar el vídeo
    const comoSeHace = (id) => `/videos/${id ? id + '/' : ''}${LANG === 'es' ? '' : LANG + '/'}`;
    const aPagina = (clase, id, texto) => el('a', { class: clase, href: comoSeHace(id), target: '_blank', rel: 'noopener' }, el('span', {}, texto));
    const general = el('div', { class: 'sal-como' });
    const lista = el('div', { class: 'temas-video' }), programa = el('section', { class: 'sal-programa', 'aria-label': T('sal_programa') });
    const puerta = el('a', { class: 'salir-arriba', href: '#', title: T('todas_aulas') }, el('span', { class: 'oculto' }, T('todas_aulas')));
    puerta.insertAdjacentHTML('afterbegin', PUERTA_AULA);
    puerta.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      porLaPuerta = true; if (CALMA.matches) return;
      e.preventDefault(); callarSalon(); puerta.classList.add('abierta'); setTimeout(() => irA(''), 450);
    });
    puerta.append(letreroSalida());
    const rincon = el('div', { class: 'sal-rincon' }, puerta);
    // La salamanquesa (ADR 43), debajo de un aplique, en la pared que queda entre la cartelera y el escenario. Si no está, queda el aplique
    const enlace = estaElSer(t.id) ? serDelAula(t.id).enlace : el('span', { 'aria-hidden': 'true' }); enlace.classList.add('bajo-aplique');
    if (!enlace.firstChild) enlace.innerHTML = '<svg aria-hidden="true"></svg>';
    enlace.firstChild.setAttribute('viewBox', '12 58 36 80');
    enlace.firstChild.insertAdjacentHTML('afterbegin', '<path d="M13 84 21 60H37L45 84Q29 91 13 84z" fill="#ffe9a0" opacity=".32"/><path d="M20 70H38L35 82H23z" fill="#e0ad45"/><ellipse cx="29" cy="70" rx="9" ry="3" fill="#fff3c4"/>');
    rincon.append(enlace);
    const sala = el('div', { class: 'sala-actos con-telon' },
      el('div', { class: 'sal-cartelera' }, el('h3', {}, T('sal_cartelera')), lista, general),
      el('div', { class: 'escenario' }, letrero, pantalla, el('div', { class: 'bambalina', 'aria-hidden': 'true' }), el('div', { class: 'tarima', 'aria-hidden': 'true' })),
      programa, rincon);
    sala.insertAdjacentHTML('beforeend', '<svg class="publico" viewBox="0 0 1600 110" aria-hidden="true">' + [-1600, 0, 1600].map((x) => `<use href="#d-publico" x="${x}" width="1600" height="110"/>`).join('') + '</svg>');
    // La cartelera, por temas (los apartados de datos/temas.json; el que no tiene vídeos no sale). Se abre uno y se ven los suyos, de lo
    // último a lo primero, salvo los que llevan «lugar» en el catálogo (el orden en que conviene verlos). Al empezar está abierto el del vídeo que hay en la pantalla
    todos.sort((a, b) => b.alta.localeCompare(a.alta));
    const grupos = t.apartados.map(([id, nombre]) => [id, nombre, todos.filter((v) => v.tema === id).sort((a, b) => a.lugar - b.lugar)]).filter((g) => g[2].length);
    // Los que se están haciendo (datos/proximos.json), al final y sin enlace. construir.mjs quita de aquí el que ya tiene su ficha
    const pronto = JSON.parse($('#aula-salon').dataset.proximos || '[]');
    const cartelProximo = (v) => el('li', {}, el('div', { class: 'cartel-proximo' },
      v.imagen ? el('img', { src: `recursos/videos/${v.id}-${voz}.webp`, width: 72, height: 72, alt: '' }) : el('span', { class: 'sin-cartel', 'aria-hidden': 'true' }, '…'), el('strong', { lang: voz }, v[voz] || v.es)));
    const grupo = (id, nombre, clase, lis) => el('details', { id: 'cartelde-' + id, name: 'tema-video', class: clase },
      el('summary', {}, el('span', {}, nombre), el('small', {}, String(lis.length), el('span', { class: 'oculto' }, T('sr_recursos')))), el('ul', {}, ...lis));
    const abrirTema = (id) => { for (const d of lista.children) d.open = d.id === 'cartelde-' + id; };
    const cartel = (v) => {
      const a = el('a', { href: v.href, class: 'cartel-video', ...(v === puesto && { 'aria-current': 'true' }) },
        el('img', { src: `recursos/videos/${v.id}-${v[voz] ? voz : 'es'}.webp`, width: 72, height: 72, alt: '' }), el('strong', { lang: v[voz] ? voz : 'es' }, breve(de(v).titulo)), el('small', {}, reloj(de(v).segundos)));
      // el que ya está en la pantalla no cambia la dirección: sigue o vuelve a empezar
      a.addEventListener('click', (e) => { if (v === puesto && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.button && HASH() === v.href) { e.preventDefault(); seguir(); aLaPantalla(); } });
      return el('li', {}, a);
    };
    const pintarCartelera = () => {
      const abierto = [...lista.children].find((d) => d.open)?.id.slice(9);
      lista.replaceChildren(...grupos.map(([id, nombre, suyos]) => grupo(id, nombre, 'tema', suyos.map(cartel))), ...(pronto.length ? [grupo('proximamente', T('sal_proximo'), 'proximos', pronto.map(cartelProximo))] : []));
      general.replaceChildren(aPagina('', '', T('sal_como')));
      abrirTema(abierto || puesto.tema);
    };
    const aLaPantalla = () => { const e = sala.querySelector('.escenario'), r = e.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight + 40) e.scrollIntoView({ block: 'start', behavior: quieto() ? 'auto' : 'smooth' }); };
    const irAlCapitulo = (s) => { if (oye) { mandar('seekTo', s, true); mandar('playVideo'); } else arrancar(s); aLaPantalla(); };
    let capitulos = [];
    const marcarCapitulo = () => { const n = de(puesto).capitulos.filter(([s]) => s <= tiempo + .3).length - 1; capitulos.forEach((b, i) => { if ((i === n && tiempo > 0) !== b.hasAttribute('aria-current')) { if (b.hasAttribute('aria-current')) b.removeAttribute('aria-current'); else b.setAttribute('aria-current', 'true'); } }); };
    const pintarPrograma = () => {
      const d = de(puesto), f = puesto.f;
      capitulos = d.capitulos.map(([s, nombre]) => { const b = el('button', { type: 'button' }, el('small', {}, reloj(s)), el('span', { lang: voz }, nombre)); b.onclick = () => irAlCapitulo(s); return b; });
      const voces = Object.keys(VOCES).filter((l) => puesto[l]).map((l) => { const b = el('button', { type: 'button', lang: l, 'aria-pressed': String(l === voz) }, VOCES[l]); b.onclick = () => cambiarVoz(l); return b; });
      const plegado = programa.querySelector('details'), det = el('details', {}, el('summary', {}, T('sal_capitulos')), el('ol', {}, ...capitulos.map((b) => el('li', {}, b))));
      det.open = plegado ? plegado.open : innerWidth > 1000;
      const yt = el('a', { href: 'https://www.youtube.com/watch?v=' + d.yt, target: '_blank', rel: 'noopener' }); yt.innerHTML = icono('abrir'); yt.append(el('span', {}, T('sal_youtube')));
      const hecho = aPagina('', puesto.id, T('sal_hecho')); hecho.insertAdjacentHTML('afterbegin', icono('abrir'));
      programa.replaceChildren(el('h3', { id: 'sal-titulo', lang: voz }, d.titulo), el('p', {}, f.querySelector(':scope > span').textContent.replace(/^[^:]+: (.)/, (_, x) => x.toUpperCase())),
        det, el('p', { class: 'sal-pie' }, hecho, yt, el('small', {}, T('sal_ia') + ' ' + T('sal_priv'))));
      letrero.replaceChildren(...(voces.length > 1 ? [el('div', { class: 'voces', role: 'group', 'aria-label': T('sal_voz') }, ...voces)] : []));
      marcarCapitulo();
    };
    // El reproductor de YouTube. Se habla con él por mensajes, los mismos que usa su programa, sin cargar ese programa en la página: así se
    // sabe por dónde va, para marcar el capítulo y apagar las luces. Si algún día no contestara, el vídeo se vería igual
    const YT = 'https://www.youtube-nocookie.com';
    let marco = null, oye = false, tiempo = 0, contado = false, parado = false;
    const mandar = (func, ...args) => marco?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args }), YT);
    const luces = (apagadas) => sala.classList.toggle('a-oscuras', apagadas);
    const arrancar = (desde = 0) => {
      const d = de(puesto); tiempo = desde; contado = false; parado = false;
      // Si ya hay un reproductor en marcha, se le cambia el vídeo: Safari pide pulsar en cada uno nuevo, y así basta con la primera vez
      if (marco && oye) { marco.title = d.titulo; marco.dataset.video = d.yt; mandar('loadVideoById', d.yt, desde); return; }
      oye = false;
      // siempre un marco nuevo: cambiarle la dirección al que hay añadiría un paso al botón de atrás
      marco = el('iframe', { 'data-video': d.yt, title: d.titulo, allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture', allowfullscreen: '', referrerpolicy: 'strict-origin-when-cross-origin',
        src: `${YT}/embed/${d.yt}?${new URLSearchParams({ autoplay: 1, playsinline: 1, rel: 0, enablejsapi: 1, origin: location.origin, hl: LANG, start: Math.floor(desde) })}` });
      const este = marco; let veces = 0;
      marco.addEventListener('load', () => { const saluda = () => { if (marco !== este || oye || veces++ > 40) return; este.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), YT); setTimeout(saluda, 250); }; saluda(); });
      pantalla.replaceChildren(marco, telones); marco.focus({ preventScroll: true });
    };
    const seguir = () => { if (oye) mandar('playVideo'); else if (!marco) arrancar(tiempo); };
    const recibir = (e) => {
      if (e.origin !== YT || !marco || e.source !== marco.contentWindow) return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      oye = true;
      const info = m.info && typeof m.info === 'object' ? m.info : {}, estado = m.event === 'onStateChange' ? m.info : info.playerState;
      if (typeof info.currentTime === 'number') { tiempo = info.currentTime; marcarCapitulo(); }
      if (estado >= 0 && estado <= 2) parado = estado !== 1;
      if (estado === 1) {
        luces(true); gato.callar();
        if (!contado) {
          contado = true; window.contarRecurso(puesto.id, breve(puesto.es.titulo));
          const a = abiertos(); a[puesto.id] = new Date().toISOString().slice(0, 10);
          try { localStorage.setItem(ABIERTOS, JSON.stringify(a)); } catch { /* vale para esta visita */ }
        }
      } else if (estado === 2) luces(false);
      else if (estado === 0 && sala.classList.contains('a-oscuras')) { luces(false); gato.sugerir(); }
    };
    // Sin el reproductor, la portada, que es el botón para empezar
    const cargar = () => {
      const l = puesto[voz] ? voz : 'es', b = el('button', { type: 'button', class: 'portada-video', 'aria-label': `${T('sal_ver')}: ${de(puesto).titulo}` }, el('img', { src: `recursos/videos/${puesto.id}-${l}.webp`, width: 720, height: 720, alt: '' }));
      b.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.500 6v12l9.500-6z"/></svg>');
      b.onclick = () => { arrancar(tiempo); aLaPantalla(); };
      marco = null; oye = false; luces(false); pantalla.replaceChildren(b, telones);
    };
    // Fuera de la sala no puede seguir sonando: se quita el reproductor y se queda la portada
    callarSalon = () => { if (marco) cargar(); };
    // Al cambiar de voz sigue por el mismo capítulo, porque cada versión tiene sus tiempos
    const cambiarVoz = (l) => {
      if (l === voz) return;
      const seguia = marco && !parado, n = de(puesto).capitulos.filter(([s]) => s <= tiempo + .3).length - 1;
      voz = l; if (tiempo > 0) tiempo = de(puesto).capitulos[n]?.[0] || 0;
      if (seguia) arrancar(tiempo); else cargar();
      pintarCartelera(); pintarPrograma(); letrero.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true });
    };
    let correr = 0;
    // La dirección dice qué se ve: la sala, uno de sus temas o un vídeo. Sin vídeo, en la pantalla sigue el que haya
    proyectar = (h, empieza) => {
      const [, uno, dos] = h.split('/'), pedido = todos.find((x) => x.id === (dos || uno)), tema = !pedido && grupos.find(([id]) => id === uno);
      const v = pedido || (!empieza && tema ? tema[2][0] : puesto || todos[0]);
      if (v !== puesto) {
        puesto = v; if (pedido && empieza) arrancar(); else { tiempo = 0; cargar(); } pintarPrograma();
        for (const a of lista.querySelectorAll('a')) { if (a.getAttribute('href') === v.href) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }
        // el telón se cierra de golpe y se abre despacio
        sala.classList.add('con-telon'); clearTimeout(correr); correr = setTimeout(() => sala.classList.remove('con-telon'), quieto() ? 0 : 420);
      }
      if (!lista.childElementCount) pintarCartelera();
      if (pedido || tema) abrirTema(pedido ? v.tema : uno);
      if (tema) { const d = document.getElementById('cartelde-' + uno), r = d?.getBoundingClientRect(); if (r && (r.top < 0 || r.top > innerHeight * .65)) d.scrollIntoView({ block: 'center', behavior: 'instant' }); }
      document.title = `${pedido ? breve(de(v).titulo) + ' · ' : ''}${t.nombre} · ${T('titulo_pagina').split(' · ')[1]} · Escuela Bilateria`;
      if (pedido && !empieza && innerWidth <= 1000) aLaPantalla(); // el enlace de un vídeo enseña el vídeo: en el móvil, la cartelera va delante
      if (!pedido || !empieza) return;
      seguir(); // si el navegador no lo deja empezar solo (Safari), queda el botón de YouTube
      aLaPantalla();
    };
    removeEventListener('message', oirSalon); oirSalon = recibir; addEventListener('message', recibir);
    const gato = gatoDelSalon(rincon, todos, () => puesto, (v) => breve(de(v).titulo));
    const franja = el('div', { class: 'franja' }, volver(), el('div', { class: 'linea' }, el('h2', { id: 'rotulo', tabindex: -1 }, t.nombre), botonAcciones(() => {
      const [, uno, dos] = HASH().split('/'), tema = grupos.find(([id]) => id === uno);
      return [HASH().endsWith('/' + puesto.id) ? compartirEsto(breve(de(puesto).titulo), () => paginaAula('salon', puesto.href.slice(6).replace('/', '#')), () => [['recurso', 'https://youtu.be/' + de(puesto).yt]])
        : tema && !dos ? compartirEsto(tema[1], () => paginaAula('salon', '#' + uno)) : compartirEsto(t.nombre, () => paginaAula('salon')), [aOtraAula()]];
    })), el('p', {}, t.frase));
    contenido.replaceChildren(el('div', { class: 'cabeza de-salon' }, franja), sala, el('div', { class: 'apps' }, plano(t)));
    medir();
    proyectar(direccion, direccion.split('/').length > 2 && Boolean(navigator.userActivation?.isActive));
  }
  // En el salón, el gato se queda sentado junto a la puerta: al entrar, al acabar un vídeo y al pulsarlo sugiere uno que no se haya visto
  function gatoDelSalon(rincon, todos, puesto, nombre) {
    const modelo = $('.tejado .gato'), nada = { sugerir() {}, callar() {} };
    if (!modelo) return nada;
    const boton = el('button', { type: 'button', class: 'gato-aula en-salon', 'aria-label': T('gato_t') }), svg = modelo.cloneNode(true);
    svg.setAttribute('class', 'gato mueve'); svg.removeAttribute('style'); pararPostura(svg); boton.append(svg);
    const bocadillo = el('p', { class: 'bocadillo', 'aria-live': 'polite' }); bocadillo.hidden = true; rincon.append(boton, bocadillo);
    let dicho = '';
    const sugerir = () => {
      const ya = abiertos(), otros = todos.filter((v) => v !== puesto() && v.id !== dicho), nuevos = otros.filter((v) => !ya[v.id]), de = nuevos.length ? nuevos : otros;
      const v = de[Math.floor(Math.random() * de.length)]; if (!v) return;
      dicho = v.id;
      bocadillo.replaceChildren(el('small', {}, (presentado ? '' : T('gato_soy') + ' ') + T('gato_video')), el('a', { href: v.href }, nombre(v))); presentado = true; bocadillo.hidden = false;
    };
    boton.onclick = sugerir;
    setTimeout(() => { if (boton.isConnected && !document.querySelector('.sala-actos.a-oscuras')) sugerir(); }, quieto() ? 0 : 1600);
    return { sugerir, callar: () => { bocadillo.hidden = true; } };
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
  // Una fila de aplicaciones al azar, dos si caben pocas en cada una o seis si van de una en una, y un botón para cambiarlas
  function verAzar() {
    const lista = [...fichas];
    for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [lista[i], lista[j]] = [lista[j], lista[i]]; }
    verLista(T('al_azar'), lista.splice(0, 12));
    const caja = contenido.querySelector('.rejilla'), porFila = getComputedStyle(caja).gridTemplateColumns.split(' ').length;
    const vistas = [...caja.children].slice(0, porFila === 1 ? 6 : porFila < 4 ? porFila * 2 : porFila);
    caja.replaceChildren(...vistas);
    const otras = el('button', { type: 'button', class: 'otras' }, T('otros'));
    otras.onclick = () => { verAzar(); contenido.querySelector('.otras').focus(); };
    contenido.querySelector('.linea .acciones').replaceWith(otras, botonAcciones(() => [compartirEsto(T('estos_recursos'), () => enlace('apps=' + vistas.map((f) => f.dataset.id).join(','))), [elegirOpcion()]]));
  }
  const creditos = $('#texto-creditos'), autor = $('#texto-autor');
  creditos.remove(); autor.remove();
  // «Sobre el autor»: el despacho, una sala más (ADR 17), con quién hace la escuela en una hoja y sus perfiles en un corcho.
  // El gato entra, pero no sugiere nada. Lo de fuera se abre aparte
  function verAutor() {
    const t = { id: 'autor', dibujo: 'despacho', nombre: T('autor_t'), pared: '#d9e8c9', texto: '#1d2b4a' };
    vista.classList.remove('ancha');
    vista.style.setProperty('--pared', t.pared); vista.style.setProperty('--letra', t.texto);
    for (const a of autor.querySelectorAll('a')) if (!a.getAttribute('href').startsWith('#')) { a.target = '_blank'; a.rel = 'noopener'; }
    // el corcho, en la pared si cabe; si no, junto a la hoja o debajo (los estilos enseñan uno de los dos)
    const sala = escena(t); sala.append(autor.querySelector('.perfiles').cloneNode(true));
    contenido.replaceChildren(sala, el('div', { class: 'cabeza' }, el('div', { class: 'franja' }, volver(), el('div', { class: 'linea' }, el('h2', { id: 'rotulo', tabindex: -1 }, t.nombre),
      botonAcciones(() => [compartirEsto(t.nombre, () => enlace('autor')), [aOtraAula()]])))), el('div', { class: 'apps' }, autor, plano(t)));
    gatoEnElAula(t);
    document.title = `${t.nombre}. Escuela Bilateria`;
  }
  function verCreditos() {
    vista.classList.add('ancha');
    for (const a of creditos.querySelectorAll('a')) { a.target = '_blank'; a.rel = 'noopener'; }
    contenido.replaceChildren(el('div', { class: 'apps' }, volver(), el('div', { class: 'linea' }, el('h2', { id: 'rotulo', tabindex: -1 }, T('creditos_t')), botonAcciones(() => [compartirEsto(T('creditos_corto'), () => enlace('creditos'))])), creditos));
    document.title = `${T('creditos_corto')}. Escuela Bilateria`;
  }
  function verLista(rotulo, lista, nota, clase) {
    vista.classList.add('ancha');
    etiquetas('');
    contenido.replaceChildren(el('div', { class: 'apps' }, volver(), el('div', { class: 'linea' }, el('h2', { id: 'rotulo', tabindex: -1 }, rotulo), ...(lista.length ? [botonAcciones(() => [compartirEsto(rotulo, () => enlace(HASH().slice(1))), [elegirOpcion()]])] : [])), el('p', { class: 'nota' }, ...(nota || [])), rejilla(lista, clase)));
    document.title = `${rotulo}. Escuela Bilateria`;
  }

  // Los últimos recursos: arriba, el número de hoy del Diario y el último artículo del blog; debajo, las últimas
  // aplicaciones y recursos del catálogo
  function verNuevos() {
    const rotulo = T('ultimos_recursos');
    verLista(rotulo, fichas.filter((f) => f.dataset.alta).sort((a, b) => b.dataset.alta.localeCompare(a.dataset.alta)).slice(0, 15));
    const arriba = [];
    const periodico = $('#quiosco .periodico');
    if (periodico) {
      const img = periodico.querySelector('img'), fecha = periodico.querySelector('time');
      arriba.push(el('article', { class: 'app articulo' },
        img ? el('img', { class: 'miniatura', src: img.getAttribute('src'), width: 150, height: 150, loading: 'lazy', decoding: 'async', alt: '' }) : el('span', { class: 'miniatura sin', 'aria-hidden': 'true' }, 'D'),
        el('a', { class: 'abrir', href: '#diario' }, el('strong', {}, 'Diario de IA Educativa')),
        el('time', { datetime: fecha.getAttribute('datetime') }, fecha.textContent), el('span', {}, periodico.querySelector('strong').textContent)));
    }
    const [ultimo] = [...articulos].sort((a, b) => b.fecha.localeCompare(a.fecha));
    if (ultimo) arriba.push(tarjeta(ultimo));
    if (arriba.length) contenido.querySelector('.apps > .rejilla').before(rejilla(arriba, 'articulos destacados'));
  }

  // Lo buscado: las frases entre comillas (rectas, “curvas” o «angulares») tienen que estar tal cual, palabra por palabra
  // y enteras; las palabras sueltas, como hasta ahora. Las frases se comparan sin tildes, en minúsculas y con todo lo que no
  // es letra o número cambiado por un espacio (normal), igual que el texto de los artículos (recursos/blog/textos.json)
  const normal = (s) => llano(s).replace(/[^a-z0-9]+/g, ' ').trim();
  const normales = new Map(), normalDe = (s) => { let v = normales.get(s); if (v === undefined) { v = ' ' + normal(s) + ' '; normales.set(s, v); } return v; };
  const consulta = (texto) => {
    const frases = [], palabras = [];
    for (const [, a, b, c, suelta] of texto.matchAll(/"([^"]*)"|“([^”]*)”|«([^»]*)»|(\S+)/g)) {
      if (suelta === undefined) { const f = normal(a ?? b ?? c); if (f) frases.push(' ' + f + ' '); }
      else palabras.push(...llano(suelta).replace(/["“”«»]/g, ' ').split(/\s+/).filter(Boolean));
    }
    return { frases, palabras };
  };
  const tiene = (s, f) => normalDe(s).includes(f);
  // Todas las palabras y las frases tienen que estar; primero las que las llevan en el nombre
  const con = (s, p) => new RegExp('(^|[^a-z0-9])' + p.replace(/[^a-z0-9]/g, '.')).test(s);
  function buscar(texto) {
    const { frases, palabras } = consulta(texto), d = (f) => f.dataset;
    const puntos = (f) => palabras.reduce((s, p) => s + (d(f).nombre.startsWith(p) ? 5 : con(d(f).nombre, p) ? 4 : con(d(f).cerca, p) ? 3 : con(d(f).buscar, p) ? 1 : 0), 0) +
      frases.reduce((s, x) => s + (tiene(d(f).nombre, x) ? 5 : tiene(d(f).cerca, x) ? 3 : 1), 0);
    const posibles = fichas.filter((f) => frases.every((x) => tiene(d(f).buscar, x)));
    const todas = posibles.filter((f) => palabras.every((p) => (p.length > 2 ? d(f).buscar.includes(p) : con(d(f).buscar, p)))).map((f) => [puntos(f), f]).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
    if (!palabras.length) return { halladas: todas, parecidas: [] };
    // Después, las que lo dicen de otra forma, y si no hay ninguna, las más parecidas (recursos/busqueda.js, ADR 30)
    const { justas, parecidas } = BUSQUEDA.ordenar(posibles.map((f) => ({ f, nombre: d(f).nombre, cerca: d(f).cerca, buscar: d(f).buscar })), palabras, LANG);
    const halladas = [...new Set([...todas, ...justas.map((x) => x.f)])];
    return { halladas, parecidas: halladas.length ? [] : parecidas.map((x) => x.f) };
  }
  // En el blog, las palabras tienen que empezar como lo buscado (si no, «ia» saldría en casi todos los resúmenes):
  // primero las que lo llevan en el título, después en las categorías y etiquetas, luego en el resumen y al final solo en
  // el texto; a igualdad, los más recientes. El texto de los artículos (recursos/blog/textos.json) se pide la primera vez
  // que se busca; mientras llegan, se busca sin ellas, y al llegar se repiten las búsquedas que estén a la vista
  let cuerpos = null, pedidos = false;
  function pedirCuerpos() {
    if (pedidos) return;
    pedidos = true;
    fetch('recursos/blog/textos.json', { cache: 'no-cache' }).then((r) => (r.ok ? r.json() : null)).then((d) => {
      if (!d) return;
      cuerpos = d;
      if (HASH().startsWith('#buscar=')) pintar();
      if (qBlog.value.trim()) buscarEnElBlog();
    }).catch(() => {});
  }
  // Los documentos que se leen aquí (ADR 32 y 33): las fichas con PDF o EPUB. Cada uno, en el idioma de la página o en el que tenga
  const deAqui = (u) => u.replace('https://jjdeharo.github.io/recursos/', '/recursos/'); // la copia de esta misma página
  const documentos = new Map(fichas.filter((f) => f.dataset.doc).map((f) => [f.dataset.id, { f, ...JSON.parse(f.dataset.doc), archivos: JSON.parse(f.dataset.archivo), epub: JSON.parse(f.dataset.epub || '{}') }]));
  const lenguaDe = (d) => (d.bytes[LANG] ? LANG : d.bytes.es ? 'es' : Object.keys(d.bytes)[0]);
  // El buscador mira dentro de los PDF; de un EPUB no hay páginas, y el que hay es una novela (ADR 33)
  const conPaginas = [...documentos].filter(([, d]) => d.paginas[lenguaDe(d)]);
  const datosDe = (id, l) => `/recursos/documentos/datos/${id}-${l}.json?v=${documentos.get(id).bytes[l]}`;
  // Lo que dicen por dentro se pide, como el blog, la primera vez que se busca; las palabras de relleno no cuentan
  const dentro = new Map();
  let idiomaPedido = '';
  function pedirDocumentos() {
    if (idiomaPedido === LANG) return;
    idiomaPedido = LANG;
    Promise.all(conPaginas.map(async ([id, d]) => {
      const clave = `${id}-${lenguaDe(d)}`; if (dentro.has(clave)) return;
      const r = await fetch(datosDe(id, lenguaDe(d))), x = r.ok && await r.json();
      if (x) dentro.set(clave, x.textos.map((t) => ({ t, llano: BUSQUEDA.plano(t).t, sumario: t.split('…').length > 8 })));
    })).catch(() => {}).then(() => { if (HASH().startsWith('#buscar=')) pintar(); });
  }
  const consultaDe = (texto) => { const { frases, palabras } = consulta(texto); return { frases, palabras: palabras.length ? BUSQUEDA.sinRelleno([...new Set(palabras.flatMap((p) => p.split(/[^a-z0-9]+/)).filter(Boolean))], LANG) : [] }; };
  // Las páginas que lo llevan todo. Primero, el documento que más trata de ello: el que lo lleva en más parte de sus páginas
  function buscarDentro(texto) {
    pedirDocumentos();
    const c = consultaDe(texto); if (!c.frases.length && !c.palabras.some((p) => p.length > 1)) return [];
    return conPaginas.map(([id, d]) => {
      const l = lenguaDe(d), hojas = dentro.get(`${id}-${l}`) || [], todas = hojas.flatMap((h, i) => (BUSQUEDA.donde(h.llano, c).length ? [i + 1] : [])), tratan = todas.filter((p) => !hojas[p - 1].sumario);
      return { id, d, l, c, paginas: tratan.length ? tratan : todas, hojas }; // las páginas del sumario, solo si no hay otras
    }).filter((x) => x.paginas.length).sort((a, b) => b.paginas.length / b.hojas.length - a.paginas.length / a.hojas.length);
  }
  // Un trozo de la página con lo buscado resaltado
  function trozo(texto, c) {
    const { t, de } = BUSQUEDA.plano(texto), veces = BUSQUEDA.donde(t, c).map(([a, b]) => [de[a], de[b - 1] + 1]), [a] = veces[0];
    const desde = a < 70 ? 0 : texto.indexOf(' ', a - 60) + 1, hasta = desde + 190 >= texto.length ? texto.length : texto.lastIndexOf(' ', desde + 190);
    const p = el('p', { class: 'trozo' }, desde ? '… ' : ''); let i = desde;
    for (const [x, y] of veces) { if (x < i || y > hasta) continue; p.append(texto.slice(i, x), el('mark', {}, texto.slice(x, y))); i = y; }
    p.append(texto.slice(i, hasta) + (hasta < texto.length ? ' …' : '')); return p;
  }
  const PAGINAS = 8;
  function tarjetaDocumento({ id, d, l, c, paginas, hojas }) {
    const a = (p, ...que) => el('a', { href: `#documento/${id}/${p}`, ...(que.length && { 'aria-label': T('lec_pagina', p) }) }, ...(que.length ? que : [String(p)]));
    const titulo = el('a', { class: 'abrir', href: `#documento/${id}/${paginas[0]}` }, el('strong', {}, d.f.querySelector('strong').textContent));
    const portada = d.f.querySelector('.captura')?.cloneNode(true); portada?.removeAttribute('loading');
    const n = el('article', { class: 'app hallado' }, portada ? el('span', { class: 'cubierta', 'aria-hidden': 'true' }, portada) : '', titulo, trozo(hojas[paginas[0] - 1].t, c),
      el('small', { class: 'paginas' }, el('span', {}, T('lec_en_paginas', paginas.length)), ...paginas.slice(0, PAGINAS).map((p) => a(p, String(p))), ...(paginas.length > PAGINAS ? [el('span', {}, T('lec_y_mas', paginas.length - PAGINAS))] : [])));
    n.querySelector('.trozo').lang = l; return n;
  }
  function buscarArticulos(texto) {
    pedirCuerpos();
    const { frases, palabras } = consulta(texto), w = (a) => cuerpos?.[a.slug] || '';
    const puntos = (a) => palabras.reduce((s, p) => s + (a.t.startsWith(p) ? 5 : con(a.t, p) ? 4 : con(a.e, p) ? 3 : con(a.r, p) ? 2 : 1), 0) +
      frases.reduce((s, x) => s + (tiene(a.t, x) ? 5 : tiene(a.e, x) ? 3 : tiene(a.r, x) ? 2 : 1), 0);
    // El texto ya viene normalizado: se le ponen los espacios de los extremos sin pasarlo por normalDe
    const enTexto = (a, x) => (' ' + w(a) + ' ').includes(x);
    return articulos.filter((a) => palabras.every((p) => con(a.t, p) || con(a.e, p) || con(a.r, p) || con(w(a), p)) &&
      frases.every((x) => tiene(a.t, x) || tiene(a.e, x) || tiene(a.r, x) || enTexto(a, x))).map((a) => [puntos(a), a])
      .sort((x, y) => y[0] - x[0] || y[1].fecha.localeCompare(x[1].fecha)).map((x) => x[1]);
  }
  // Las fechas, en el idioma elegido: larga (con el año), corta (sin el año si es el actual) y la del Diario (con el día de la semana)
  const FORMATOS = { larga: { day: 'numeric', month: 'long', year: 'numeric' }, corta: { day: 'numeric', month: 'long' }, diario: { weekday: 'long', day: 'numeric', month: 'long' } };
  const fechaEn = (f, forma = 'larga') => {
    const o = { ...FORMATOS[forma], timeZone: 'UTC', ...(forma === 'corta' && f.slice(0, 4) !== String(new Date().getFullYear()) && { year: 'numeric' }) };
    const t = new Date(f + 'T12:00:00Z').toLocaleDateString(LANG, o);
    return forma === 'diario' ? t.replace(/^\p{Ll}/u, (l) => l.toUpperCase()) : t;
  };
  const fechaLarga = (f) => fechaEn(f);
  // La tarjeta de un artículo: toda ella abre el artículo en el blog, menos sus categorías y etiquetas, que buscan los que las llevan
  function tarjeta(a) {
    const imagen = a.miniatura ? el('img', { class: 'miniatura', src: 'recursos/blog/miniaturas/' + a.miniatura, width: 150, height: 150, loading: 'lazy', decoding: 'async', alt: '' })
      : el('span', { class: 'miniatura sin', 'aria-hidden': 'true' }, 'B');
    return el('article', { class: 'app articulo' }, imagen,
      el('a', { class: 'abrir', href: '#blog/' + a.slug }, el('strong', {}, a.titulo)),
      el('time', { datetime: a.fecha }, fechaLarga(a.fecha)), el('span', {}, a.resumen),
      ...(a.etiquetas.length ? [el('small', { class: 'donde' }, ...a.etiquetas.map((e) => el('a', { href: '#buscar=' + encodeURIComponent(e) }, e)))] : []));
  }

  // Los resultados, con casillas para buscar solo en las aplicaciones, la Biblioteca o el blog. Al abrir la página,
  // todas marcadas; lo que se desmarca vale hasta que se cierra
  const LUGARES = [['apps', 'lugar_apps'], ['biblioteca', 'lugar_biblioteca'], ['blog', 'lugar_blog']];
  const buscarEn = { apps: true, biblioteca: true, blog: true };
  const lugar = (f) => (f.dataset.temas.split(/[ :]/)[0] === 'leer' ? 'biblioteca' : 'apps');
  const resultados = (n) => T('resultados', n);
  // La búsqueda se atiende en la conserjería, una sala más (ADR 17 y 23): lo buscado y cuánto hay, en el corcho, y al final
  // el plano con las aulas que tienen resultados encendidas y el letrero del blog, si los hay en él. Mientras se escribe, la sala se queda como está y solo cambian
  // el corcho, las cifras de las casillas y las fichas. El gato no entra: quien busca ya sabe lo que quiere
  const CONSERJERIA = { id: 'conserjeria', dibujo: 'conserjeria', pared: '#ecd9ae', texto: '#1d2b4a' };
  let hecha = {}; // la búsqueda que está a la vista, para las acciones y las casillas
  function salaBusqueda() {
    const t = { ...CONSERJERIA, nombre: T('conserjeria'), frase: ' ' };
    vista.classList.remove('ancha');
    vista.style.setProperty('--pared', t.pared); vista.style.setProperty('--letra', t.texto);
    const casillas = el('div', { class: 'buscar-en', role: 'group', 'aria-labelledby': 'buscar-en' }, el('span', { id: 'buscar-en' }, T('buscar_en')), ...LUGARES.map(([id, clave]) => {
      const c = el('input', { type: 'checkbox', id: 'en-' + id, autocomplete: 'off' });
      c.checked = buscarEn[id];
      c.onchange = () => { buscarEn[id] = c.checked; verBusqueda(hecha.texto); };
      return el('label', {}, c, T(clave), el('small', { 'data-en': id }));
    }));
    const acciones = botonAcciones(() => [compartirEsto(T('esta_busqueda'), () => enlace(HASH().slice(1))), [...(hecha.vistas.length ? [elegirOpcion()] : []), aOtraAula(contenido.querySelector('.plano.buscado') ? 'donde_hay' : 'ir_aula')]]);
    contenido.replaceChildren(escena(t, 0), el('div', { class: 'cabeza' }, el('div', { class: 'franja' }, volver(), el('div', { class: 'linea' }, el('h2', { id: 'rotulo', tabindex: -1 }), acciones)), casillas), el('div', { class: 'apps' }));
    contenido.dataset.lengua = LANG;
    medir();
  }
  let sinNada = 0;
  function verBusqueda(texto) {
    const { halladas, parecidas } = buscar(texto), hallados = buscarArticulos(texto), cercanas = parecidas.filter((f) => buscarEn[lugar(f)]);
    const leidosDentro = buscarDentro(texto), soloDentro = leidosDentro.filter((x) => !halladas.includes(x.d.f)).length, abiertosDentro = buscarEn.biblioteca ? leidosDentro : [];
    const cuantos = { apps: 0, biblioteca: 0, blog: hallados.length };
    for (const f of halladas) cuantos[lugar(f)]++;
    cuantos.biblioteca += soloDentro; // los documentos que solo lo llevan dentro
    const vistas = halladas.filter((f) => buscarEn[lugar(f)]), leidos = buscarEn.blog ? hallados : [];
    const n = vistas.length + leidos.length + (buscarEn.biblioteca ? soloDentro : 0), ocultos = halladas.length + hallados.length + soloDentro - n;
    const rotulo = n ? T('con', resultados(n), texto) : T('ningun_resultado', texto);
    const nota = n ? '' : !Object.values(buscarEn).some(Boolean) ? T('marca_donde') : ocultos ? T('hay_sin_marcar') : cercanas.length ? T('nada_exacto') : T('prueba_otra');
    hecha = { texto, vistas };
    etiquetas('');
    if (!contenido.querySelector('.escena.conserjeria') || contenido.dataset.lengua !== LANG) salaBusqueda();
    $('#rotulo').textContent = rotulo;
    contenido.querySelector('.linea .acciones').hidden = !n;
    contenido.querySelector('.aula-frase').replaceChildren(el('b', {}, T('lo_buscado', texto)), ...(nota ? [el('small', {}, nota)] : []));
    contenido.querySelector('.aula-total').replaceChildren(el('b', {}, String(n)), resultados(n).replace(String(n), '').trim());
    for (const s of contenido.querySelectorAll('[data-en]')) s.replaceChildren(String(cuantos[s.dataset.en]), el('span', { class: 'oculto' }, T('sr_resultados', cuantos[s.dataset.en])));
    // Si salen las dos cosas, cada una con su rótulo
    const titular = (nombre, cuenta) => el('div', { class: 'rotulo' }, el('h3', {}, nombre), el('small', {}, String(cuenta), el('span', { class: 'oculto' }, T('sr_resultados', cuenta))));
    const ambos = (vistas.length || cercanas.length || abiertosDentro.length) && leidos.length || vistas.length && abiertosDentro.length;
    const nombres = LUGARES.filter(([id]) => id !== 'blog' && vistas.some((f) => lugar(f) === id)).map((x) => T(x[1])).join(T('y'));
    const con = leidos.length ? { blog: leidos.length } : {};
    if (buscarEn.biblioteca && soloDentro) con.leer = soloDentro;
    for (const f of vistas) for (const id of new Set(f.dataset.temas.split(' ').map((x) => x.split(':')[0]))) con[id] = (con[id] || 0) + 1;
    contenido.querySelector('.apps').replaceChildren(...(nota ? [el('p', { class: 'nota' }, nota)] : []),
      ...(cercanas.length ? [titular(T('lo_parecido'), cercanas.length), rejilla(cercanas, 'filas parecidas')] : []),
      ...(vistas.length ? [...(ambos ? [titular(nombres, vistas.length)] : []), rejilla(vistas)] : []),
      ...(abiertosDentro.length ? [titular(T('lec_dentro'), abiertosDentro.length), rejilla(abiertosDentro.map(tarjetaDocumento), 'hallados')] : []),
      ...(leidos.length ? [...(ambos ? [titular(T('articulos_blog'), leidos.length)] : []), rejilla(leidos.map(tarjeta), 'articulos')] : []), plano(CONSERJERIA, con));
    document.title = `${rotulo}. Escuela Bilateria`;
    // Si no hay nada, ni siquiera parecido o en lo que no está marcado, y se deja de escribir, suma como búsqueda sin resultado (ADR 44)
    clearTimeout(sinNada);
    if (!n && !ocultos && !cercanas.length && texto.trim().length > 2) sinNada = setTimeout(() => { if (hecha.texto === texto && HASH().startsWith('#buscar=')) window.contarSinResultado(); }, 2000);
  }

  // Compartir: de una aplicación, su dirección; de una noticia, la del Diario, porque aquí solo está el número del día;
  // de lo demás, también de un artículo del blog, la de esta página que lo muestra
  const ICONO = {
    compartir: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
    enviar: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11zM21.854 2.147l-10.94 10.939"/>',
    copiar: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    hecho: '<path d="M20 6 9 17l-5-5"/>',
    duplicar: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2"/>',
    varias: '<path d="m3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8"/>',
    accesible: '<circle cx="12" cy="5" r="1"/><path d="m9 20 3-6 3 6M6 8l6 2 6-2M12 10v4"/>',
    mas: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
    puerta: '<path d="M13 4h3a2 2 0 0 1 2 2v14M2 20h3M13 20h9M10 12v.01M13 4.56v16.157a.5.5 0 0 1-.68.47L5 18.5V5.28a1 1 0 0 1 .76-.97l6-1.5a1 1 0 0 1 1.24.97z"/>',
    abrir: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    cerrar: '<path d="M18 6 6 18M6 6l12 12"/>',
    correo: '<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/><rect width="20" height="16" x="2" y="4" rx="2"/>',
    leer: '<path d="M12 7v14M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
    libro: '<path d="M10 2v8l3-3 3 3V2M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/>',
  };
  const icono = (n) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONO[n]}</svg>`;
  // Sin el idioma: quien lo recibe ve la página en el suyo
  const enlace = (h) => location.origin + '/#' + h; // también desde /es/mates/ (ADR 26) y /index.html, la aplicación instalada (ADR 22)
  // Un aula, uno de sus apartados o un artículo se comparten con su página propia (aula/id/, aula/id/#apartado, blog/artículo/),
  // que lleva su imagen y su título para las redes y pasa enseguida a su sitio aquí (ADR 21)
  const pagina = (ruta) => new URL('/' + ruta, location.origin).href;
  // En otro idioma, un aula se comparte con su dirección en él, /ca/mates/, y así la imagen y el título van también en ese idioma
  // Una ficha se ve en su aula: en la que se está o, si no es de ninguna, en la primera de las suyas
  const sitioDe = (f) => { const suyos = [...f.querySelectorAll('.donde a')].map((a) => a.getAttribute('href')), aula = HASH().split('/')[0]; return suyos.find((h) => h.split('/')[0] === aula) || suyos[0]; };
  const enlaceFicha = (f) => { const [aula, ...resto] = sitioDe(f).slice(1).split('/'); return paginaAula(aula, '#' + resto.join('/')); };
  const paginaAula = (id, apartado = '') => pagina(`${LANG === 'es' ? 'aula' : LANG}/${id}/${apartado}`);
  const menu = $('#menu'), barra = $('#barra');
  let abridor = null, desde = 0;
  // que: lo que se comparte; direccion: función que da su enlace; varias: si ofrece elegir más (o la ficha de la que se parte)
  function botonCompartir(que, direccion, varias, directo) {
    const b = el('button', { type: 'button', class: 'compartir', 'aria-label': T('compartir_que', que), title: T('compartir'), 'aria-expanded': 'false' });
    b.innerHTML = icono('compartir');
    b.onclick = () => abrirMenu(b, que, direccion, varias, directo);
    return b;
  }
  const compartirArticulo = (a) => botonCompartir(a.titulo, () => pagina(`blog/${a.slug}/`));
  const opcion = (n, texto, hacer, nota) => { const o = el('button', { type: 'button' }); o.innerHTML = icono(n); o.append(el('span', {}, texto, ...(nota ? [el('small', {}, nota)] : []))); o.onclick = () => hacer(o); return o; };
  // Una opción que es un enlace (al lector de la escuela o a PageKeeper): lo sigue la escuela como cualquier otro, y el menú se cierra
  const opcionEnlace = (n, texto, href, fuera) => { const a = el('a', { href, ...(fuera && { target: '_blank', rel: 'noopener' }) }); a.innerHTML = icono(n); a.append(el('span', {}, texto)); a.addEventListener('click', () => menu.hidePopover()); return a; };
  // Un botón que abre un menú de opciones, como «Leer» en un documento con dos formatos
  const botonOpciones = (clase, n, texto, opciones) => {
    const b = el('button', { type: 'button', class: clase, 'aria-haspopup': 'true', 'aria-expanded': 'false' }); b.innerHTML = icono(n); b.append(el('span', {}, texto));
    b.onclick = () => { if (b === abridor) { menu.hidePopover(); return; } menu.replaceChildren(...opciones()); mostrarMenu(b); };
    return b;
  };
  // Compartir algo: su nombre, enviarlo (si el sistema deja) y copiar el enlace
  // directo: los enlaces al recurso, sin pasar por la escuela ([qué es, dirección]: 'pdf', 'epub', 'app' u otro). Con ellos, cada
  // enlace dice qué abre: «Copiar el enlace» y «Copiar el enlace directo» no se distinguían
  const compartirEsto = (que, direccion, directo) => {
    const url = direccion(), directos = directo ? directo() : [];
    const copia = (texto, u, nota) => opcion('copiar', texto, async (o) => {
      await copiar(u);
      o.innerHTML = icono('hecho'); o.append(el('span', { role: 'status' }, T('copiado')));
      setTimeout(() => { if (o.isConnected && menu.matches(':popover-open')) menu.hidePopover(); }, 1300);
    }, nota);
    const tipo = (q) => (['pdf', 'epub', 'app'].includes(q) ? q : 'recurso');
    return [el('p', {}, T('compartir') + ' ', el('b', {}, que)),
      ...(navigator.share ? [opcion('enviar', T('enviar'), () => { menu.hidePopover(); navigator.share({ url }).catch(() => {}); })] : []),
      ...(directos.length ? [copia(T('copiar_ficha'), url, T('copiar_ficha_n')), ...directos.map(([q, u]) => copia(T('copiar_' + tipo(q)), u, T({ app: 'copiar_app_n', recurso: 'copiar_recurso_n' }[tipo(q)] || 'copiar_directo_n')))]
        : [copia(T('copiar'), url)])];
  };
  const elegirOpcion = (f) => opcion('varias', T('elegir_varios'), () => { menu.hidePopover(); elegirVarias(f || null); });
  function abrirMenu(b, que, direccion, varias, directo) {
    if (b === abridor) { menu.hidePopover(); return; }
    menu.replaceChildren(...compartirEsto(que, direccion, directo), ...(varias ? [elegirOpcion(varias === true ? null : varias)] : []));
    mostrarMenu(b);
  }
  // El botón «Acciones» de cada vista (menos la portada): lo que se puede hacer allí, en grupos separados por una raya
  function botonAcciones(grupos) {
    const b = el('button', { type: 'button', class: 'acciones', 'aria-haspopup': 'true', 'aria-expanded': 'false' });
    b.innerHTML = icono('mas'); b.append(el('span', {}, T('acciones')));
    b.onclick = () => {
      if (b === abridor) { menu.hidePopover(); return; }
      menu.replaceChildren(...grupos().filter((g) => g.length).flatMap((g, i) => (i ? [el('hr'), ...g] : g)));
      mostrarMenu(b);
    };
    return b;
  }
  // Accesibilidad (ADR 35): el tamaño del texto, el espacio y el movimiento, en toda la escuela. Se elige sin que se cierre el menú, para
  // ver el efecto, y se recuerda en el navegador solo lo que no es lo normal
  const ACCESIBLE = 'bilateria-accesible';
  function ajustar(k, v) {
    const d = document.documentElement.dataset, a = {};
    if (v) d[k] = v; else delete d[k];
    for (const x of ['letra', 'espacio', 'calma']) if (d[x]) a[x] = d[x];
    try { if (Object.keys(a).length) localStorage.setItem(ACCESIBLE, JSON.stringify(a)); else localStorage.removeItem(ACCESIBLE); } catch { /* vale para esta visita */ }
    dispatchEvent(new Event('resize'));
  }
  function menuAccesible(b) {
    if (b === abridor) { menu.hidePopover(); return; }
    const d = document.documentElement.dataset, marcas = [];
    const boton = (texto, puesto, hacer, estilo) => {
      const o = el('button', { type: 'button', ...(estilo && { style: estilo }) });
      o.innerHTML = '<svg class="marca" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'; o.append(el('span', {}, texto));
      marcas.push(() => o.setAttribute('aria-pressed', String(puesto())));
      o.onclick = () => { hacer(); for (const m of marcas) m(); situarMenu(b); };
      return o;
    };
    const interruptor = (k, texto) => boton(texto, () => Boolean(d[k]), () => ajustar(k, d[k] ? '' : '1'));
    const tamanos = el('div', { role: 'group', 'aria-labelledby': 'tam-texto' }, el('p', { id: 'tam-texto' }, T('tam_texto')),
      ...T('tam_niveles').map((x, i) => boton(x, () => +(d.letra || 1) === i + 1, () => ajustar('letra', i ? String(i + 1) : ''), `font-size:${[1, 1.15, 1.3, 1.5][i]}rem`)));
    menu.replaceChildren(tamanos, el('hr'), interruptor('espacio', T('mas_espacio')), ...(menosMovimiento.matches ? [] : [interruptor('calma', T('sin_movimiento'))]));
    for (const m of marcas) m();
    mostrarMenu(b);
  }
  $('#accesible').addEventListener('click', (e) => menuAccesible(e.currentTarget));
  // El idioma (ADR 9), en el mismo menú: los nombres, cada uno en su lengua, los lleva el botón
  const bIdioma = $('#idioma'), LENGUAS = bIdioma.dataset.lenguas.split(' ').map((x) => x.split(':'));
  bIdioma.addEventListener('click', () => {
    if (bIdioma === abridor) { menu.hidePopover(); return; }
    menu.replaceChildren(...LENGUAS.map(([l, nombre]) => {
      const o = el('button', { type: 'button', class: 'lengua', lang: l, ...(l === LANG && { 'aria-current': 'true' }) });
      o.innerHTML = '<svg class="marca" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'; o.append(el('span', {}, nombre));
      o.onclick = () => { menu.hidePopover(); if (l !== LANG) cambiarIdioma(l); };
      return o;
    }));
    mostrarMenu(bIdioma);
  });
  const botonAccesible = () => {
    const b = el('button', { type: 'button', class: 'accesible', 'aria-haspopup': 'true', 'aria-expanded': 'false', 'aria-label': T('accesible_t'), title: T('accesible_t') });
    b.innerHTML = icono('accesible'); b.onclick = () => menuAccesible(b); return b;
  };
  function mostrarMenu(b) {
    // Con el tablón, el diario o la ficha abiertos solo responde lo que está dentro de ellos
    (b.closest('dialog') || document.body).append(menu);
    menu.showPopover();
    abridor = b; desde = b.getBoundingClientRect().top; b.setAttribute('aria-expanded', 'true');
    situarMenu(b);
    (menu.querySelector('[aria-current]') || menu.querySelector('button, a')).focus({ preventScroll: true });
  }
  // Junto al botón y siempre dentro de la pantalla
  function situarMenu(b) {
    desde = b.getBoundingClientRect().top;
    const r = b.getBoundingClientRect(), m = menu.getBoundingClientRect();
    menu.style.left = Math.max(12, Math.min(r.right - m.width, innerWidth - m.width - 12)) + 'px';
    menu.style.top = (r.bottom + 6 + m.height < innerHeight - 8 ? r.bottom + 6 : Math.max(8, r.top - m.height - 6)) + 'px';
  }
  menu.addEventListener('toggle', (e) => {
    if (e.newState !== 'closed' || !abridor) return;
    const b = abridor; b.setAttribute('aria-expanded', 'false');
    if (menu.contains(document.activeElement) || document.activeElement === document.body) b.focus({ preventScroll: true });
    setTimeout(() => { if (abridor === b) abridor = null; }); // el mismo clic que lo cierra no lo vuelve a abrir
  });
  // Al desplazarse se cierra si se queda lejos de su botón (también dentro del tablón y del diario, por eso «capture»)
  addEventListener('scroll', () => { if (abridor && Math.abs(abridor.getBoundingClientRect().top - desde) > 60 && menu.matches(':popover-open')) menu.hidePopover(); }, { passive: true, capture: true });
  async function copiar(texto) {
    try { await navigator.clipboard.writeText(texto); } catch {
      const a = el('textarea', { style: 'position:fixed;opacity:0' }); a.value = texto; (document.querySelector('dialog[open]') || menu).append(a); a.select(); document.execCommand('copy'); a.remove();
    }
  }

  // Elegir varias: las casillas se conservan al pasar de un aula a otra
  const casilla = (f) => f.querySelector('.elegir');
  const elegidas = () => fichas.filter((f) => casilla(f).checked);
  const queda = el('p', { 'aria-live': 'polite' });
  const bCompartir = el('button', { type: 'button', class: 'si', 'aria-expanded': 'false' }, T('compartir'));
  const bSalir = el('button', { type: 'button' }, T('salir'));
  barra.append(queda, bCompartir, bSalir);
  const cuantas = (n) => T('recursos', n);
  function contar() {
    const n = elegidas().length;
    queda.textContent = n ? cuantas(n) : T('marca_los');
    bCompartir.disabled = !n;
  }
  // desde la ficha ampliada, se cierra para poder marcar las demás
  function elegirVarias(f) { if (ficha.open) ficha.close(); document.body.classList.add('eligiendo'); barra.hidden = false; if (f) casilla(f).checked = true; contar(); }
  bCompartir.onclick = () => abrirMenu(bCompartir, cuantas(elegidas().length), () => { const e = elegidas(); return e.length === 1 ? enlaceFicha(e[0]) : enlace('apps=' + e.map((f) => f.dataset.id).join(',')); });
  bSalir.onclick = () => { document.body.classList.remove('eligiendo'); barra.hidden = true; for (const f of fichas) casilla(f).checked = false; };
  for (const f of fichas) {
    const nombre = f.querySelector('strong').textContent, abrir = f.querySelector('.abrir');
    const c = el('input', { type: 'checkbox', class: 'elegir', 'aria-label': T('elegir', nombre), autocomplete: 'off', 'data-nombre': nombre });
    c.onchange = contar;
    f.append(c);
    // Pulsar la ficha, en cualquier sitio, la amplía (como los libros de la Biblioteca); la aplicación se abre desde la
    // ficha ampliada, o directamente con Ctrl, Mayúsculas o la rueda. Mientras se eligen, pulsarla la marca
    if (!f.dataset.video) abrir.setAttribute('aria-haspopup', 'dialog');
    abrir.addEventListener('click', (e) => {
      if (document.body.classList.contains('eligiendo')) { e.preventDefault(); c.checked = !c.checked; contar(); return; }
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button || !ficha.showModal) return;
      // Un vídeo no tiene ficha que ampliar: se va al salón, donde empieza
      if (f.dataset.video) { e.preventDefault(); irA(sitioDe(f)); return; }
      e.preventDefault(); verFicha(f);
      // La dirección pasa a ser la de la ficha, sin tocar lo que hay debajo; al cerrarla se vuelve atrás (ADR 34)
      history.pushState({ ficha: f.dataset.id }, '', DIR(sitioDe(f))); visto = HASH();
    });
  }

  // La ficha ampliada: la imagen grande, de qué trata, con qué está relacionada, dónde está, abrirla y compartirla.
  // Se cierra con la X, con Escape, pulsando fuera o al ir a otro sitio (un relacionado, un aula)
  const ficha = el('dialog', { id: 'ficha', 'aria-labelledby': 'ficha-titulo', tabindex: -1 });
  document.body.append(ficha);
  function verFicha(f) {
    const abrir = f.querySelector('.abrir'), nombre = f.querySelector('strong').textContent;
    const imagen = f.querySelector('.objeto').cloneNode(true); imagen.querySelector('.captura').removeAttribute('loading');
    const cerrar = el('button', { type: 'button', class: 'cerrar', 'aria-label': T('cerrar') }); cerrar.innerHTML = icono('cerrar');
    cerrar.onclick = () => ficha.close();
    // «Abrir», si lo que abre es el PDF, en el idioma de la página cuando lo hay
    const archivos = JSON.parse(f.dataset.archivo || '{}'), lengua = archivos[LANG] ? LANG : archivos.es ? 'es' : Object.keys(archivos)[0];
    const destino = Object.values(archivos).includes(abrir.href) ? archivos[lengua] : abrir.href;
    // Un documento se lee aquí mismo, en el lector (ADR 32), que hace de «Abrir»; los que son además una web conservan los dos
    const doc = documentos.get(f.dataset.id), esPdf = Object.values(archivos).includes(abrir.href);
    let leerAqui = '', datosDoc = [];
    if (doc) {
      leerAqui = el('a', { class: esPdf ? 'abrir-app leer-aqui' : 'leer-pk leer-aqui', href: '#documento/' + f.dataset.id }); leerAqui.innerHTML = icono('leer'); leerAqui.append(el('span', {}, rotuloLeer(doc)));
      datosDoc = fichaDeDocumento(doc);
      // Con los dos formatos, un solo «Leer» que ofrece los dos, cada uno con por dónde se va
      if (doc.epub[lenguaDe(doc)]) {
        const id = f.dataset.id;
        leerAqui = botonOpciones('abrir-app leer-aqui', 'leer', T('lec_leer'), () => [opcionEnlace('leer', 'PDF · ' + rotuloLeer(doc), '#documento/' + id), opcionEnlace('leer', 'EPUB · ' + rotuloLeer(doc, true), `#documento/${id}/epub`)]);
      }
    }
    const ir = el('a', { class: 'abrir-app', href: destino, target: '_blank', rel: 'noopener' }); ir.innerHTML = icono('abrir'); ir.append(el('span', {}, T(f.querySelector(':scope > .pago') ? 'ver_amazon' : 'abrir_app')));
    // Un documento que se lee en el lector se comparte desde él (su enlace abre la escuela con el documento abierto), y allí se
    // descarga y se imprime: en la ficha, solo el enlace a la ficha. Lo demás ofrece también su enlace directo
    const epub = doc?.epub[lenguaDe(doc)], formato = (u) => (/\.pdf$/i.test(u) ? 'pdf' : /\.epub$/i.test(u) ? 'epub' : f.querySelector('.o-app') ? 'app' : 'recurso');
    const compartir = botonCompartir(nombre, () => enlaceFicha(f), f, doc ? null : () => [[formato(destino), destino]]); compartir.append(el('span', {}, T('compartir')));
    // Los documentos con PDF o EPUB, además, en PageKeeper, en el idioma de la página si lo hay. El nombre con que se guarda
    // lleva el idioma si hay varios: PageKeeper no vuelve a descargar un libro con el nombre de otro que ya tiene
    let leer = '';
    if (archivos[lengua]) {
      const comoSeGuarda = nombre + (Object.keys(archivos).length > 1 ? ` (${lengua})` : '');
      const enPk = (u, como) => `https://pagekeeper.github.io/#libro=${encodeURIComponent(u)}&nombre=${encodeURIComponent(como)}`;
      if (epub) {
        // Los dos formatos, también aquí; el EPUB se guarda con otro nombre, porque PageKeeper no descarga dos libros que se llamen igual
        leer = botonOpciones('leer-pk', 'libro', T('leer_pk'), () => [opcionEnlace('libro', 'PDF', enPk(archivos[lengua], comoSeGuarda), true), opcionEnlace('libro', 'EPUB', enPk(epub, comoSeGuarda + ' (EPUB)'), true)]);
        leer.title = T('pk_t');
      } else {
        leer = el('a', { class: 'leer-pk', href: enPk(archivos[lengua], comoSeGuarda), target: '_blank', rel: 'noopener', title: T('pk_t') });
        leer.innerHTML = icono('libro'); leer.append(el('span', {}, T('leer_pk')));
      }
    }
    // Avisar de un fallo abre el buzón encima, con el recurso ya puesto; al cerrarlo se vuelve a la ficha
    const avisar = el('a', { class: 'avisar', href: '#buzon/' + f.dataset.id }); avisar.innerHTML = icono('correo'); avisar.append(el('span', {}, T('avisar_fallo')));
    const donde = f.querySelector('.donde').cloneNode(true);
    for (const i of donde.children) i.hidden = false;
    donde.hidden = !donde.children.length; donde.classList.remove('tambien'); donde.prepend(el('span', {}, T('esta_en')));
    // Un libro propio (ADR 40): su reseña, y lo que cuesta cada formato en Amazon.es
    const resena = f.dataset.resena && JSON.parse(f.dataset.resena), cuesta = f.dataset.precios && JSON.parse(f.dataset.precios);
    const euros = (n) => new Intl.NumberFormat(LANG, { style: 'currency', currency: 'EUR', minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).format(n);
    const precios = cuesta ? el('ul', { class: 'precios', 'aria-label': T('precios_en') }, ...[['blanda', T('tapa_blanda')], ['dura', T('tapa_dura')], ['kindle', 'Kindle']].filter(([k]) => cuesta[k]).map(([k, t]) => el('li', {}, t + ' ', el('b', {}, euros(cuesta[k])))), el('li', { class: 'donde-precios', 'aria-hidden': 'true' }, T('precios_en'))) : '';
    ficha.classList.toggle('con-resena', Boolean(resena));
    ficha.replaceChildren(cerrar, el('div', { class: 'ficha-imagen' }, imagen), el('div', { class: 'ficha-texto' },
      el('h2', { id: 'ficha-titulo', lang: abrir.querySelector('strong').lang || null }, nombre), precios, ...(resena ? resena[LANG] || resena.es : [f.querySelector(':scope > span').textContent]).map((x) => el('p', {}, x)),
      ...[...f.querySelectorAll(precios ? ':scope > :is(.cuaderno, .relacion)' : ':scope > :is(.pago, .cuaderno, .relacion)')].map((x) => x.cloneNode(true)), ...datosDoc, donde,
      el('div', { class: 'ficha-botones' }, ...(doc && esPdf ? [leerAqui] : [ir, leerAqui]), leer, compartir, avisar)));
    ficha.dataset.id = f.dataset.id;
    if (!ficha.open) ficha.showModal();
    ficha.scrollTop = 0; ficha.focus({ preventScroll: true }); // la ventana, sin marcar ningún botón al abrirla con el dedo
  }
  // De un documento: cuántas páginas tiene, su licencia y cómo citarlo
  const LICENCIAS = { 'CC BY 4.0': 'by/4.0', 'CC BY-SA 4.0': 'by-sa/4.0' };
  const rotuloLeer = (d, epub) => { const v = lecturas()[`${d.f.dataset.id}-${lenguaDe(d)}${epub ? '-epub' : ''}`]; return epub || !d.paginas[lenguaDe(d)] ? (v?.pc ? T('lec_seguir_pc', v.pc) : T('lec_leer')) : v?.p > 1 ? T('lec_seguir', v.p) : T('lec_leer'); };
  function fichaDeDocumento(d) {
    const url = d.doi ? 'https://doi.org/' + d.doi : d.f.querySelector('.abrir').href, n = d.paginas[lenguaDe(d)], cita = el('p', { class: 'cita', lang: 'es' });
    d.cita.split('*').forEach((x, i) => cita.append(i % 2 ? el('i', {}, x) : x));
    cita.append(' ', el('a', { href: url, target: '_blank', rel: 'noopener' }, url));
    const b = el('button', { type: 'button', class: 'copiar-cita' }), poner = (n, t) => { b.innerHTML = icono(n); b.append(el('span', { role: 'status' }, t)); };
    poner('duplicar', T('cita_copiar'));
    b.onclick = async () => { await copiar(`${d.cita.replaceAll('*', '')} ${url}`); poner('hecho', T('cita_copiada')); setTimeout(() => poner('duplicar', T('cita_copiar')), 1800); };
    return [el('p', { class: 'datos-doc' }, (n ? T('lec_paginas_n', n) + ' · PDF' + (d.epub[lenguaDe(d)] ? ', EPUB' : '') : 'EPUB') + (d.licencia ? ' · ' : ''), !d.licencia ? '' : el('a', { href: `https://creativecommons.org/licenses/${LICENCIAS[d.licencia]}/deed.${LANG}`, target: '_blank', rel: 'noopener license' }, d.licencia)),
      el('details', { class: 'citar' }, el('summary', {}, T('citar')), cita, b)];
  }
  ficha.addEventListener('click', (e) => { if (e.target === ficha) ficha.close(); });
  // Al seguir un enlace de dentro se cierra; si se había abierto con la dirección de la ficha, al cerrarla queda la del
  // aula (o del apartado), para que al recargar no se vuelva a abrir
  let bajoElBuzon = null; // la dirección con la ficha abierta debajo del buzón: al volver de él a ella, no se cierra
  addEventListener('hashchange', () => { const h = bajoElBuzon; bajoElBuzon = null; if (h === HASH()) return; if (ficha.open && !HASH().endsWith('/' + ficha.dataset.id)) ficha.close(); });
  ficha.addEventListener('close', () => {
    const h = HASH(), id = ficha.dataset.id;
    if (ficha.open || !id || !h.endsWith('/' + id)) return;
    if (history.state?.ficha === id) history.back(); // se había abierto pulsándola: debajo sigue lo que se estaba viendo
    else { const aula = h.slice(0, h.lastIndexOf('/')); history.replaceState(history.state, '', DIR(aula)); antes = decodeURIComponent(aula.slice(1)); visto = HASH(); senalar(contenido.querySelector(`.app[data-id="${CSS.escape(id)}"]`)); }
  });
  // Quien llega a un recurso por un enlace ve dónde está: su ficha late y lo demás se apaga un momento (ADR 34)
  let finSenal = 0;
  function senalar(f) {
    if (!f) return;
    apagarSenal();
    f.scrollIntoView({ block: 'center', behavior: 'instant' }); f.classList.add('senalada'); document.body.classList.add('enfocando');
    finSenal = setTimeout(apagarSenal, 3300);
  }
  function apagarSenal() {
    clearTimeout(finSenal); document.body.classList.remove('enfocando');
    for (const f of fichas) f.classList.remove('senalada');
  }

  // El letrero del blog abre el tablón de anuncios, y el quiosco, el diario del día; cada ventana crece desde lo que la
  // abre. Dentro se leen los artículos y las noticias enteros. La dirección dice qué se ve (#blog, #blog/artículo,
  // #diario, #diario/noticia, #buzon, #buzon/recurso), para que el botón de volver atrás lleve a lo anterior y se pueda compartir
  const ventanas = [['blog', $('#tablon'), $('#letrero')], ['diario', $('#diario'), $('#quiosco')], ['buzon', $('#buzon'), $('.buzon-fachada')], ['hormiguero', $('#hormiguero'), $('.ver-hormiguero')], ['cipres', $('#cipres'), $('.ver-cipres')], ['pino', $('#pino'), $('.ver-pino')]].filter(([, v, a]) => v && a);
  // El lector de documentos (#documento/id) no tiene sitio en la fachada: se abre desde las fichas y la búsqueda
  const lector = el('dialog', { id: 'lector', 'aria-labelledby': 'lector-titulo' }); document.body.append(lector); ventanas.push(['documento', lector], ['ser', $('#ser')]);
  const ventanaDe = (h) => ventanas.find(([id]) => id === h.split('/')[0]);
  // Cada paso dentro de una ventana se apunta en el historial con su profundidad, para salir de una vez al cerrarla
  const ir = (h) => { history.pushState({ hondo: (history.state?.hondo || 0) + 1 }, '', DIR(h)); cambiar(); };
  // Al cerrar, se vuelve atrás hasta antes de abrirla; si se había entrado con la ventana abierta (un enlace
  // compartido), se queda la portada
  let cerrando = false;
  addEventListener('popstate', () => {
    if (!cerrando) return;
    cerrando = false;
    if (ventanaDe(decodeURIComponent(HASH().slice(1)))) history.replaceState(null, '', location.pathname + location.search);
    cambiar();
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#blog"], a[href^="#diario"], a[href^="#buzon"], a[href^="#documento"], a[href^="#ser/"]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button || !ventanaDe(a.getAttribute('href').slice(1)) || !HTMLDialogElement.prototype.showModal) return;
    e.preventDefault(); loBuscado = a.closest('.hallado') ? hecha.texto : ''; bajoElBuzon = ficha.open ? HASH() : null; ir(decodeURIComponent(a.getAttribute('href').slice(1)));
  });
  for (const [id, ventana, abre] of ventanas) {
    // El letrero lleva al blog si no hay JavaScript; con él, abre el tablón
    abre?.addEventListener('click', (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.button || !ventana.showModal) return;
      e.preventDefault(); e.stopPropagation(); ir(id);
    });
    ventana.addEventListener('close', () => {
      if (ventanaDe(decodeURIComponent(HASH().slice(1)))?.[0] !== id) return;
      const hondo = history.state?.hondo || 0;
      if (hondo) { cerrando = true; history.go(-hondo); return; }
      // Un documento abierto desde un enlace deja en su ficha, con su aula detrás
      const doc = id === 'documento' && documentos.get(decodeURIComponent(HASH()).split('/')[1]);
      if (doc) { history.replaceState(null, '', DIR(sitioDe(doc.f))); antes = ''; avisarCambio(); return; }
      // Y el animal de un aula, en su aula
      const suAula = id === 'ser' && aulaDelSer(HASH().split('/')[1]);
      if (suAula) { history.replaceState(null, '', DIR('#' + suAula)); antes = ''; avisarCambio(); return; }
      history.replaceState(null, '', location.pathname + location.search);
      if (ventanaDe(antes)) { antes = ''; pintar(); }
    });
    if (ventana === lector) continue;
    ventana.querySelector('.cerrar').onclick = () => ventana.close();
    // Pulsar fuera también la cierra
    ventana.addEventListener('click', (e) => {
      const r = ventana.getBoundingClientRect();
      if (e.target === ventana && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) ventana.close();
    });
  }
  // En cada noticia del diario, el botón de compartir, en la barra de arriba
  for (const n of document.querySelectorAll('#diario .noticia')) {
    const nombre = n.querySelector('h3').textContent, b = botonCompartir(nombre, () => n.querySelector('.en-el-diario a').href);
    b.dataset.nombre = nombre;
    const c = botonAccesible(); c.dataset.ka = 'aria-label:accesible_t;title:accesible_t'; c.title = window.TEXTOS.es.accesible_t; c.setAttribute('aria-label', c.title); // ponerIdioma lo traduce
    n.querySelector('.flechas').before(c, b);
  }
  // La ficha del animal de un aula (ADR 43). Las de cada idioma se piden la primera vez que se abre una
  const fichasSeres = {};
  async function verSer(id) {
    const v = $('#ser'), hoja = v.querySelector('.hoja-ser'), l = LANG;
    if (!nombreSer(id)) { v.close(); return; }
    $('#ser-titulo').textContent = nombreSer(id); hoja.replaceChildren(); v.dataset.ser = id;
    fichasSeres[l] ??= fetch(GUION.replace('web.js', `seres/${l}.json`)).then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))));
    const texto = await fichasSeres[l].then((f) => f[id], () => { delete fichasSeres[l]; return `<p>${T('ser_no_carga')}</p>`; });
    if (v.dataset.ser === id && l === LANG) hoja.innerHTML = texto;
  }
  function abrirVentana(h) {
    if (menu.matches(':popover-open')) menu.hidePopover();
    callarSalon();
    const [id, ventana, abre] = ventanaDe(h);
    if (!ventana.open) {
      ventana.showModal();
      const r = (abre || (id === 'ser' && $('.ser-aula')))?.getBoundingClientRect?.();
      if (r?.width) ventana.style.transformOrigin = `${r.left + r.width / 2 - ventana.offsetLeft}px ${r.top + r.height / 2 - ventana.offsetTop}px`;
    }
    ({ ser: verSer, blog: verTablon, diario: verDiario, buzon: verBuzon, documento: verDocumento, ...Object.fromEntries([['hormiguero', 'hormiga'], ['cipres', 'cipres'], ['pino', 'pino']].map(([v, texto]) => [v, () => { $(`#${v} .hoja-ser`).innerHTML = T(texto); }])) })[id](h.split('/').slice(1).join('/'));
  }

  // El lector (recursos/lector/, que es una copia: ADR 33) se pide la primera vez que se abre un documento. Por dónde se va en cada uno se guarda
  // solo en este navegador, y se olvida a los 13 meses
  const LECTURAS = 'bilateria-lecturas';
  const lecturas = () => {
    let a = {}; try { a = JSON.parse(localStorage.getItem(LECTURAS)) || {}; } catch { /* sin nada guardado */ }
    const limite = new Date(Date.now() - 395 * 864e5).toISOString().slice(0, 10);
    for (const [k, v] of Object.entries(a)) if (!(v?.dia >= limite)) delete a[k];
    return a;
  };
  let loBuscado = '', elLector = null, abierto = '';
  const apuntarLectura = (clave, v) => {
    const a = lecturas(); delete a[clave]; a[clave] = { ...v, dia: new Date().toISOString().slice(0, 10) }; // la última, al final
    try { localStorage.setItem(LECTURAS, JSON.stringify(a)); } catch { /* vale para esta visita */ }
  };
  // Busca como el buscador de la escuela
  const buscadorDelLector = (texto) => { const c = consultaDe(texto); return c.frases.length || c.palabras.length ? (t) => { const { t: llano, de } = BUSQUEDA.plano(t); return BUSQUEDA.donde(llano, c).map(([a, b]) => [de[a], de[b - 1] + 1]); } : null; };
  // El tamaño del texto elegido en «Accesibilidad» (ADR 35) es con el que se abre un EPUB. Con cada lectura se apunta cuál era: si no ha
  // cambiado, vale el que se haya puesto dentro del libro; si ha cambiado después, manda el nuevo. Un PDF se abre siempre como estaba,
  // porque ampliarlo obliga a moverse por la página
  const tamTexto = () => +(document.documentElement.dataset.letra || 1);
  const conSuTamano = (antes) => ((antes?.letra || 1) === tamTexto() ? {} : { z: [1, 1.15, 1.3, 1.5][tamTexto() - 1] });
  const traerLector = () => (elLector ??= import(GUION.replace('web.js', 'lector/lector.js')).then((m) => m.crearLector({
    ventana: lector, tema: () => (document.documentElement.dataset.tema === 'oscuro' ? 'oscuro' : 'claro'), buscador: buscadorDelLector, completo: instalada,
    alCambiar: ({ id, estado, porcentaje }) => apuntarLectura(id, { ...estado, pc: porcentaje, letra: tamTexto() }),
    alCerrar: () => { const b = ficha.open && ficha.querySelector('.leer-aqui span'), d = documentos.get(ficha.dataset.id); if (b && d) verFicha(d.f); },
  })));
  const epubEs = (u) => /\.epub($|[?#])/i.test(u);
  async function verDocumento(resto) {
    const [id, p] = resto.split('/'), d = documentos.get(id);
    if (!d) { lector.close(); return; }
    const l = lenguaDe(d), epub = p === 'epub' && d.epub[l], clave = `${id}-${l}${epub ? '-epub' : ''}`, nombre = d.f.querySelector('strong').textContent, archivo = deAqui(epub || d.archivos[l]);
    const [, autoria, fecha] = d.cita.replaceAll('*', '').match(/^(.+?) \((\d{4})/) || [];
    if (abierto === clave) { (await elLector)?.ir(+p); return; }
    abierto = clave; window.contarRecurso(id, nombre);
    const aviso = (...que) => { const b = el('button', { type: 'button', class: 'cerrar', 'aria-label': T('cerrar') }); b.innerHTML = icono('cerrar'); b.onclick = () => lector.close(); lector.replaceChildren(b, el('p', { role: 'status', id: 'lector-titulo' }, ...que)); };
    aviso(T('lec_abriendo'));
    const todas = lecturas(), antes = todas[clave];
    try {
      const x = await traerLector(); if (abierto !== clave) return;
      x.ponerIdioma(LANG);
      await x.abrir({ id: clave, archivo, titulo: nombre, lengua: l, datos: d.paginas[l] && !epub ? datosDe(id, l) : null,
        autoria, fecha, licencia: d.licencia && { texto: d.licencia, url: `https://creativecommons.org/licenses/${LICENCIAS[d.licencia]}/deed.${LANG}` }, enlace: enlace(`documento/${id}${epub ? '/epub' : ''}`),
        estado: { ...(antes || { m: Object.values(todas).at(-1)?.m }), ...(epubEs(archivo) && conSuTamano(antes)) }, destino: +p || null, buscar: loBuscado });
    } catch {
      elLector = null; if (abierto === clave) aviso(T('lec_no_abre') + ' ', el('a', { href: archivo, target: '_blank', rel: 'noopener' }, T('lec_fuera')));
    }
  }
  lector.addEventListener('close', () => { abierto = ''; loBuscado = ''; });

  // El buzón (ADR 25): lo escrito va a enviar.php, en el hosting de bilateria.org, que se lo pasa al autor por Telegram. Lo que
  // no se ha enviado sigue en la hoja mientras la página está abierta, aunque se cierre; no se guarda en el navegador
  const BUZON = 'https://bilateria.org/app/ies-bilateria/buzon/enviar.php';
  const buzon = $('#buzon'), hojaBuzon = buzon.querySelector('form'), enviado = buzon.querySelector('.enviado'), avisoBuzon = buzon.querySelector('.aviso-buzon');
  let sobreRecurso = null, enviando = false;
  function ponerSobre(f) {
    sobreRecurso = f || null;
    hojaBuzon.querySelector('.sobre-recurso').hidden = !f;
    hojaBuzon.querySelector('.sobre-recurso b').textContent = f ? f.querySelector('strong').textContent : '';
  }
  const escribirOtro = () => { enviado.hidden = true; hojaBuzon.hidden = false; buzon.classList.remove('echada'); };
  function verBuzon(id) {
    if (!enviando) { escribirOtro(); avisoBuzon.textContent = ''; ponerSobre(fichas.find((f) => f.dataset.id === id)); }
    $('#buzon-titulo').focus({ preventScroll: true });
  }
  hojaBuzon.querySelector('.sobre-recurso button').onclick = () => { ponerSobre(null); hojaBuzon.m.focus(); };
  buzon.querySelector('.otro-buzon').onclick = () => { escribirOtro(); ponerSobre(null); hojaBuzon.m.focus(); };
  hojaBuzon.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (enviando) return;
    if (!hojaBuzon.m.value.trim()) { hojaBuzon.m.value = ''; hojaBuzon.reportValidity(); return; }
    const boton = hojaBuzon.querySelector('.enviar-buzon'), contacto = hojaBuzon.c.value.trim();
    enviando = true; boton.setAttribute('aria-disabled', 'true'); boton.textContent = T('buzon_enviando'); avisoBuzon.textContent = '';
    let estado = 0;
    try {
      estado = (await fetch(BUZON, { method: 'POST', signal: AbortSignal.timeout(25000), body: new URLSearchParams({ m: hojaBuzon.m.value, c: contacto, l: LANG, apodo: hojaBuzon.apodo.value,
        ...(sobreRecurso && { r: sobreRecurso.dataset.id, tr: sobreRecurso.querySelector('strong').textContent }) }) })).status;
    } catch { /* sin conexión o sin respuesta */ }
    enviando = false; boton.removeAttribute('aria-disabled'); boton.textContent = T('enviar');
    if (estado !== 200) { avisoBuzon.textContent = T(estado === 429 ? 'buzon_lleno' : 'buzon_error'); return; }
    hojaBuzon.m.value = '';
    hojaBuzon.hidden = true; enviado.hidden = false; buzon.classList.add('echada');
    enviado.querySelector('p').textContent = contacto ? T('buzon_gracias', contacto) : T('buzon_sin');
    enviado.querySelector('h3').focus({ preventScroll: true });
  });

  // El diario: la portada con los titulares o una noticia
  // Al volver de una noticia o un artículo, la lista se ve donde se había dejado
  let bajadoDiario = 0, bajadoBlog = 0;
  const alDiario = $('#diario .al-blog'), portadaDelDiario = alDiario?.href || 'https://diarioiaeducativa.github.io/';
  function verDiario(id) {
    const hoja = $('.hoja-diario'), noticia = id && document.getElementById('noticia-' + id), portadaDiario = $('.portada-diario');
    if (noticia && !portadaDiario.hidden) bajadoDiario = hoja.scrollTop;
    const volviendo = !noticia && portadaDiario.hidden;
    portadaDiario.hidden = Boolean(noticia);
    // «Leer en el diario» lleva a la noticia que se está leyendo o, si no hay ninguna, a la portada del Diario
    if (alDiario) alDiario.href = noticia ? noticia.querySelector('.en-el-diario a').href : portadaDelDiario;
    for (const n of hoja.querySelectorAll('.noticia')) n.hidden = n !== noticia;
    hoja.scrollTop = volviendo ? bajadoDiario : 0;
    (noticia ? noticia.querySelector('h3') : $('#diario-titulo')).focus({ preventScroll: true });
  }

  // El tablón: las hojas de los últimos artículos y la lista de todos, por años; o un artículo
  const corcho = $('#tablon .corcho'), lectura = $('#tablon .lectura'), archivo = $('#tablon .archivo');
  // Un artículo en una lista del tablón: su miniatura, su título y su fecha
  const itemBlog = (a) => el('li', { lang: 'es' }, el('a', { href: '#blog/' + a.slug },
    a.miniatura ? el('img', { src: 'recursos/blog/miniaturas/' + a.miniatura, width: 150, height: 150, loading: 'lazy', decoding: 'async', alt: '' }) : el('span', { class: 'sin', 'aria-hidden': 'true' }, 'B'),
    el('span', {}, el('strong', {}, a.titulo), el('time', { datetime: a.fecha, lang: LANG, 'data-f': 'larga' }, fechaLarga(a.fecha)))), compartirArticulo(a));
  // Las hojas de los últimos, que vienen ya en la página, también llevan el botón
  for (const li of document.querySelectorAll('#tablon .notas li')) {
    const a = articulos.find((x) => '#blog/' + x.slug === decodeURIComponent(li.querySelector('.hoja').hash));
    if (a) { const b = compartirArticulo(a); b.dataset.nombre = a.titulo; li.append(b); }
  }
  // El buscador del tablón: busca solo en el blog y deja los resultados en el mismo tablón, en lugar de las hojas y la
  // lista. Lo escrito se queda mientras la página está abierta, para volver a los resultados después de leer uno
  const qBlog = $('#q-blog'), encontrados = $('#tablon .encontrados'), hayBlog = $('#tablon .hay-en-el-blog');
  let enLista = articulos; // el orden que siguen las flechas: los resultados de la búsqueda, si la hay
  function buscarEnElBlog() {
    const texto = qBlog.value.trim(), lista = texto ? buscarArticulos(texto) : [];
    enLista = texto ? lista : articulos;
    encontrados.hidden = !texto; $('#tablon .notas').hidden = archivo.hidden = Boolean(texto);
    $('#tablon .tablon-portada > h3').hidden = Boolean(texto);
    encontrados.replaceChildren(...lista.map(itemBlog));
    hayBlog.textContent = !texto ? '' : lista.length ? T('con', T('articulos', lista.length), texto) : T('ningun_articulo', texto);
  }
  // Si se escribe mientras se lee un artículo, se vuelve a la lista con los resultados
  qBlog.addEventListener('input', () => { buscarEnElBlog(); if (!lectura.hidden) ir('blog'); else corcho.scrollTop = 0; });
  $('#tablon').addEventListener('close', () => { if (qBlog.value) { qBlog.value = ''; buscarEnElBlog(); } });
  qBlog.form.addEventListener('submit', (e) => { e.preventDefault(); qBlog.blur(); });
  qBlog.addEventListener('keydown', (e) => { if (e.key === 'Escape' && qBlog.value) { e.preventDefault(); e.stopPropagation(); qBlog.value = ''; buscarEnElBlog(); } });
  function listaDelBlog() {
    if (archivo.querySelector('ul')) return;
    const porAnyo = Map.groupBy ? Map.groupBy(articulos, (a) => a.fecha.slice(0, 4)) : articulos.reduce((m, a) => m.set(a.fecha.slice(0, 4), [...(m.get(a.fecha.slice(0, 4)) || []), a]), new Map());
    archivo.firstElementChild.append(` (${articulos.length})`);
    for (const [anyo, lista] of porAnyo) archivo.append(el('h4', {}, anyo), el('ul', {}, ...lista.map(itemBlog)));
  }
  // Las mismas piezas que pone construir.mjs en las noticias del diario
  const escH = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const FLECHA = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  // que: la clave del rótulo (articulo)
  const flechaHtml = (destino, que, cual, d, rel) => destino ? `<a class="flecha" href="${escH(destino[0])}" rel="${rel}" title="${escH(T(cual + '_' + que))}: ${escH(destino[1])}" aria-label="${escH(T(cual + '_' + que))}">${FLECHA(d)}</a>` : `<span class="flecha" aria-hidden="true">${FLECHA(d)}</span>`;
  const pasosHtml = (volver, rotulo, antes, despues, que) => `<nav class="pasos" aria-label="${escH(T('navegacion'))}"><a class="a-portada" href="${volver}">${FLECHA('m12 19-7-7 7-7M19 12H5')}${escH(rotulo)}</a>` +
    `<span class="flechas">${flechaHtml(antes, que, 'ant', 'm15 18-6-6 6-6', 'prev')}${flechaHtml(despues, que, 'sig', 'm9 18 6-6-6-6', 'next')}</span></nav>`;
  const siguientesHtml = (antes, despues, que) => !antes && !despues ? '' : `<nav class="vecinas" aria-label="${escH(T('vecinas_' + que))}">` +
    (antes ? `<a class="antes" href="${escH(antes[0])}"><small>${FLECHA('m15 18-6-6 6-6')}${escH(T('ant_' + que))}</small><span lang="es">${escH(antes[1])}</span></a>` : '<span></span>') +
    (despues ? `<a class="despues" href="${escH(despues[0])}"><small>${escH(T('sig_' + que))}${FLECHA('m9 18 6-6-6-6')}</small><span lang="es">${escH(despues[1])}</span></a>` : '') + '</nav>';
  // Con las flechas del teclado, al anterior y al siguiente
  addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || /^(INPUT|TEXTAREA|SELECT|AUDIO)$/.test(e.target.tagName)) return;
    const abierta = ventanas.find(([, v]) => v.open);
    const zona = abierta && (abierta[0] === 'blog' ? lectura : $('.noticia:not([hidden])'));
    const a = zona && !zona.hidden && zona.querySelector(`.pasos a[rel="${e.key === 'ArrowLeft' ? 'prev' : 'next'}"]`);
    if (a) { e.preventDefault(); a.click(); }
  });
  const alBlog = $('#tablon .al-blog'), portadaDelBlog = alBlog.href;
  let leyendo = '';
  async function verTablon(slug) {
    const a = slug && articulos.find((x) => x.slug === slug), portadaBlog = $('#tablon .tablon-portada');
    if (a && !portadaBlog.hidden) bajadoBlog = corcho.scrollTop;
    const volviendo = !a && portadaBlog.hidden;
    portadaBlog.hidden = Boolean(a); lectura.hidden = !a;
    // «Ir al blog» lleva al artículo que se está leyendo o, si no hay ninguno, a la portada del blog
    alBlog.href = a ? a.url : portadaDelBlog;
    if (!a) { listaDelBlog(); leyendo = ''; corcho.scrollTop = volviendo ? bajadoBlog : 0; $('#tablon-titulo').focus({ preventScroll: true }); return; }
    if (leyendo === slug) return;
    leyendo = slug;
    const titulo = el('h3', { id: 'lectura-titulo', tabindex: -1, lang: 'es' }, a.titulo), cuerpo = el('div', { class: 'cuerpo-articulo', lang: 'es' }, el('p', { class: 'cargando', lang: LANG }, T('cargando')));
    // Arriba, la vuelta a la lista y las flechas al artículo anterior y al siguiente de la lista; al final, los mismos con su título
    const orden = enLista.includes(a) ? enLista : articulos, i = orden.indexOf(a), previo = orden[i - 1], proximo = orden[i + 1];
    const barra = el('div'), final = el('div');
    barra.innerHTML = pasosHtml('#blog', T('todos_articulos'), previo && ['#blog/' + previo.slug, previo.titulo], proximo && ['#blog/' + proximo.slug, proximo.titulo], 'articulo');
    barra.querySelector('.flechas').before(botonAccesible(), compartirArticulo(a));
    final.innerHTML = siguientesHtml(previo && ['#blog/' + previo.slug, previo.titulo], proximo && ['#blog/' + proximo.slug, proximo.titulo], 'articulo');
    lectura.replaceChildren(...barra.childNodes, titulo,
      el('p', { class: 'datos' }, el('time', { datetime: a.fecha }, fechaLarga(a.fecha)), ...a.etiquetas.flatMap((e) => [' · ', el('a', { href: '#blog', 'data-buscar': e, title: `${T('buscar_blog')}: ${e}`, lang: 'es' }, e)])),
      cuerpo, el('p', { class: 'en-el-blog' }, el('a', { href: a.url, target: '_blank', rel: 'noopener' }, T('leer_en_blog'))), ...final.childNodes);
    corcho.scrollTop = 0; titulo.focus({ preventScroll: true });
    document.title = `${a.titulo}. Escuela Bilateria`;
    try {
      const r = await fetch(`recursos/blog/articulos/${encodeURIComponent(slug)}.html`, { cache: 'no-cache' });
      if (!r.ok) throw new Error(r.status);
      const html = await r.text();
      if (leyendo === slug) cuerpo.innerHTML = html;
    } catch {
      if (leyendo === slug) cuerpo.replaceChildren(el('p', { lang: LANG }, T('no_carga') + ' ', el('a', { href: a.url, target: '_blank', rel: 'noopener' }, T('leelo_en_blog')), '.'));
    }
  }
  // Una etiqueta del artículo busca en la escuela: primero se cierra el tablón
  // Una categoría o etiqueta del artículo busca los artículos que la llevan, en el mismo tablón
  lectura.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-buscar]');
    if (!a) return;
    e.preventDefault(); e.stopPropagation();
    qBlog.value = a.dataset.buscar; buscarEnElBlog(); ir('blog');
  }, true);

  let antes = '', visto = HASH(), porLaPuerta = false, saleElGato = () => {};
  function pintar() {
    callarSalon();
    apagarSenal(); // en otra vista ya no señala nada
    const h = decodeURIComponent(HASH().slice(1));
    const t = temas.find((x) => x.id === h.split('/')[0]);
    if (h.startsWith('ser/')) Object.assign(sorteo, { aula: aulaDelSer(h.slice(4)) || '', sale: true });
    else if (t?.id !== sorteo.aula) sorteo.aula = '';
    const ids = h.startsWith('apps=') ? h.slice(5).split(',') : [];
    const texto = h.startsWith('buscar=') ? h.slice(7) : '';
    const dentro = Boolean(t || texto || ids.length || ['todas', 'nuevas', 'azar', 'creditos', 'autor'].includes(h) || h.startsWith('todas/'));
    portada.hidden = cesped.hidden = dentro; vista.hidden = !dentro; document.body.classList.toggle('dentro', dentro); $('header').classList.toggle('buscando', HASH().startsWith('#buscar='));
    if (document.activeElement !== q) q.value = texto;
    if (t) verTema(t);
    else if (h.split('/')[0] === 'todas') verVestibulo();
    else if (h === 'nuevas') verNuevos();
    else if (h === 'azar') verAzar();
    else if (h === 'creditos') verCreditos();
    else if (h === 'autor') verAutor();
    else if (ids.length) {
      const r = ids.map((id) => fichas.find((f) => f.dataset.id === id)).filter(Boolean);
      verLista(r.length ? T('seleccion', cuantas(r.length)) : T('ya_no_estan'), r);
    } else if (texto) verBusqueda(texto);
    else { document.title = T('titulo_pagina'); contenido.replaceChildren(); } // vacía: la cabecera se pinta según la sala que haya, aunque esté oculta
    antes = h;
    if (ventanaDe(h)) abrirVentana(h);
    if (porLaPuerta && !dentro) saleElGato();
    porLaPuerta = false;
  }

  // Al entrar en un aula o salir de ella, el dibujo crece o vuelve a su sitio
  function cambiar() {
    ponerDireccion(); visto = HASH();
    contarVista();
    const h = decodeURIComponent(HASH().slice(1));
    // El tablón y el diario se abren, cambian y se cierran sobre lo que se estaba viendo, sin más cambios
    for (const [id, ventana] of ventanas) if (ventana.open && ventanaDe(h)?.[0] !== id) ventana.close();
    if (ventanaDe(h)) { abrirVentana(h); return; }
    if (h === antes || (ficha.open && ficha.dataset.id && h.endsWith('/' + ficha.dataset.id))) return;
    if (ventanaDe(antes) && !h) { pintar(); return; }
    // En el salón de actos, otro vídeo: cambia lo que se proyecta y la sala se queda como está
    if (h.split('/')[0] === 'salon' && antes.split('/')[0] === 'salon' && contenido.querySelector('.sala-actos')) { antes = h; proyectar(h, true); return; }
    callarSalon(); // al salir de él, enseguida, sin esperar a que cambie la vista
    // Dentro de la misma aula (un apartado, una ficha, un relacionado), solo se va allí: el aula no se vuelve a pintar
    if ((h.startsWith('todas/') || temas.some((x) => x.id === h.split('/')[0])) && h.split('/')[0] === antes.split('/')[0] && contenido.querySelector('.escena')) { antes = h; irAlApartado(); return; }
    // Mientras se escribe, la página no se mueve; una etiqueta que busca lleva arriba, a los resultados
    const buscando = h.startsWith('buscar=') && document.activeElement === q;
    const aula = document.getElementById('aula-' + h.split('/')[0]) || document.getElementById('aula-' + antes.split('/')[0]);
    const dibujo = aula && aula.querySelector('svg');
    const despues = () => { if (!buscando) { if (irAlApartado()) return; scrollTo(0, 0); const r = $('#rotulo'); if (r && !vista.hidden && document.activeElement !== q) r.focus({ preventScroll: true }); } };
    if (buscando || !document.startViewTransition || quieto()) { pintar(); despues(); return; }
    const nombrar = (si) => { if (dibujo) dibujo.style.viewTransitionName = si && !portada.hidden ? 'aula' : ''; };
    nombrar(true);
    const tr = document.startViewTransition(() => { nombrar(false); pintar(); despues(); nombrar(true); });
    tr.ready.catch(() => {}); // si se va a otro sitio antes de que empiece, el navegador la salta: no es un fallo
    tr.finished.finally(() => nombrar(false));
  }
  addEventListener('hashchange', cambiar);
  // Atrás y adelante, entre direcciones distintas, no siempre avisan con hashchange
  addEventListener('popstate', () => setTimeout(() => { if (HASH() !== visto) avisarCambio(); }));

  // #mates/funciones: el aula, en ese apartado. #mates/funciones/id (o #tema/id, si el aula no tiene apartados): además,
  // la ficha de ese recurso, ampliada; al cerrarla se está en el aula, a su altura (ADR 12 y 19). Las etiquetas de aula
  // («También en», «Está en») llevan a la ficha en esa aula sin ampliarla: quien las pulsa quiere ver dónde está
  let soloLlevar = '';
  // y, si se pulsan en la ficha ampliada, se cierra
  document.addEventListener('click', (e) => {
    const a = e.target.closest('.donde a');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    soloLlevar = a.getAttribute('href');
    if (!ficha.open) return;
    // Abierta pulsándola, la dirección ya es la de la ficha, pero debajo está lo que se veía antes
    if (history.state?.ficha) { e.preventDefault(); ficha.dataset.id = ''; ficha.close(); history.replaceState(null, '', DIR(soloLlevar)); cambiar(); return; }
    if (soloLlevar === HASH()) { e.preventDefault(); irAlApartado(); } // ya se está en esa aula
    else ficha.dataset.id = ''; // al cerrarse no cambia la dirección: lo hace el enlace
    ficha.close();
  });
  function irAlApartado() {
    const [tid, uno, dos] = decodeURIComponent(HASH().slice(1)).split('/');
    const [id, ficha] = temas.find((x) => x.id === tid)?.apartados ? [uno, dos] : ['', uno];
    const r = id && !vista.hidden && document.getElementById('apartado-' + id);
    const f = ficha && !vista.hidden && ((r && r.nextElementSibling) || contenido).querySelector(`.app[data-id="${CSS.escape(ficha)}"]`);
    if (!r && !f) return false;
    if (r) {
      elegido = id; marcar();
      r.scrollIntoView({ behavior: 'instant' });
      if (!f) { r.classList.add('destacado'); r.addEventListener('animationend', () => r.classList.remove('destacado'), { once: true }); }
    }
    if (f) {
      f.scrollIntoView({ block: 'center', behavior: 'instant' });
      f.querySelector('.abrir')?.focus({ preventScroll: true });
      const llevar = decodeURIComponent(soloLlevar.slice(1)) === decodeURIComponent(HASH().slice(1));
      soloLlevar = '';
      if (llevar) senalar(f); else verFicha(f);
    }
    return true;
  }

  let volverA = '';
  q.addEventListener('input', () => {
    const v = q.value.trim();
    const h = HASH();
    if (!h.startsWith('#buscar=')) volverA = h;
    if (v.length >= 2) { const n = '#buscar=' + encodeURIComponent(v); if (h.startsWith('#buscar=')) { history.replaceState(null, '', n); pintar(); } else irA(n); }
    else if (!v && h.startsWith('#buscar=')) irA(volverA || '#');
  });
  q.addEventListener('keydown', (e) => { if (e.key === 'Escape') { q.value = ''; q.dispatchEvent(new Event('input')); } });
  $('#buscador').addEventListener('submit', (e) => { e.preventDefault(); q.blur(); });

  const raiz = document.documentElement;
  // En el cielo está el sol con el tema claro y la luna con el oscuro; la nube dice adonde lleva (los dibujos, en estilos.css)
  const ponTema = (t) => {
    raiz.dataset.tema = t;
    const rotulo = t === 'oscuro' ? T('ver_dia') : T('ver_noche');
    $('#tema').setAttribute('aria-label', rotulo); $('#tema').title = rotulo;
    $('#tema .nube > span').textContent = rotulo;
    if (instalada) {
      let m = $('meta[name=theme-color]'); // la barra de la ventana, del color del cielo
      if (!m) { m = el('meta', { name: 'theme-color' }); document.head.append(m); }
      const sala = $('.sala-actos'); // en el salón, del color del techo
      m.content = t === 'oscuro' ? (sala ? '#2b0a14' : '#0a1230') : sala ? '#551226' : '#8fd0ef';
    }
  };
  // Instalada como aplicación (ADR 22), guarda una copia para abrirse sin conexión; en el navegador no se guarda nada
  const instalada = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  if (instalada && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js', { scope: '/index.html' }).catch(() => {});
  if (instalada) addEventListener('hashchange', () => setTimeout(() => ponTema(raiz.dataset.tema), 100));
  ponTema(raiz.dataset.tema);
  $('#tema').addEventListener('click', () => ponTema(raiz.dataset.tema === 'oscuro' ? 'claro' : 'oscuro'));
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => ponTema(e.matches ? 'oscuro' : 'claro'));

  // La valla: los avisos de Juanjo que no han caducado (la fecha es inclusive) alternan con las novedades, de modo que sus
  // avisos ocupan la mitad del tiempo (si hay varios, se reparten esa mitad); sin avisos, solo las novedades. Se para con el ratón encima o el foco dentro, con la pestaña oculta y si se piden menos animaciones
  const valla = $('#valla');
  if (valla) {
    const hoy = new Date().toLocaleDateString('sv'), todos = [...valla.querySelectorAll('.avisos li')];
    const suyos = todos.filter((li) => li.classList.contains('suyo') && (!li.dataset.hasta || li.dataset.hasta >= hoy));
    const otros = todos.filter((li) => !li.classList.contains('suyo'));
    for (const li of todos) if (!suyos.includes(li) && !otros.includes(li)) li.remove();
    const lista = !suyos.length ? otros : !otros.length ? suyos
      : Array.from({ length: Math.max(suyos.length, otros.length) }, (_, i) => [suyos[i % suyos.length], otros[i % otros.length]]).flat();
    let n = 0, quieta = false;
    lista[0]?.classList.add('actual');
    const calma = CALMA;
    for (const ev of ['mouseenter', 'focusin']) valla.addEventListener(ev, () => { quieta = true; });
    for (const ev of ['mouseleave', 'focusout']) valla.addEventListener(ev, () => { quieta = false; });
    // Cada aviso está de 6 a 9 segundos, sin intervalo fijo
    const siguiente = () => {
      setTimeout(() => {
        siguiente();
        if (calma.matches || document.hidden || quieta || lista.length < 2) return;
        lista[n].classList.remove('actual'); n = (n + 1) % lista.length; lista[n].classList.add('actual');
      }, 6000 + Math.random() * 3000);
    };
    siguiente();
  }

  // El buzón: en tableta y móvil está en la fila de la puerta, que cambia de altura con el ancho
  const enPuerta = $('.buzon-fachada'), puertaHueco = $('.hueco.puerta');
  if (enPuerta && puertaHueco) {
    const colocar = () => { enPuerta.style.setProperty('--fila-puerta', puertaHueco.offsetTop + 'px'); enPuerta.style.setProperty('--pie-puerta', puertaHueco.offsetTop + puertaHueco.offsetHeight + 'px'); };
    new ResizeObserver(colocar).observe(puertaHueco.parentElement);
    colocar();
  }

  // El gato del tejado: al pulsarlo, y por su cuenta cada minuto o dos, anda hasta otro sitio del tejado (en % de su ancho)
  // y allí se sienta y mueve la cola. Solo se para donde no tiene encima un cartel ni el campanario, que se mira en cada
  // pantalla; al pasar por debajo de un cartel, queda detrás. Se recuerda dónde se quedó. Con menos animaciones, aparece allí
  // Al volver a la escuela desde dentro, sale de dentro de la torre de la campana: se le ve por el hueco, pasa por detrás de la campana y por delante de la pared, y se sienta a un lado, al azar
  const gato = $('.tejado .gato'), torre = $('.tejado .torre'), delante = $('.tejado .delante');
  if (gato) {
    const SITIOS = Array.from({ length: 93 }, (_, i) => 4 + i), quieto = CALMA;
    const libres = () => {
      const t = gato.parentElement.getBoundingClientRect(), { width: w, height: h } = gato.getBoundingClientRect();
      const tapan = [...document.querySelectorAll('.edificio > .letrero, .tejado .campana')].map((n) => n.getBoundingClientRect())
        .filter((r) => r.width && r.bottom > t.top - h && r.top < t.top + 4);
      return SITIOS.filter((s) => { const x = t.left + s / 100 * t.width, a = x - w / 2 - 2, b = x + w / 2 + 2;
        return a > t.left + 24 && b < t.right - 24 && tapan.every((r) => b < r.left || a > r.right); });
    };
    // sin sitio guardado, se queda donde lo pone la hoja de estilos, a la izquierda de la antena
    const guardado = Number(localStorage.getItem('bilateria-gato')); let aqui, anda = false;
    if (SITIOS.includes(guardado)) {
      const L = libres(); aqui = L.includes(guardado) ? guardado : L.sort((x, y) => Math.abs(x - guardado) - Math.abs(y - guardado))[0] ?? guardado;
      gato.style.left = aqui + '%';
    } else {
      // donde lo pone la hoja de estilos, salvo que allí lo tape algo (en el móvil, el letrero del blog): entonces, al sitio libre más cercano
      const t = gato.parentElement.getBoundingClientRect(), g = gato.getBoundingClientRect(), L = libres();
      aqui = (g.left + g.width / 2 - t.left) / t.width * 100;
      if (!L.some((x) => Math.abs(x - aqui) <= 2) && L.length) { aqui = L.sort((x, y) => Math.abs(x - aqui) - Math.abs(y - aqui))[0]; gato.style.left = aqui + '%'; }
    }
    gato.classList.toggle('sin-sitio', !libres().length);
    gato.classList.add('colocado');
    // si al cambiar el ancho de la ventana algo le queda encima, pasa al sitio libre más cercano
    let tRes;
    addEventListener('resize', () => { clearTimeout(tRes); tRes = setTimeout(() => {
      if (anda) return; const L = libres();
      // sin sitio fijado, está donde lo pone la hoja de estilos, que depende del ancho
      if (!gato.style.left) { const t = gato.parentElement.getBoundingClientRect(), g = gato.getBoundingClientRect(); aqui = (g.left + g.width / 2 - t.left) / t.width * 100; }
      if (L.length && !L.some((x) => Math.abs(x - aqui) <= 2)) { aqui = L.sort((x, y) => Math.abs(x - aqui) - Math.abs(y - aqui))[0]; gato.style.left = aqui + '%'; }
      gato.classList.toggle('sin-sitio', !L.length);
    }, 150); });
    const andar = () => {
      if (anda) return;
      // al menos a 40 px; si el hueco libre es estrecho (en tableta), a cualquier otro sitio libre
      const ancho = gato.parentElement.clientWidth, L = libres().filter((s) => s !== aqui), lejos = L.filter((s) => Math.abs(s - aqui) / 100 * ancho >= 40);
      const otros = lejos.length ? lejos : L;
      if (!otros.length) return;
      const a = otros[Math.floor(Math.random() * otros.length)];
      sinNombre();
      try { localStorage.setItem('bilateria-gato', a); } catch { /* vale para esta visita */ }
      camina(a);
    };
    const sentado = () => { anda = false; delante.classList.remove('sale-izquierda', 'sale-derecha'); };
    const deGolpe = () => { pararPostura(gato); gato.classList.remove('anda'); gato.classList.add('mueve'); sentado(); };
    gato.addEventListener('transitionend', () => seSienta(gato, sentado));
    gato.addEventListener('transitioncancel', deGolpe); // se ha entrado en un aula mientras andaba
    const camina = (a, deLaTorre) => {
      const izq = a < aqui, px = Math.abs(a - aqui) / 100 * gato.parentElement.clientWidth;
      aqui = a;
      if (quieto.matches || !px) { haciaDonde(gato, izq); gato.style.left = a + '%'; deGolpe(); return; }
      anda = true;
      const echaAAndar = () => {
        if (!gato.getClientRects().length) { gato.style.left = a + '%'; deGolpe(); return; } // se ha entrado en un aula mientras se levantaba
        haciaDonde(gato, izq);
        gato.classList.remove('mueve');
        gato.classList.add('anda');
        gato.style.transitionDuration = (px / 70).toFixed(2) + 's';
        gato.style.left = a + '%';
        frena(gato, px / 70);
      };
      if (deLaTorre) { pararPostura(gato); echaAAndar(); } else seLevanta(gato, gato, izq, echaAAndar);
    };
    saleElGato = () => {
      const t = gato.parentElement.getBoundingClientRect(), c = torre.getBoundingClientRect(), L = libres();
      if (!c.width || !L.length) return;
      const centro = (c.left + c.width / 2 - t.left) / t.width * 100, lejos = (s) => Math.abs(s - centro) / 100 * t.width;
      // el sitio libre pegado a la torre por cada lado; si en uno lo tapa un cartel, el otro
      const lados = [L.filter((s) => s < centro).pop(), L.find((s) => s > centro)].filter((s) => s !== undefined && lejos(s) < c.width / 2 + gato.clientWidth * 1.5);
      const a = lados[Math.floor(Math.random() * lados.length)] ?? L.reduce((x, y) => (lejos(y) < lejos(x) ? y : x));
      try { localStorage.setItem('bilateria-gato', a); } catch { /* vale para esta visita */ }
      gato.classList.remove('sin-sitio');
      if (quieto.matches) { camina(a); return; }
      // empieza a andar dentro, desde el otro lado del hueco, cuando la fachada ya está en su sitio
      anda = true; aqui = centro - Math.sign(a - centro) * (c.width * .26 - gato.clientWidth * .34) / t.width * 100; delante.classList.add(a < centro ? 'sale-izquierda' : 'sale-derecha');
      gato.style.transitionDuration = '0s'; gato.style.left = aqui + '%'; gato.style.visibility = 'hidden'; gato.getBoundingClientRect();
      setTimeout(() => { gato.style.visibility = ''; camina(a, true); }, 420);
    };
    gato.addEventListener('click', andar);
    // Con el ratón encima, su nombre en un rótulo, mientras está sentado
    const nombre = el('span', { class: 'nombre-gato', 'aria-hidden': 'true' }, 'Schrödinger'), sinNombre = () => nombre.remove();
    gato.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || anda) return;
      const casa = $('.edificio'); casa.append(nombre);
      const c = casa.getBoundingClientRect(), g = gato.getBoundingClientRect();
      nombre.style.left = g.left + g.width / 2 - c.left + 'px'; nombre.style.top = g.top - c.top - 5 + 'px';
    });
    for (const x of ['pointerleave', 'click']) gato.addEventListener(x, sinNombre);
    const porSuCuenta = () => setTimeout(() => { if (!document.hidden) andar(); porSuCuenta(); }, 50000 + Math.random() * 50000);
    porSuCuenta();
  }

  // El idioma. Los textos fijos de la página (data-k, data-kh y data-ka) se guardan al abrirla: son los del castellano
  const originales = new Map();
  const nodosFijos = () => [...document.querySelectorAll('[data-k], [data-kh], [data-ka]'), ...(creditos.isConnected ? [] : [creditos]), ...(autor.isConnected ? [] : [...autor.querySelectorAll('[data-kh]')])];
  for (const n of nodosFijos()) originales.set(n, { k: n.textContent, kh: n.innerHTML, ka: Object.fromEntries((n.dataset.ka || '').split(';').filter(Boolean).map((x) => { const at = x.split(':')[0]; return [at, n.getAttribute(at)]; })) });
  const idiomas = JSON.parse($('#idiomas')?.textContent || '{}');
  // Los nombres y las frases de los temas y las frases de las aplicaciones en castellano, y lo que se busca de cada ficha
  const temasEs = new Map(temas.map((t) => [t.id, { nombre: t.nombre, frase: t.frase, apartados: Object.fromEntries(t.apartados || []) }]));
  const vallaEs = new Map([...document.querySelectorAll('[data-vm]')].map((n) => [n, n.textContent]));
  const fichaEs = new Map(fichas.map((f) => [f, { frase: f.querySelector(':scope > span').textContent, buscar: f.dataset.buscar, cerca: f.dataset.cerca }]));
  const descripcion = $('meta[name=description]'), descripcionEs = descripcion.content;
  function ponerIdioma() {
    const d = LANG === 'es' ? null : idiomas[LANG] || {};
    const raiz = document.documentElement;
    raiz.lang = LANG;
    for (const n of nodosFijos()) {
      const o = originales.get(n) || {}, dict = window.TEXTOS[LANG] || {}, es = LANG === 'es';
      const valor = (k) => { const v = es ? undefined : dict[k]; return typeof v === 'function' ? v(n.dataset.p) : v; };
      if (n.dataset.k) n.textContent = valor(n.dataset.k) ?? (es || !window.TEXTOS.es[n.dataset.k] ? o.k : T(n.dataset.k, n.dataset.p));
      if (n.dataset.kh) n.innerHTML = valor(n.dataset.kh) ?? o.kh;
      for (const x of (n.dataset.ka || '').split(';').filter(Boolean)) {
        const [at, k] = x.split(':'), [clave, suf] = k.split('|'), v = valor(clave);
        n.setAttribute(at, v === undefined ? o.ka[at] : v + (suf ? ': ' + n.dataset.titulo : ''));
      }
    }
    // Los temas: nombres, frases y apartados, en los datos de las vistas y en la portada
    for (const t of temas) {
      const es = temasEs.get(t.id), tr = d?.temas?.[t.id] || {};
      t.nombre = tr.nombre || es.nombre; t.frase = tr.frase || es.frase;
      if (t.apartados) t.apartados = t.apartados.map(([id]) => [id, tr.apartados?.[id] || es.apartados[id]]);
    }
    const temaPorId = new Map(temas.map((t) => [t.id, t]));
    for (const n of document.querySelectorAll('[data-tn]')) {
      const [id, ap] = n.dataset.tn.split(':'), t = temaPorId.get(id);
      n.textContent = ap ? `${t.nombre} › ${Object.fromEntries(t.apartados)[ap]}` : t.nombre;
    }
    for (const n of document.querySelectorAll('[data-tf]')) n.textContent = temaPorId.get(n.dataset.tf).frase;
    // Los avisos de la valla que Juanjo ha traducido
    for (const n of vallaEs.keys()) { const v = d?.valla?.[n.dataset.vm]; n.textContent = v || vallaEs.get(n); n.lang = v ? LANG : 'es'; }
    // Las fichas: su frase, y se encuentran también por lo traducido
    for (const f of fichas) {
      const es = fichaEs.get(f), frase = d?.apps?.[f.dataset.id] || es.frase;
      f.querySelector(':scope > span').textContent = frase;
      const extra = d ? ' ' + llano([frase, ...f.dataset.temas.split(' ').map((x) => temaPorId.get(x.split(':')[0]).nombre)].join(' ')) : '';
      f.dataset.buscar = es.buscar + extra; f.dataset.cerca = es.cerca + (d ? ' ' + llano(frase) : '');
      const c = casilla(f);
      c.setAttribute('aria-label', T('elegir', c.dataset.nombre));
    }
    for (const b of document.querySelectorAll('#diario .noticia .compartir, #tablon .notas .compartir')) { b.setAttribute('aria-label', T('compartir_que', b.dataset.nombre)); b.title = T('compartir'); }
    // Los textos que pone la hoja de estilos
    raiz.style.setProperty('--t-tambien', JSON.stringify(T('tambien_en'))); raiz.style.setProperty('--t-compartir', JSON.stringify(T('compartir')));
    // Las fechas
    for (const n of document.querySelectorAll('time[data-f]')) if (n.dateTime) n.textContent = fechaEn(n.dateTime, n.dataset.f);
    bCompartir.textContent = T('compartir'); bSalir.textContent = T('salir'); contar();
    ponTema(raiz.dataset.tema);
    for (const a of document.querySelectorAll('footer a:not([href^="#"])')) { a.target = '_blank'; a.rel = 'noopener'; }
    if (!suya) descripcion.content = LANG === 'es' ? descripcionEs : `${T('subtitulo')}. ${T('recursos', descripcionEs.match(/\d+/)[0])}.`;
    $('#idioma-codigo').textContent = LANG.toUpperCase(); bIdioma.setAttribute('aria-label', `${T('idioma_t')}: ${LENGUAS.find(([l]) => l === LANG)[1]}, ${LANG.toUpperCase()}`);
  }
  function cambiarIdioma(l) {
    LANG = l;
    // El elegido va en la dirección, para que se mantenga al recargar; no se guarda en el navegador
    const u = new URL(location.href);
    if (aulaDe()) u.pathname = `/${LANG}/${aulaDe()}/`; else u.searchParams.set('lang', LANG);
    $('base').href = (conRutas ? '/' : location.pathname) + '?lang=' + LANG;
    history.replaceState(history.state, '', u); contarVista();
    ponerIdioma();
    // La lista del blog y el artículo abierto se rehacen con los textos nuevos
    archivo.querySelectorAll('h4, ul').forEach((n) => n.remove()); leyendo = '';
    if (qBlog.value) buscarEnElBlog();
    const h = decodeURIComponent(HASH().slice(1));
    antes = '\u0000'; pintar();
    if (!ventanaDe(h) && !vista.hidden) irAlApartado();
  }
  ponerIdioma();
  document.documentElement.classList.remove('traduciendo');
  ponerDireccion(); visto = HASH();
  pintar();
  // (en /es/mates/ la escuela llega cuando la página ya está cargada)
  if (HASH().includes('/')) { const va = () => setTimeout(irAlApartado, 60); if (document.readyState === 'complete') va(); else addEventListener('load', va); }
  // En las páginas de las aulas, las fichas de las demás y las noticias del Diario, que no se ven, se apartan hasta que alguien usa
  // la página: con ellas, las 70 llevarían casi el mismo texto y los buscadores podrían tomarlas por copias (ADR 26)
  if (suya) {
    const USOS = ['pointerdown', 'pointermove', 'touchstart', 'keydown', 'focusin', 'wheel', 'change', 'hashchange', 'popstate'];
    const apartados = ['#fichas', '.hoja-diario'].map($).filter(Boolean).map((n) => { const sitio = document.createComment(''); n.replaceWith(sitio); return [n, sitio]; });
    const devolver = () => { for (const u of USOS) removeEventListener(u, devolver, true); for (const [n, sitio] of apartados) sitio.replaceWith(n); };
    for (const u of USOS) addEventListener(u, devolver, true);
  }

  // El contador (ADR 13; la cuenta, en la plantilla): cada vista suma con una ruta que es su dirección sin el # y un
  // título en castellano. Las búsquedas suman todas juntas, sin las palabras, y las selecciones también
  const VISTAS = { blog: 'Tablón del blog', buzon: 'Buzón', hormiguero: 'Hormiguero', cipres: 'Ciprés', pino: 'Pino piñonero', diario: 'Diario de IA Educativa', todas: 'Toda la escuela', autor: 'Sobre el autor', nuevas: 'Últimos recursos', azar: 'Al azar', creditos: 'Créditos' };
  function contarVista() {
    const h = decodeURIComponent(HASH().slice(1)), [id, resto] = h.split('/');
    if (!h) window.contarVisita('/', 'Portada');
    // Cada aula, con su dirección: /es/mates
    else if (aulaDe()) window.contarVisita(`/${LANG}/${id}`, `${temasEs.get(id).nombre} (${{ es: 'castellano', ca: 'catalán', gl: 'gallego', eu: 'euskera', en: 'inglés' }[LANG]})`);
    else if (temasEs.has(id)) window.contarVisita('/' + id, temasEs.get(id).nombre);
    else if (id === 'blog' && resto) window.contarVisita('/blog/' + resto, articulos.find((a) => a.slug === resto)?.titulo || resto);
    else if (id === 'ser' && NOMBRES_SERES.es[resto]) window.contarVisita('/ser/' + resto, NOMBRES_SERES.es[resto]);
    else if (VISTAS[id]) window.contarVisita('/' + id, VISTAS[id]);
    else if (h.startsWith('buscar=')) window.contarVisita('/buscar', 'Búsquedas');
    else if (h.startsWith('apps=')) window.contarVisita('/seleccion', 'Selección de recursos');
  }
  contarVista(); // después, en cada cambio de vista (cambiar(), también al abrir el tablón y el Diario, que no cambian el hash)
  // Un recurso se abre desde su ficha ampliada o, con Ctrl o la rueda, desde la del aula; los documentos del lector los
  // cuenta verDocumento (los «Relacionado» llevan a la ficha del otro, dentro de la página); no cuando se
  // están eligiendo varios (lo impide ese modo con preventDefault)
  const abrirRecurso = (e) => {
    if (e.defaultPrevented || (e.type === 'auxclick' && e.button !== 1)) return;
    const a = e.target.closest?.('a'), f = a?.matches('.abrir') ? a.closest('.app[data-id]') : a?.matches('#ficha .ficha-botones a[target=_blank]') && fichas.find((x) => x.dataset.id === ficha.dataset.id);
    if (f) window.contarRecurso(f.dataset.id, f.querySelector('strong')?.textContent || '');
    else if (a && /^https?:$/.test(a.protocol) && a.host !== location.host) window.contarSalida(); // el blog, un grupo, Amazon… (ADR 44)
  };
  addEventListener('click', abrirRecurso);
  addEventListener('auxclick', abrirRecurso);
  // Al volver a la escuela con «Todas las aulas» o con su nombre, el gato sale de la torre, como por la puerta (ADR 15)
  document.addEventListener('click', (e) => {
    if (!e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.button && !$('#vista').hidden && e.target.closest('.volver, header h1 a')) porLaPuerta = true;
  });
  // Los enlaces de dentro cambian de dirección sin recargar. Va lo último: antes, lo que cada enlace tenga que hacer (ADR 26)
  document.addEventListener('click', (e) => {
    const a = !e.defaultPrevented && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.button && e.target.closest('a[href^="#"]:not([target=_blank])');
    if (a) { e.preventDefault(); irA(a.getAttribute('href')); }
  });
})();
