// SPDX-License-Identifier: AGPL-3.0-or-later
// Las fiestas de la portada (ADR 36): la nieve de Navidad, que se posa en lo que hay dibujado, y los fuegos artificiales de Fin de
// Año. Solo se descarga en sus días (lo decide web.js), que se miran con el reloj de quien visita la escuela.
'use strict';
(() => {
  const raiz = document.documentElement, $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const quieto = matchMedia('(prefers-reduced-motion: reduce)');
  const calma = () => quieto.matches || Boolean(raiz.dataset.calma), noche = () => raiz.dataset.tema === 'oscuro';
  const fiesta = window.FIESTA, portada = $('#portada'), cesped = $('.cesped');
  if (!portada || !cesped || raiz.dataset.fiesta) return;
  raiz.dataset.fiesta = fiesta.tipo;
  const azar = (a, b) => a + Math.random() * (b - a);
  const lienzo = (clase) => { const c = document.createElement('canvas'); c.className = 'fiesta ' + clase; c.setAttribute('aria-hidden', 'true'); document.body.append(c); return c; };
  const enPagina = (n) => { const r = n.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height }; };
  const seVe = () => !portada.hidden && !document.hidden;
  let W = 0, H = 0, escala = 1;
  const medir = (...cs) => {
    W = raiz.clientWidth; const r = enPagina(cesped); H = Math.round(r.y + r.h); escala = Math.min(devicePixelRatio || 1, H > 1600 ? 1.5 : 2);
    for (const c of cs) { c.width = Math.round(W * escala); c.height = Math.round(H * escala); c.style.width = W + 'px'; c.style.height = H + 'px'; }
  };
  // Llama a pinta(segundos) en cada cuadro mientras se ve la portada y no se pide menos movimiento
  const bucle = (pinta, alParar) => {
    let antes = 0, vivo = false;
    const paso = (t) => {
      if (!seVe() || calma()) { vivo = false; alParar(); return; }
      pinta(Math.min(.05, (t - antes) / 1000 || 0)); antes = t; requestAnimationFrame(paso);
    };
    const arranca = () => { if (!vivo && seVe() && !calma()) { vivo = true; antes = performance.now(); requestAnimationFrame(paso); } };
    setInterval(arranca, 600); arranca();
  };
  // Al cambiar el tamaño, el idioma o la letra se vuelve a medir, cuando ya se ha asentado
  const alCambiar = (f) => { let t; const o = new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (!portada.hidden) f(); }, 150); }); for (const n of [portada, $('.edificio'), $('.valla'), $('.quiosco')]) if (n) o.observe(n); };

  function nieve() {
    const PASO = 3, posada = lienzo('posada'), copos = lienzo('copos'), P = posada.getContext('2d'), C = copos.getContext('2d');
    let sitios = [], lista = [], cambio = true, reloj = 0, vuelta = 0;
    // El perfil de arriba de un dibujo, columna a columna: se pinta aparte y se busca dónde empieza
    const perfil = async (svg) => {
      const r = enPagina(svg), w = Math.round(r.w), h = Math.round(r.h); if (!w || !h) return null;
      const s = svg.cloneNode(true); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('width', w); s.setAttribute('height', h); s.removeAttribute('class');
      const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)); await img.decode();
      const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data, tope = [];
      for (let x = 0; x < w; x += PASO) { let y = 0; while (y < h && d[(y * w + x) * 4 + 3] < 128) y++; tope.push(y < h - 3 ? r.y + y : NaN); }
      return { x: r.x, tope };
    };
    const sitio = (x, tope, max, dibujo) => {
      const n = tope.length, cabe = tope.map((y, i) => {
        if (Number.isNaN(y)) return 0;
        // Menos nieve en lo empinado y hacia los bordes, que quedan redondeados
        const cuesta = dibujo ? Math.max(Math.abs((tope[i + 1] ?? y + 9) - y), Math.abs((tope[i - 1] ?? y + 9) - y)) / PASO : 0;
        const borde = dibujo ? 1 : Math.sqrt(Math.min(1, (Math.min(i, n - 1 - i) + .4) / 4));
        return max * borde / (1 + (cuesta || 0) ** 2 * .5) * (.86 + .14 * Math.sin((x + i * PASO) * .045) * Math.sin((x + i * PASO) * .017 + 2));
      });
      return { x, tope, cabe, max, alto: cabe.map((c) => c * .3), dibujo };
    };
    let turno = 0;
    // En pantallas anchas, bajo la hierba se ve la tierra (ADR 37): la nieve cubre solo la hierba
    const hierba = () => { const n = $('.plantas > .salon'); return n && getComputedStyle(n).position === 'absolute' ? 27 : enPagina(cesped).h; };
    const colocar = async () => {
      const yo = ++turno, nuevos = [], viejo = sitios.length ? sitios.reduce((a, s) => a + s.alto.reduce((b, h) => b + h, 0), 0) / Math.max(1, sitios.reduce((a, s) => a + s.cabe.reduce((b, h) => b + h, 0), 0)) : calma() ? .9 : .3;
      const recto = (n, max, dentro = 0) => { if (!n) return; const r = enPagina(n); if (r.w > 8 && r.h) nuevos.push(sitio(r.x + dentro, Array(Math.max(2, Math.round((r.w - 2 * dentro) / PASO))).fill(r.y), max)); };
      medir(posada, copos);
      recto($('.tejado'), 13, 21);
      for (const n of $$('.letrero:not(.grupos), .tablero')) recto(n, 16);
      recto($('.grupos'), 4); // encima está su lema, que se tiene que leer
      for (const n of $$('.rotulo-valla, .rotulo-quiosco, .buzon-fachada > span')) recto(n, 9);
      recto($('.cartel-autor .tabla'), 11); recto($('.cartel-autor .brazo'), 5); recto($('.toldo'), 14); if ($('.prado') && enPagina($('.prado')).h) nuevos.push(sitio(0, Array(Math.ceil(W / PASO) + 1).fill(enPagina($('.prado')).y + 2), 10)); // la hierba va de lado a lado
      const dibujos = await Promise.all($$('.arboles, .cipres-pared, .campana.torre, .dibujo-buzon').map((n) => perfil(n).catch(() => null)));
      if (yo !== turno) return;
      // La nieve de los dibujos que quedan detrás de la valla, la prensa o la escuela no se ve
      const tapan = $$('.tablero, .rotulo-valla, .quiosco, .plantas').map(enPagina), tapada = (x, y) => tapan.some((r) => x > r.x - 4 && x < r.x + r.w + 4 && y > r.y - 14 && y < r.y + r.h);
      for (const d of dibujos) if (d) nuevos.push(sitio(d.x, d.tope.map((y, i) => tapada(d.x + i * PASO, y) ? NaN : y), 15, true));
      const s = enPagina(cesped); nuevos.push({ ...sitio(0, Array(Math.ceil(W / PASO) + 1).fill(s.y + 3), 11, true), suelo: hierba() });
      for (const n of nuevos) n.alto = n.cabe.map((c) => c * viejo);
      sitios = nuevos; pintarPosada();
      const cuantos = calma() ? 0 : Math.round(Math.min(420, Math.max(110, W * Math.min(H, 1700) / 4200)));
      while (lista.length < cuantos) lista.push(copo(true)); lista.length = cuantos;
    };
    const copo = (repartido) => { const lejos = Math.random(); return { x: azar(-40, W + 20), y: repartido ? azar(-10, H) : azar(-60, -5), r: 1.6 + lejos * 3, v: 32 + lejos * 46, fase: azar(0, 6.3), vaiven: azar(6, 20), delante: Math.random() < .4 }; };
    function pintarPosada() {
      cambio = false; const n = noche(); P.setTransform(escala, 0, 0, escala, 0, 0); P.clearRect(0, 0, W, H); P.lineJoin = 'round';
      for (const s of sitios) {
        if (s.suelo) {
          // El suelo se cubre de arriba abajo, con el borde irregular
          const k = s.alto.reduce((a, h) => a + h, 0) / s.cabe.reduce((a, h) => a + h, 0);
          P.beginPath(); P.moveTo(0, s.tope[0] - s.alto[0]); s.alto.forEach((h, i) => P.lineTo(i * PASO, s.tope[i] - h));
          for (let x = W; x >= -4; x -= 4) P.lineTo(x, s.tope[0] + 4 + k * (s.suelo - 9) + 3 * Math.sin(x * .05) + 2 * Math.sin(x * .021 + 1));
          P.fillStyle = n ? '#c3cfea' : '#fff'; P.fill(); continue;
        }
        let i = 0;
        while (i < s.alto.length) {
          if (!(s.alto[i] > .35)) { i++; continue; }
          let j = i; while (j + 1 < s.alto.length && s.alto[j + 1] > .35 && Math.abs(s.tope[j + 1] - s.tope[j]) < 16) j++;
          if (j > i) {
            const x = (k) => s.x + k * PASO, abajo = (k) => s.tope[k] + (s.dibujo ? Math.min(7, s.alto[k] * .7) : 1);
            const traza = () => { P.beginPath(); P.moveTo(x(i), abajo(i)); for (let k = i; k <= j; k++) P.lineTo(x(k), s.tope[k] - s.alto[k]); for (let k = j; k >= i; k--) P.lineTo(x(k), abajo(k)); P.closePath(); };
            traza(); P.fillStyle = n ? '#d5def4' : '#fff'; P.fill();
            // Una sombra azulada al pie, para que se distinga sobre lo claro
            P.beginPath(); for (let k = i; k <= j; k++) P.lineTo(x(k), abajo(k)); P.strokeStyle = n ? '#8093c4' : '#a9c6e2'; P.lineWidth = 1.6; P.stroke();
          }
          i = j + 1;
        }
      }
    }
    const posar = (s, i) => {
      for (let k = -6; k <= 6; k++) { const c = s.cabe[i + k]; if (c) s.alto[i + k] += (c - s.alto[i + k]) * .26 * Math.exp(-k * k / 14); }
      cambio = true;
    };
    bucle((dt) => {
      reloj += dt; C.setTransform(escala, 0, 0, escala, 0, 0); C.clearRect(0, 0, W, H);
      const n = noche(); C.beginPath();
      for (const c of lista) {
        const y0 = c.y; c.y += c.v * dt; c.x += Math.cos(reloj * .8 + c.fase) * c.vaiven * dt + 5 * dt;
        let cae = c.y > H - 14;
        for (const s of sitios) {
          if (c.delante && !s.suelo) continue;
          const i = Math.round((c.x - s.x) / PASO); if (i < 0 || i >= s.tope.length || !(s.cabe[i] > .3)) continue;
          const y = s.tope[i] - s.alto[i]; if (y0 <= y && c.y > y) { posar(s, i); cae = true; break; }
        }
        if (cae) { Object.assign(c, copo(false)); continue; }
        C.moveTo(c.x + c.r, c.y); C.arc(c.x, c.y, c.r, 0, 6.3);
      }
      C.fillStyle = n ? '#e4ebfb' : '#fff'; C.fill();
      if (!n) { C.strokeStyle = '#7fa9cc66'; C.lineWidth = .8; C.stroke(); }
      if (cambio && (vuelta += dt) > .25) { vuelta = 0; pintarPosada(); }
    }, () => C.clearRect(0, 0, W, H));
    new MutationObserver(pintarPosada).observe(raiz, { attributes: true, attributeFilter: ['data-tema'] });
    (document.fonts?.ready || Promise.resolve()).then(colocar).then(() => alCambiar(colocar));
  }

  function fuegos() {
    const c = lienzo('fuegos'), g = c.getContext('2d'), COLORES = ['#ff4d5e', '#ffb400', '#22b573', '#8a4dff', '#ff5fb0', '#ff7a1a'];
    const letrero = document.createElement('p'), texto = document.createElement('span'), boton = document.createElement('button'); letrero.className = 'feliz'; letrero.append(texto, boton);
    boton.type = 'button'; boton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.500v5h3.500L12 19V5L7.500 9.500z"/><path class="ondas" d="M15.500 9q2.500 3 0 6M18.300 6.500q4.700 5.500 0 11"/><path class="aspa" d="M16 9.500l5 5M21 9.500l-5 5"/></svg><span></span>';
    const rotula = () => {
      const x = window.TEXTOS?.[raiz.lang] || window.TEXTOS?.es || {}, pon = (n, t) => { if (n.textContent !== t) n.textContent = t; };
      pon(texto, x.feliz_ano?.(fiesta.ano) || `¡Feliz ${fiesta.ano}!`); pon(boton.lastChild, (suena ? x.fuegos_quitar : x.fuegos_poner) || '');
      boton.classList.toggle('suena', suena); boton.hidden = calma();
    };
    // El sonido (ADR 36): grabaciones de fuegos de verdad, seguidas en un solo archivo; aquí, dónde empieza y cuánto dura cada una. Solo se
    // baja y suena si se pide: los navegadores no dejan sonar sin que se pulse algo, y en una clase sería un sobresalto
    const TROZOS = { golpe: [[.05, 2.2], [2.37, 2.2], [4.69, 2.2], [7.01, 3.6], [10.73, 2.2], [13.05, 4.2]], sale: [[17.37, 1]], chispea: [[18.49, 1.55]], silba: [[20.16, 1.7]] };
    let suena = false, audio = null, cinta = null, mezcla = null, ultimo = -1;
    const toca = (cual, x, fuerza, espera = 0, tono = 1, brillo = 20000) => {
      if (!suena || !cinta || audio.state !== 'running') return;
      const lista = TROZOS[cual]; let i = Math.random() * lista.length | 0; if (lista.length > 1 && i === ultimo) i = (i + 1) % lista.length; if (cual === 'golpe') ultimo = i;
      const n = audio.createBufferSource(), v = audio.createGain(), f = audio.createBiquadFilter(), p = audio.createStereoPanner(), [de, dura] = lista[i];
      n.buffer = cinta; n.playbackRate.value = tono; f.type = 'lowpass'; f.frequency.value = brillo; v.gain.value = fuerza; p.pan.value = Math.max(-.8, Math.min(.8, (x / W - .5) * 1.6));
      n.connect(f).connect(v).connect(p).connect(mezcla); n.start(audio.currentTime + espera, de, dura);
    };
    boton.onclick = async () => {
      suena = !suena; rotula();
      if (!audio) {
        audio = new (window.AudioContext || window.webkitAudioContext)(); mezcla = audio.createDynamicsCompressor(); mezcla.threshold.value = -14; mezcla.ratio.value = 5; mezcla.release.value = .3;
        const v = audio.createGain(); v.gain.value = .8; mezcla.connect(v).connect(audio.destination);
        audio.resume(); // dentro de la pulsación, antes de esperar al archivo
        try { cinta = await audio.decodeAudioData(await (await fetch('/recursos/sonidos/fuegos.mp3')).arrayBuffer()); } catch { suena = false; audio.close(); audio = null; rotula(); return; }
      }
      if (suena) audio.resume(); else audio.suspend();
    };
    // Al entrar en un aula o cambiar de pestaña se calla, y al volver sigue
    setInterval(() => { if (!audio || !cinta) return; const debe = suena && seVe() && !calma(); if (debe && audio.state === 'suspended') audio.resume(); else if (!debe && audio.state === 'running') audio.suspend(); }, 250);
    const ancha = matchMedia('(min-width: 1001px)'), poner = () => ancha.matches ? $('header .titulo').append(letrero) : portada.before(letrero);
    rotula(); poner(); ancha.addEventListener('change', poner); quieto.addEventListener('change', rotula); new MutationObserver(rotula).observe(raiz, { attributes: true, attributeFilter: ['lang', 'data-calma'] });
    let cohetes = [], chispas = [], espera = .3, techo = 100, fondo = 300, lados = [0, 0]; // con la escuela hasta arriba, el cielo está a los lados (ADR 38)
    const estalla = (x, y, color) => {
      const n = 80 + Math.random() * 40 | 0, v = azar(170, 290) * Math.min(1, .6 + W / 2400), dos = Math.random() < .4 ? COLORES[Math.random() * COLORES.length | 0] : color, anillo = Math.random() < .25;
      for (let i = 0; i < n; i++) { const a = i / n * 6.283 + azar(-.05, .05), k = anillo ? 1 : Math.sqrt(Math.random()); chispas.push({ x, y, vx: Math.cos(a) * v * k, vy: Math.sin(a) * v * k, vida: 0, dura: azar(1.5, 2.4), color: i % 2 ? color : dos, rastro: [] }); }
    };
    // El estallido llega algo después que la luz, y cuanto más lejos, más flojo y más sordo
    const truena = (x) => { const lejos = Math.random(), tarde = .06 + lejos * .4; toca('golpe', x, .95 - lejos * .6, tarde, azar(.86, 1.1), 14000 - lejos * 11500); if (Math.random() < .3) toca('chispea', x, .3 - lejos * .15, tarde + .35, azar(.9, 1.15)); };
    const pinta = () => {
      const n = noche(); g.setTransform(escala, 0, 0, escala, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = 'round'; g.globalCompositeOperation = n ? 'lighter' : 'source-over';
      for (const k of cohetes) { g.strokeStyle = n ? '#ffe9b0' : '#d9822b'; g.lineWidth = 2.5; g.globalAlpha = .9; g.beginPath(); g.moveTo(k.x, k.y); g.lineTo(k.x - k.vx * .07, k.y - k.vy * .07); g.stroke(); }
      for (const s of chispas) {
        g.globalAlpha = Math.max(0, 1 - (s.vida / s.dura) ** 3); g.strokeStyle = s.color; g.lineWidth = n ? 2.8 : 3.6;
        g.beginPath(); g.moveTo(s.x, s.y); for (const [x, y] of s.rastro) g.lineTo(x, y); if (!s.rastro.length) g.lineTo(s.x + .1, s.y); g.stroke();
      }
      g.globalAlpha = 1;
    };
    const avanza = (dt) => {
      if ((espera -= dt) < 0) {
        espera = azar(.45, 1.1); const lado = ancha.matches && Math.random() < .75, y = lado ? azar(60, 330) : azar(techo, fondo), x = lado ? (Math.random() < .5 ? azar(.02 * W, lados[0]) : azar(lados[1], .98 * W)) : azar(.05, .95) * W, T = azar(.9, 1.3), y0 = Math.min(H - 40, fondo + 320);
        if (Math.random() < .2) toca('silba', x, .16, 0, 1.7 / T * azar(.9, 1)); else toca('sale', x, azar(.18, .3), 0, azar(.9, 1.15), 2500);
        cohetes.push({ x: x + azar(-40, 40), y: y0, ax: x, ay: y, vx: 0, vy: (y - y0) / T, color: COLORES[Math.random() * COLORES.length | 0] });
      }
      cohetes = cohetes.filter((k) => { k.y += k.vy * dt; if (k.y > k.ay) return true; estalla(k.x, k.ay, k.color); truena(k.x); return false; });
      chispas = chispas.filter((s) => {
        s.rastro.unshift([s.x, s.y]); s.rastro.length = Math.min(s.rastro.length, 9);
        const f = Math.exp(-1.5 * dt); s.vx *= f; s.vy = s.vy * f + 50 * dt; s.x += s.vx * dt; s.y += s.vy * dt; return (s.vida += dt) < s.dura;
      });
    };
    // Sin movimiento, unos cuantos ya abiertos, quietos
    const quietos = () => { if (!calma()) return; cohetes = []; chispas = []; for (const [i, x] of [.1, .3, .52, .72, .9].entries()) estalla(x * W, techo + (i % 2 ? .75 : .2) * (fondo - techo), COLORES[i]); const c0 = cohetes; for (let i = 0; i < 34; i++) { espera = 9; avanza(1 / 60); } cohetes = c0; pinta(); };
    const colocar = () => { medir(c); const p = enPagina(portada), e = $('.edificio').getBoundingClientRect(); lados = [e.left, e.right]; techo = ancha.matches ? 50 : enPagina(letrero).y + 20; fondo = p.y + Math.min(300, Math.max(130, enPagina($('.edificio')).y - p.y + 60)); if (calma()) quietos(); };
    colocar(); alCambiar(colocar);
    bucle((dt) => { avanza(dt); pinta(); }, quietos);
  }
  if (fiesta.tipo === 'nieve') nieve(); else fuegos();
})();
