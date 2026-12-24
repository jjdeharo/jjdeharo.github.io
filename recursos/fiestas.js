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
      const s = enPagina(cesped); nuevos.push({ ...sitio(0, Array(Math.ceil(W / PASO) + 1).fill(s.y + 3), 11, true), suelo: s.h });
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
    const letrero = document.createElement('p'); letrero.className = 'feliz';
    const rotula = () => { const t = (window.TEXTOS?.[raiz.lang] || window.TEXTOS?.es)?.feliz_ano?.(fiesta.ano) || 'Feliz ' + fiesta.ano; if (letrero.textContent !== t) letrero.textContent = t; };
    rotula(); portada.before(letrero); new MutationObserver(rotula).observe(raiz, { attributes: true, attributeFilter: ['lang'] });
    let cohetes = [], chispas = [], espera = .3, techo = 100, fondo = 300;
    const estalla = (x, y, color) => {
      const n = 80 + Math.random() * 40 | 0, v = azar(170, 290) * Math.min(1, .6 + W / 2400), dos = Math.random() < .4 ? COLORES[Math.random() * COLORES.length | 0] : color, anillo = Math.random() < .25;
      for (let i = 0; i < n; i++) { const a = i / n * 6.283 + azar(-.05, .05), k = anillo ? 1 : Math.sqrt(Math.random()); chispas.push({ x, y, vx: Math.cos(a) * v * k, vy: Math.sin(a) * v * k, vida: 0, dura: azar(1.5, 2.4), color: i % 2 ? color : dos, rastro: [] }); }
    };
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
        espera = azar(.45, 1.1); const y = azar(techo, fondo), x = azar(.05, .95) * W, T = azar(.9, 1.3), y0 = Math.min(H - 40, fondo + 320);
        cohetes.push({ x: x + azar(-40, 40), y: y0, ax: x, ay: y, vx: 0, vy: (y - y0) / T, color: COLORES[Math.random() * COLORES.length | 0] });
      }
      cohetes = cohetes.filter((k) => { k.y += k.vy * dt; if (k.y > k.ay) return true; estalla(k.x, k.ay, k.color); return false; });
      chispas = chispas.filter((s) => {
        s.rastro.unshift([s.x, s.y]); s.rastro.length = Math.min(s.rastro.length, 9);
        const f = Math.exp(-1.5 * dt); s.vx *= f; s.vy = s.vy * f + 50 * dt; s.x += s.vx * dt; s.y += s.vy * dt; return (s.vida += dt) < s.dura;
      });
    };
    // Sin movimiento, unos cuantos ya abiertos, quietos
    const quietos = () => { if (!calma()) return; cohetes = []; chispas = []; for (const [i, x] of [.1, .3, .52, .72, .9].entries()) estalla(x * W, techo + (i % 2 ? .75 : .2) * (fondo - techo), COLORES[i]); const c0 = cohetes; for (let i = 0; i < 34; i++) { espera = 9; avanza(1 / 60); } cohetes = c0; pinta(); };
    const colocar = () => { medir(c); const p = enPagina(portada); techo = enPagina(letrero).y + 20; fondo = p.y + Math.min(300, Math.max(130, enPagina($('.edificio')).y - p.y + 60)); if (calma()) quietos(); };
    colocar(); alCambiar(colocar);
    bucle((dt) => { avanza(dt); pinta(); }, quietos);
  }
  if (fiesta.tipo === 'nieve') nieve(); else fuegos();
})();
