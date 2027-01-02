// SPDX-License-Identifier: AGPL-3.0-or-later
// Comprueba la página montada: que cada tema muestra sus aplicaciones, que el buscador funciona (también en el blog), que nada se sale
// de la pantalla y que no hay fallos de accesibilidad (axe), en castellano y, más corto, en los otros cuatro idiomas. Termina con error si algo falla.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fondo, limpiar } from './limpiar.mjs';
import { RAIZ, base, servidor } from './servidor.mjs';
const require = createRequire(import.meta.url);
const playwright = require(process.env.PLAYWRIGHT || 'playwright');
const axe = fs.readFileSync(process.env.AXE || require.resolve('axe-core/axe.min.js'), 'utf8');
const fallos = [];
const temas = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos/temas.json')));
// Por dentro, las vistas se nombran con #, aunque un aula tenga su dirección (/es/mates/, ADR 26): DONDE() dice cuál se ve y va() lleva a
// otra como lo hace un enlace de la página
const POR_DENTRO = () => {
  window.DONDE = () => { const m = location.pathname.match(/^\/(?:es|ca|gl|eu|en)\/([\w-]+)\/$/); return m ? `#${m[1]}${location.hash.length > 1 ? '/' + location.hash.slice(1) : ''}` : location.hash; };
  window.va = (h) => { const a = document.createElement('a'); a.href = '#' + h; document.body.append(a); a.click(); a.remove(); };
};
// Para ir más rápido se reparte en procesos a la vez: ANCHO=1366, 820 o 390 (y TEMA=light o dark) mira solo eso; ANCHO=0, todo lo demás
for (const nav of (process.env.NAVEGADORES || 'chromium,firefox').split(',')) {
  const b = await playwright[nav].launch();
  for (const [ancho, alto] of [[1366, 768], [820, 1180], [390, 844]].filter(([a]) => !process.env.ANCHO || a === +process.env.ANCHO)) for (const colorScheme of ['light', 'dark'].filter((t) => (process.env.TEMA || t) === t)) {
    const p = await b.newPage({ viewport: { width: ancho, height: alto }, colorScheme, reducedMotion: 'reduce', locale: 'es-ES' });
    await p.addInitScript(POR_DENTRO);
    const donde = `${nav} ${ancho} ${colorScheme}`;
    const mal = (x) => fallos.push(`${donde}: ${x}`);
    p.on('pageerror', (e) => mal(e.message));
    p.on('response', (r) => r.status() >= 400 && !r.url().endsWith('/buzon/enviar.php') && mal(`${r.status()} ${r.url()}`));
    const revisar = async (vista) => {
      // El énfasis de una ficha apaga lo demás unos segundos (ADR 34): se mira cuando ha pasado
      await p.waitForFunction(() => !document.body.classList.contains('enfocando') && [...document.querySelectorAll('#contenido .app')].every((f) => getComputedStyle(f).opacity === '1'), null, { timeout: 6000 }).catch(() => mal(`${vista}: el énfasis no se apaga`));
      await p.waitForTimeout(150);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) mal(`${vista} se sale de la pantalla`);
      await p.evaluate(axe);
      for (const v of await p.evaluate(async () => (await window.axe.run()).violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0].html.slice(0, 120)} ${x.nodes[0].any?.[0]?.message || ''}`))) mal(`${vista}, accesibilidad: ${v}`);
    };
    await p.goto(base);
    await revisar('portada');
    // La valla y los letreros, enteros también en ventanas altas o estrechas
    if (ancho === 1366) for (const [w, h] of [[1920, 1080], [1920, 950], [1880, 900], [1440, 900], [1280, 720], [1250, 640], [1001, 700], [360, 740]]) {
      await p.setViewportSize({ width: w, height: h });
      // con el titular más largo posible: la prensa crece con él, y la prueba no puede depender del número del día
      await p.evaluate(() => { const t = document.querySelector('.periodico strong'); if (t) t.textContent = 'Un titular largo para llenar todas las líneas '.repeat(6); });
      const fuera = await p.evaluate(() => ['.valla', 'a.letrero', '.grupos', '.grupos > svg', '.quiosco'].filter((s) => document.querySelector(s)).filter((s) => { const x = document.querySelector(s).getBoundingClientRect(); return x.left < 0 || x.right > innerWidth || x.top < document.querySelector('#portada').getBoundingClientRect().top; }));
      if (fuera.length) mal(`a ${w}×${h} se corta ${fuera.join(', ')}`);
      // los libros de la valla (ADR 40), enteros y dentro de ella
      const libros = await p.evaluate(() => { const v = document.querySelector('.valla .cartel').getBoundingClientRect(), a = [...document.querySelectorAll('.libros-valla a')].filter((x) => x.checkVisibility()).map((x) => x.getBoundingClientRect());
        return a.length === 2 && a[0].right <= a[1].left + 1 && a.every((r) => r.left >= v.left && r.right <= v.right && r.top >= v.top && r.bottom <= v.bottom); });
      if (!libros) mal(`a ${w}×${h} los libros de la valla no caben`);
    }
    await p.setViewportSize({ width: ancho, height: alto });
    // El gato anda por el tejado hasta otro sitio al pulsarlo, se sienta al llegar y se recuerda dónde se quedó
    // (tras cambiar el ancho, el gato se recoloca a los 150 ms: hay que esperarlo, o parece que no anda)
    await p.waitForTimeout(400);
    const sitioGato = () => p.evaluate(() => document.querySelector('.tejado .gato').style.left);
    const gatoAntes = await sitioGato();
    await p.locator('.tejado .gato').click({ force: true });
    await p.waitForFunction(() => !document.querySelector('.tejado .gato').classList.contains('anda'), null, { timeout: 20000 });
    if ((await sitioGato()) === gatoAntes || !(await p.evaluate(() => localStorage.getItem('bilateria-gato')))) mal('el gato no anda al pulsarlo');
    // La valla cambia de aviso; con menos animaciones, que es como se hace el resto, está quieta. «Nuevo recurso» lleva a la lista
    const aviso = () => p.evaluate(() => document.querySelector('.avisos .actual').textContent);
    const avisoAntes = await aviso(); await p.emulateMedia({ reducedMotion: 'no-preference' });
    await p.waitForFunction((x) => document.querySelector('.avisos .actual').textContent !== x, avisoAntes, { timeout: 12000 }).catch(() => mal('la valla no cambia de aviso'));
    await p.emulateMedia({ reducedMotion: 'reduce' });
    if (await p.evaluate(() => [...document.querySelectorAll('.avisos .con-lista')].some((x) => x.querySelector('.a-nuevas').getAttribute('href') !== '#nuevas'))) mal('«Nuevo recurso» no lleva a la lista');
    // El sol pasa a la noche y la luna vuelve al día
    const tema = () => p.evaluate(() => document.documentElement.dataset.tema);
    const alAbrir = await tema();
    for (const va of [alAbrir === 'claro' ? 'oscuro' : 'claro', alAbrir]) {
      const rotulo = await p.locator('#tema .nube').innerText();
      if (rotulo !== (va === 'oscuro' ? 'Ver de noche' : 'Ver de día')) mal(`la nube dice «${rotulo}»`);
      await p.locator('#tema').click();
      if ((await tema()) !== va) mal(`el sol y la luna no pasan al tema ${va}`);
    }
    // Accesibilidad (ADR 35): el texto crece y se recuerda, la cabecera no cambia, nada se sale, el movimiento se para y se vuelve a lo normal
    const cuerpo = (s) => p.evaluate((x) => parseFloat(getComputedStyle(document.querySelector(x)).fontSize), s);
    const guardado = () => p.evaluate(() => localStorage.getItem('bilateria-accesible'));
    const elegir = async (texto) => { if (!(await p.locator('#menu').isVisible())) await p.locator('#accesible').click(); await p.locator('#menu').getByRole('button', { name: texto, exact: true }).click(); };
    await p.evaluate(() => va('exe'));
    await p.waitForSelector('#contenido .app');
    const fichaAntes = await cuerpo('#contenido .app > span'), cabeceraAntes = await cuerpo('h1');
    await p.locator('#accesible').click();
    await revisar('menú de accesibilidad');
    await elegir('Muy grande');
    await elegir('Más espacio en el texto');
    if (Math.abs((await cuerpo('#contenido .app > span')) / fichaAntes - 1.5) > .02) mal('«Muy grande» no agranda el texto de las fichas');
    if ((await cuerpo('h1')) !== cabeceraAntes) mal('el tamaño del texto cambia la cabecera');
    if ((await p.locator('#menu [aria-pressed=true]').count()) !== 2) mal('el menú de accesibilidad no marca lo elegido');
    await p.keyboard.press('Escape');
    await p.goto(base + '#exe'); await p.reload();
    await p.waitForSelector('#contenido .app');
    if (Math.abs((await cuerpo('#contenido .app > span')) / fichaAntes - 1.5) > .02) mal('el tamaño del texto no se recuerda');
    for (const width of ancho === 390 ? [ancho, 317] : [ancho]) {
      await p.setViewportSize({ width, height: alto });
      for (const v of ['', 'exe', 'leer', 'todas', 'autor', 'creditos']) {
        await p.evaluate((x) => va(x), v);
        await p.waitForTimeout(250);
        if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) mal(`con el texto muy grande, «${v || 'portada'}» se sale a ${width} px`);
      }
    }
    await p.setViewportSize({ width: ancho, height: alto });
    await p.evaluate(() => va('exe'));
    await p.waitForSelector('#contenido .app');
    await revisar('aula con el texto muy grande');
    await elegir('Normal');
    await elegir('Más espacio en el texto');
    if (await guardado()) mal('al volver a lo normal queda guardado lo de accesibilidad');
    await p.keyboard.press('Escape');
    await p.evaluate(() => va(''));
    await p.emulateMedia({ reducedMotion: 'no-preference' });
    const moviendo = () => p.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running').length);
    if (!(await moviendo())) mal('la portada no se mueve');
    await elegir('Sin movimiento');
    await p.waitForTimeout(100);
    if (await moviendo()) mal('«Sin movimiento» no para la portada');
    await elegir('Sin movimiento');
    await p.keyboard.press('Escape');
    await p.emulateMedia({ reducedMotion: 'reduce' });
    // El letrero del blog abre el tablón, y Escape lo cierra
    await p.locator('#letrero').click();
    await p.waitForTimeout(500);
    if (!(await p.locator('#tablon').isVisible()) || (await p.locator('#tablon .notas li').count()) < 3) mal('el letrero no abre el tablón');
    const enElBlog = JSON.parse(fs.readFileSync(new URL('../datos/blog.json', import.meta.url))).length;
    if ((await p.locator('#tablon .archivo li').count()) !== enElBlog) mal('la lista del tablón no tiene todos los artículos');
    for (const z of ['.notas', '.archivo']) if ((await p.locator(`#tablon ${z} li > .compartir`).count()) !== (await p.locator(`#tablon ${z} li`).count())) mal(`en ${z} del tablón hay artículos sin botón de compartir`);
    if (ancho === 390) {
      for (const width of [317, ancho]) {
        await p.setViewportSize({ width, height: alto });
        const dosFilas = await p.locator('.rotulo-tablon').evaluate((cabecera) => {
          const caja = (selector) => cabecera.querySelector(selector).getBoundingClientRect();
          const titulo = caja('h2'), blog = caja('.al-blog'), buscador = caja('#q-blog'), cerrar = caja('.cerrar');
          return titulo.bottom > blog.top && blog.bottom > titulo.top && titulo.right <= blog.left &&
            buscador.top >= Math.max(titulo.bottom, blog.bottom) && cerrar.top < buscador.bottom &&
            cerrar.bottom > buscador.top && cerrar.left >= buscador.right && cerrar.width >= 44 && cerrar.height >= 44;
        });
        if (!dosFilas) mal(`a ${width} px la cabecera del tablón no queda en dos filas con el cierre junto al buscador`);
      }
    }
    await revisar('tablón');
    // El cartel luminoso del letrero: no lo leen los lectores de pantalla y no ensancha el letrero
    const cinta = await p.locator('#letrero .luminoso[aria-hidden=true] .cinta span').allTextContents();
    if (cinta.length < 2 || new Set(cinta).size !== 1) mal('el cartel luminoso del letrero no tiene solo el título del último artículo');
    const { titulo, subtitulo = '' } = JSON.parse(fs.readFileSync(new URL('../datos/articulos.json', import.meta.url)))[0];
    if (!cinta[0]?.startsWith(titulo) || !cinta[0].endsWith(subtitulo)) mal('el cartel luminoso no enseña el título y el subtítulo del último artículo');
    // El buscador del tablón deja los resultados en el mismo tablón
    await p.locator('#q-blog').fill('latex');
    await p.waitForTimeout(200);
    if ((await p.locator('#tablon .encontrados li').count()) < 2 || (await p.locator('#tablon .notas').isVisible())) mal('el buscador del blog no muestra sus resultados en el tablón');
    await revisar('búsqueda en el blog');
    await p.locator('#q-blog').fill('');
    await p.waitForTimeout(200);
    if (!(await p.locator('#tablon .notas').isVisible())) mal('al borrar la búsqueda del blog no vuelven las hojas');
    // Un artículo se lee en el tablón, con las flechas al siguiente y la vuelta a la lista
    await p.locator('#tablon .notas .hoja').first().click();
    await p.waitForFunction(() => document.querySelector('#tablon .cuerpo-articulo')?.textContent.length > 300, null, { timeout: 8000 }).catch(() => mal('el artículo no se carga en el tablón'));
    await revisar('artículo');
    // Se comparte con el enlace que lo abre en esta página, desde un menú que se puede pulsar dentro del tablón
    const comparte = async (boton, que, esperada) => {
      await p.evaluate(() => { navigator.clipboard.writeText = async (t) => { window.copiado = t; }; window.copiado = ''; });
      await boton.click();
      await p.waitForTimeout(100);
      const m = await p.locator('#menu').boundingBox();
      if (!m || m.x < 0 || m.y < 0 || m.x + m.width > ancho || m.y + m.height > alto) mal(`${que}: el menú de compartir no se ve entero`);
      await revisar(`${que}, menú de compartir`);
      await p.locator('#menu').getByText(/^(Copiar|Enlace a esta ficha)/).first().click({ timeout: 3000 }).catch(() => mal(`${que}: el menú de compartir no responde`));
      const copiado = await p.evaluate(() => window.copiado);
      if (!copiado || copiado !== esperada) mal(`${que}: se comparte «${copiado}» y no «${esperada}»`);
      await p.waitForFunction(() => !document.querySelector('#menu').matches(':popover-open'), null, { timeout: 4000 }).catch(() => mal(`${que}: el menú de compartir no se cierra`));
    };
    // con su página propia, que lleva su imagen para las redes (ADR 21)
    await comparte(p.locator('#tablon .lectura .pasos .compartir'), 'artículo', await p.evaluate(() => location.origin + '/blog/' + DONDE().split('/')[1] + '/'));
    const primero = await p.evaluate(() => DONDE());
    await p.keyboard.press('ArrowRight');
    await p.waitForTimeout(400);
    if ((await p.evaluate(() => DONDE())) === primero) mal('la flecha no pasa al artículo siguiente');
    // «Ir al blog» lleva al artículo que se lee, también al pasar a otro, y a la portada del blog desde la lista
    const alBlog = () => p.evaluate(() => [document.querySelector('#tablon .al-blog').href, document.querySelector('#tablon .en-el-blog a')?.href, decodeURIComponent(DONDE()).split('/')[1]]);
    const [arriba, abajo, cual] = await alBlog();
    if (arriba !== abajo || !arriba.includes(cual)) mal('«Ir al blog» no lleva al artículo que se está leyendo');
    await p.locator('#tablon .lectura .pasos .a-portada').click();
    await p.waitForTimeout(300);
    if (!(await p.locator('#tablon .tablon-portada').isVisible())) mal('no se vuelve a la lista de artículos');
    if ((await alBlog())[0] !== 'https://educacion.bilateria.org/') mal('desde la lista, «Ir al blog» no lleva a la portada del blog');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(600);
    if (await p.locator('#tablon').isVisible() || (await p.evaluate(() => DONDE()))) mal('el tablón no se cierra');
    // El quiosco abre el diario, y cada titular, su noticia
    if (await p.locator('#quiosco').count()) {
      await p.locator('#quiosco').click();
      await p.waitForTimeout(500);
      if (!(await p.locator('#diario').isVisible())) mal('el quiosco no abre el diario');
      await revisar('diario');
      await p.locator('#diario .piezas a').first().click();
      await p.waitForTimeout(300);
      if (!(await p.locator('#diario .noticia:not([hidden]) .cuerpo-noticia').isVisible())) mal('la noticia no se abre en el diario');
      await revisar('noticia');
      await comparte(p.locator('#diario .noticia:not([hidden]) .pasos .compartir'), 'noticia', await p.locator('#diario .noticia:not([hidden]) .en-el-diario a').getAttribute('href'));
      await p.keyboard.press('Escape');
      await p.waitForTimeout(600);
      if (await p.locator('#diario').isVisible() || (await p.evaluate(() => DONDE()))) mal('el diario no se cierra');
    }
    for (const t of temas) {
      const total = Number(await p.locator(`#aula-${t.id} small`).evaluate((x) => parseInt(x.textContent)));
      await p.evaluate((h) => { va(h); }, t.id);
      await p.waitForTimeout(80);
      const vistas = await p.locator(t.id === 'salon' ? '#contenido .cartel-video' : '#contenido .app').count();
      if (!total || vistas !== total) mal(`${t.id}: anuncia ${total} y muestra ${vistas}`);
      // Cada ficha, con su objeto, que cabe en su hueco (ADR 20)
      const sinObjeto = await p.locator('#contenido .app').evaluateAll((x) => x.filter((f) => { const o = f.querySelector('.objeto'), d = o?.firstElementChild;
        return !d?.querySelector('.captura') || getComputedStyle(d).paddingTop === '0px' && !o.matches('.o-apuntes') || d.offsetHeight > o.clientHeight + 1 || d.offsetWidth > o.clientWidth + 1; }).map((f) => f.dataset.id));
      if (sinObjeto.length) mal(`${t.id}: fichas sin objeto o que no cabe: ${sinObjeto.join(', ')}`);
      await revisar(t.id);
    }
    // El salón de actos (ADR 37): nada de YouTube hasta que se elige un vídeo; entonces se proyecta sin salir, con sus capítulos, en la voz
    // elegida; atrás vuelve al anterior; un vídeo hallado en el buscador lleva a él, y al salir de la sala se quita y deja de sonar.
    // YouTube se cambia aquí por una página que contesta como él: se mira qué se pide y qué hace la sala, no el vídeo
    {
      const pedidos = [];
      await p.route(/youtube/, (r) => { pedidos.push(r.request().url()); r.fulfill({ contentType: 'text/html', body: `<!doctype html><html lang="es"><title>Vídeo</title><script>let t = +new URLSearchParams(location.search).get('start');
        const di = (m) => parent.postMessage(JSON.stringify(m), '*');
        addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.func === 'seekTo') t = m.args[0]; if (m.func === 'loadVideoById') t = m.args[1]; di({ event: 'infoDelivery', info: { currentTime: t, playerState: 1 } }); });</script></html>` }); });
      const enSala = () => p.evaluate(() => { const v = document.querySelector('.pantalla iframe'), a = document.querySelector('.cartel-video[aria-current]'); return { src: v?.src, video: v?.dataset.video, oscuras: !!document.querySelector('.a-oscuras'), cartel: a?.getAttribute('href'), cuantos: document.querySelectorAll('.cartel-video[aria-current]').length, caps: document.querySelectorAll('.sal-programa li button').length, cap: [...document.querySelectorAll('.sal-programa li button')].findIndex((b) => b.hasAttribute('aria-current')), titulo: document.querySelector('#sal-titulo')?.textContent, donde: DONDE() }; });
      const videos = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos/videos.json'))), [uno, otro] = Object.keys(videos);
      const lleva = (que, x, id, voz) => { if (!x.src?.startsWith('https://www.youtube-nocookie.com/embed/') || x.video !== videos[id][voz].yt || !x.oscuras || !x.cartel?.endsWith('/' + id) || x.cuantos !== 1 || x.caps < 3) mal(`salón, ${que}: ${JSON.stringify(x)}`); };
      for (const [id, v] of Object.entries(videos)) for (const l of Object.keys(v)) if (!fs.existsSync(path.join(RAIZ, `recursos/videos/${id}-${l}.webp`))) mal(`falta recursos/videos/${id}-${l}.webp`);
      await p.evaluate(() => { va(''); va('salon'); }); await p.waitForTimeout(400);
      // el gato sugiere un vídeo mientras no se proyecta ninguno
      if (!(await p.locator('.sal-rincon .bocadillo a').waitFor({ timeout: 5000 }).then(() => p.locator('.gato-aula.en-salon').isVisible(), () => false))) mal('salón: el gato no está o no sugiere nada');
      if (pedidos.length) mal('salón: se pide algo a YouTube sin haber elegido ningún vídeo');
      for (const id of [uno, otro]) { const suyo = p.locator(`.cartel-video[href$="/${id}"]`); if (!(await suyo.isVisible())) await p.locator(`.temas-video details:has([href$="/${id}"]) summary`).click(); await suyo.click(); await p.waitForFunction(() => document.querySelector('.a-oscuras'), null, { timeout: 5000 }).catch(() => {}); lleva('al elegir', await enSala(), id, 'es'); }
      await p.locator('.sal-programa details').evaluate((d) => { d.open = true; }); await p.locator('.sal-programa li button').nth(2).click(); await p.waitForTimeout(300);
      if ((await enSala()).cap !== 2) mal('salón: no se marca el capítulo elegido');
      await p.locator('.voces [lang=ca]').click(); await p.waitForTimeout(500);
      if ((await enSala()).cap !== 2) mal('salón: al cambiar de voz no sigue en el mismo capítulo');
      lleva('en catalán', await enSala(), otro, 'ca');
      if ((await enSala()).titulo !== videos[otro].ca.titulo) mal('salón: el programa no cambia de idioma con la voz');
      await revisar('salón con un vídeo');
      // Las páginas de cómo se hacen los vídeos, en el idioma de la web y no en el de la voz, y en los cinco idiomas (ADR 39)
      const paginas = await p.evaluate(async (id) => { const h = ['.sal-como a', '.sal-pie a[href^="/videos/"]'].map((x) => document.querySelector(x)?.getAttribute('href')); return h[0] === '/videos/' && h[1] === `/videos/${id}/` && (await Promise.all(h.flatMap((x) => ['', 'ca/', 'gl/', 'eu/', 'en/'].map((l) => fetch(x + l))))).every((r) => r.ok) && (await Promise.all(h.flatMap((x) => ['', 'ca/', 'gl/', 'eu/', 'en/'].map((l) => fetch(x + l).then((r) => r.text()))))).every((t) => ['buscador', 'idioma', 'accesible', 'tema', 'vista'].every((k) => t.includes(`id="${k}"`)) && !t.includes('{{')); }, otro); // y llevan la cabecera de la escuela
      if (!paginas) mal('salón: los enlaces a cómo se hacen los vídeos no van');
      await p.goBack(); await p.waitForTimeout(500); lleva('atrás', await enSala(), uno, 'ca');
      if (!await p.evaluate(() => { const v = document.querySelector('.letrero-voz .voces').getBoundingClientRect(), r = document.querySelector('.pantalla').getBoundingClientRect(); return v.height >= 26 && v.top < r.top - 16 && v.bottom <= r.top + 13 && v.left >= 0 && v.right <= innerWidth; })) mal('la voz no está en la cortina, encima de la pantalla del salón');
      const cabe = await p.evaluate(() => { const r = document.querySelector('.pantalla').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && Math.abs(r.width - r.height) < 1 && r.height < innerHeight; });
      if (!cabe) mal('salón: la pantalla no cabe entera o no es cuadrada');
      // al salir, a la portada, a otra aula o al buscador, el reproductor se quita: si solo se escondiera, seguiría sonando
      for (const fuera of ['', 'mates', 'buscar=examen']) {
        await p.evaluate((id) => va('salon/' + id), uno); await p.waitForTimeout(300);
        if (!(await enSala()).src) await p.locator('.portada-video').click();
        await p.evaluate((f) => va(f), fuera); await p.waitForTimeout(300);
        if (await p.evaluate(() => document.querySelectorAll('iframe[src*=youtube]').length)) mal(`salón: al salir a «${fuera || 'la portada'}» el vídeo sigue`);
        // la cabecera es del granate de la sala solo dentro de ella
        if (await p.evaluate(() => document.querySelector('.sala-actos') || getComputedStyle(document.querySelector('body > header'), '::before').backgroundColor === 'rgb(85, 18, 38)')) mal(`salón: al salir a «${fuera || 'la portada'}» la cabecera sigue granate`);
      }
      await p.evaluate(() => va('salon')); await p.waitForTimeout(200);
      // por temas: todos los vídeos están en alguno, y la dirección de un tema abre solo ese
      const porTemas = await p.evaluate(async () => { const d = [...document.querySelectorAll('.temas-video .tema')], ultimo = d.at(-1); va('salon/' + ultimo.id.slice(9)); await new Promise((r) => setTimeout(r, 200)); return { suma: d.reduce((s, x) => s + parseInt(x.querySelector('small').textContent), 0), hay: document.querySelectorAll('.cartel-video').length, abiertos: d.filter((x) => x.open).length, el: ultimo.open }; });
      // en el orden del libro de Biología (ADR 37), no por fecha
      const orden = await p.evaluate(() => [...document.querySelectorAll('.cartel-video')].map((a) => a.getAttribute('href').split('/')[2])), debido = temas.find((t) => t.id === 'salon').apartados.flatMap(([x]) => JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos/catalogo.json'))).filter((a) => a.tipo === 'video' && a.temas[0] === `salon:${x}`).sort((a, b) => a.lugar - b.lugar).map((a) => a.id));
      if (orden.join() !== debido.join()) mal(`salón: los vídeos no van en su orden: ${orden.join(', ')}`);
      // los enlaces con la sección de antes, que están en las redes, abren su vídeo en la sección de ahora
      const deAntes = await p.evaluate(async () => { va('salon/celula/ciclo-celular'); await new Promise((r) => setTimeout(r, 200)); return [document.querySelector('.cartel-video[aria-current]')?.getAttribute('href'), document.querySelector('.temas-video .tema[open]')?.id].join(); });
      if (deAntes !== '#salon/genetica/ciclo-celular,cartelde-genetica') mal(`salón: un enlace antiguo no abre su vídeo: ${deAntes}`);
      const esperan = await p.evaluate((ya) => { const x = JSON.parse(document.querySelector('#aula-salon').dataset.proximos), d = document.querySelector('.temas-video .proximos'); return x.some((v) => ya.includes(v.id)) || (d?.querySelectorAll('li').length || 0) !== x.length || !!d?.querySelector('a'); }, Object.keys(videos));
      if (esperan) mal('salón: «Próximamente» no enseña los que faltan por publicar, o deja pulsarlos');
      if (porTemas.suma !== Object.keys(videos).length || porTemas.hay !== porTemas.suma || porTemas.abiertos !== 1 || !porTemas.el) mal(`salón: los temas no cuadran ${JSON.stringify(porTemas)}`);
      await p.evaluate(() => { va('buscar=' + encodeURIComponent('glucosa')); }); await p.waitForTimeout(300);
      await p.locator('#contenido .app[data-video] .abrir').first().click(); await p.waitForTimeout(300);
      if (!/^#salon\/./.test((await enSala()).donde) || await p.locator('#ficha').evaluate((d) => d.open)) mal('un vídeo hallado no lleva al salón');
    }
    // El gato entra en el aula, sugiere un recurso de ella al sentarse y otro al pulsarlo, que lleva a su ficha señalada
    await p.evaluate(() => { va('mates'); scrollTo(0, 0); });
    await p.waitForFunction(() => { const g = document.querySelector('.gato-aula'); return g && g.classList.contains('dentro') && !g.querySelector('.anda'); }, null, { timeout: 20000 }).catch(() => mal('el gato no entra en el aula'));
    if (!(await p.locator('.bocadillo a').isVisible())) mal('el gato no sugiere nada al sentarse al entrar');
    // al salir y volver a entrar, sugiere otra cosa
    const dijo = await p.locator('.bocadillo a').getAttribute('href').catch(() => '');
    // Se sale por la puerta, si la hay, por «Todas las aulas» y por el nombre de la escuela, y el gato del tejado sale de dentro de la torre y se sienta a su lado
    // El letrero de «Salida» cabe entre la placa y la puerta, también con la letra más grande (ADR 17)
    if (ancho > 1000) for (const sala of ['mates', 'todas', 'autor']) {
      await p.evaluate((s) => va(s), sala); await p.waitForTimeout(200);
      const pisa = await p.evaluate(() => { const raiz = document.documentElement, antes = raiz.dataset.letra, caja = (s) => document.querySelector('#contenido ' + s)?.getBoundingClientRect();
        const malos = ['', '4'].filter((l) => { raiz.dataset.letra = l; const s = caja('.letrero-salida'), a = caja('.placa'), b = caja('.puerta-aula'); return !s || s.top < a.bottom || s.bottom > b.top; });
        if (antes === undefined) delete raiz.dataset.letra; else raiz.dataset.letra = antes; return malos.length; });
      if (pisa) mal(`${sala}: el letrero de «Salida» falta o se pisa con la placa o la puerta`);
    }
    for (const salida of ['.salir-arriba', '#contenido .volver', 'header h1 a']) {
      await p.evaluate(() => { va('mates'); scrollTo(0, 0); }); await p.waitForTimeout(200);
      if (!(await p.locator(salida).isVisible())) continue;
      await p.emulateMedia({ reducedMotion: 'no-preference' });
      await p.locator(salida).click();
      await p.waitForFunction(() => document.querySelector('.tejado .gato').classList.contains('anda'), null, { timeout: 5000 }).catch(() => mal(`el gato no sale de la torre con ${salida}`));
      await p.waitForFunction(() => !document.querySelector('.tejado .gato').classList.contains('anda'), null, { timeout: 9000 }).catch(() => mal(`el gato no se sienta al salir con ${salida}`));
      const lejos = await p.evaluate(() => { const g = document.querySelector('.tejado .gato').getBoundingClientRect(), c = document.querySelector('.tejado .campana').getBoundingClientRect(); return Math.max(g.left - c.right, c.left - g.right); });
      await p.emulateMedia({ reducedMotion: 'reduce' });
      if (lejos < 0 || lejos > 60) mal(`el gato no queda al lado de la torre con ${salida} (${Math.round(lejos)} px)`);
    }
    await p.evaluate(() => { va('mates'); scrollTo(0, 0); });
    await p.locator('.bocadillo a').waitFor({ state: 'visible', timeout: 20000 }).catch(() => {});
    if (dijo === await p.locator('.bocadillo a').getAttribute('href').catch(() => '')) mal('el gato repite lo mismo al volver a entrar');
    await p.locator('.gato-aula').click();
    const sugiere = await p.locator('.bocadillo a').waitFor({ state: 'visible', timeout: 20000 }).then(() => true, () => false);
    if (!sugiere) mal('el gato no sugiere un recurso');
    else {
      await p.locator('.bocadillo a').click();
      await p.waitForTimeout(300);
      if (!(await p.evaluate(() => { const d = document.querySelector('#ficha'); return d.open && DONDE().endsWith('/' + d.dataset.id) && document.querySelectorAll('.gato-aula').length === 1; }))) mal('la sugerencia del gato no abre la ficha ampliada');
      // al cerrarla queda la dirección del aula, para que al recargar no se vuelva a abrir
      await p.keyboard.press('Escape');
      await p.waitForTimeout(200);
      if (await p.evaluate(() => document.querySelector('#ficha').open || DONDE().split('/').length > 2 || DONDE().split('/').pop() === document.querySelector('#ficha').dataset.id)) mal('al cerrar la ficha ampliada no queda la dirección del aula');
    }
    // En la ficha ampliada, las aulas de «Está en» la cierran y llevan al recurso en esa aula, también a la que ya se ve
    for (const cual of [0, 1]) {
      const ida = await p.evaluate(() => { const f = [...document.querySelectorAll('.app')].find((x) => x.dataset.temas.split(' ').length > 1 && x.dataset.temas.split(' ')[0].includes(':')); const [t, ap] = f.dataset.temas.split(' ')[0].split(':'); return `${t}/${ap}/${f.dataset.id}`; });
      await p.evaluate(() => { va(''); }); await p.waitForTimeout(300);
      await p.evaluate((h) => { va(h); }, ida); await p.waitForTimeout(900);
      const enlaceAula = p.locator('#ficha .donde a').nth(cual), destino = await enlaceAula.getAttribute('href');
      await enlaceAula.click(); await p.waitForTimeout(900);
      const va = await p.evaluate((d) => { const id = d.split('/').pop(), f = document.querySelector(`#contenido .app[data-id="${id}"]`), r = f?.getBoundingClientRect(); return !document.querySelector('#ficha').open && DONDE().split('/')[0] === d.split('/')[0] && document.querySelector('#contenido .escena') && r.top < innerHeight && r.bottom > 0; }, destino);
      if (!va) mal(`«Está en» no cierra la ficha y lleva a ${destino}`);
    }
    // Los documentos con PDF o EPUB se pueden leer en PageKeeper; los demás recursos no lo ofrecen
    for (const [h, si] of [['leer/guias/miae', true], ['leer/apuntes/biologia-1', false]]) {
      await p.evaluate(() => { va(''); }); await p.waitForTimeout(300);
      await p.evaluate((x) => { va(x); }, h); await p.waitForTimeout(900);
      const va = await p.evaluate(() => document.querySelector('#ficha[open]') && (document.querySelector('#ficha a[href*=pagekeeper]')?.href || ''));
      if (va === null || (si ? !/^https:\/\/pagekeeper\.github\.io\/#libro=https%3A.+&nombre=MIAE/.test(va) : va)) mal(`el botón de PageKeeper en ${h}: ${va}`);
      // En el móvil, los botones de la ficha están a la vista al abrirla, sin deslizar (ADR 19)
      if (ancho === 390 && !(await p.evaluate(() => { const b = document.querySelector('#ficha .ficha-botones').getBoundingClientRect(), t = document.querySelector('#ficha .ficha-texto > p').getBoundingClientRect(); return b.bottom <= innerHeight && t.bottom <= b.top; }))) mal(`en ${h}, los botones de la ficha no se ven al abrirla o tapan de qué trata`);
      await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    }
    // Los documentos se leen en el lector (ADR 32): se abre desde la ficha, pasa página, busca, recuerda por dónde se iba y al cerrarlo se vuelve a ella
    await p.evaluate(() => { va(''); }); await p.waitForTimeout(300);
    await p.evaluate(() => { va('leer/libros/ia-dua'); }); await p.waitForTimeout(900);
    if (!(await p.evaluate(() => /9/.test(document.querySelector('#ficha .datos-doc')?.textContent) && document.querySelector('#ficha .cita a')?.href.startsWith('https://doi.org/')))) mal('la ficha de un documento no dice sus páginas o cómo citarlo');
    await p.locator('#ficha .leer-aqui').click();
    if (!(await p.waitForFunction(() => document.querySelector('.lec.lista .lec-cara canvas'), null, { timeout: 20000 }).catch(() => null))) mal('el lector no abre el documento');
    else {
      const hoja = () => p.locator('.lec-pie input').inputValue();
      await p.waitForTimeout(400);
      await revisar('lector');
      await p.locator('.lec-sig').click(); await p.waitForTimeout(1100);
      if (await hoja() !== '2') mal(`el lector no pasa de página: ${await hoja()}`);
      await p.locator('.lec-a-indice').click(); await p.waitForTimeout(300); await revisar('índice del lector');
      if ((await p.locator('#lec-entradas button').count()) < 9) mal('el lector no enseña el índice');
      await p.locator('.lec-cerrar-indice').click();
      if (await p.locator('.lec-a-buscar').isVisible()) await p.locator('.lec-a-buscar').click();
      await p.locator('.lec-buscar input').fill('coevaluación'); await p.waitForTimeout(400); await p.keyboard.press('Enter');
      if (!(await p.waitForFunction(() => document.querySelector('.lec-marca'), null, { timeout: 8000 }).catch(() => null))) mal('el lector no señala lo buscado');
      const iba = await hoja();
      await p.locator('.lec-cerrar').click(); await p.waitForTimeout(500);
      const queda = await p.evaluate(() => [document.querySelector('#lector').open, document.querySelector('#ficha').open, document.querySelector('#ficha .leer-aqui')?.textContent, DONDE()].join(' '));
      if (!queda.startsWith('false true') || !queda.includes(` ${iba} `) || !queda.endsWith('leer/libros/ia-dua')) mal(`al cerrar el lector no se vuelve a la ficha con la página apuntada: ${queda}`);
      await p.evaluate(() => localStorage.removeItem('bilateria-lecturas'));
    }
    // La novela es un EPUB (ADR 33): se abre en el mismo lector, se pasa la página y la ficha dice por dónde se iba
    await p.evaluate(() => { va(''); }); await p.waitForTimeout(300);
    await p.evaluate(() => { va('leer/libros/profesor-no-existia'); }); await p.waitForTimeout(900);
    if (!(await p.evaluate(() => document.querySelector('#ficha .datos-doc')?.textContent === 'EPUB'))) mal('la ficha de la novela no dice que es un EPUB');
    await p.locator('#ficha .leer-aqui').click();
    if (!(await p.waitForFunction(() => document.querySelector('.lec.lista .a-la-vista iframe'), null, { timeout: 30000 }).catch(() => null))) mal('el lector no abre la novela');
    else {
      await p.waitForTimeout(400); await revisar('novela');
      await p.locator('.lec-pie input').fill('40'); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
      const va = await p.locator('.lec-pie input').inputValue();
      await p.locator('.lec-cerrar').click(); await p.waitForTimeout(500);
      const dice = await p.evaluate(() => document.querySelector('#ficha .leer-aqui')?.textContent || '');
      if (Math.abs(va - 40) > 3 || !dice.includes(va + ' %')) mal(`la novela no recuerda por dónde se iba: ${va}, «${dice}»`);
      await p.evaluate(() => localStorage.removeItem('bilateria-lecturas'));
    }
    // Un EPUB se abre con el tamaño elegido en «Accesibilidad»; dentro se puede cambiar, y al volver sigue el del libro (ADR 35)
    const abrirNovela = async (letra) => {
      await p.evaluate((n) => { const d = document.documentElement.dataset; if (n > 1) d.letra = n; else delete d.letra; }, letra); await p.waitForTimeout(200);
      // en otro paso, como lo hace una persona: los dos a la vez, desde abajo, dejan a Firefox con la página desplazada
      await p.evaluate(() => va('')); await p.waitForTimeout(200);
      await p.evaluate(() => { va('documento/profesor-no-existia'); });
      await p.waitForFunction(() => document.querySelector('.lec.lista .a-la-vista iframe'), null, { timeout: 30000 }).catch(() => mal('el lector no abre la novela con otro tamaño'));
      await p.waitForTimeout(300);
      return (await p.locator('.lec-cien').textContent()).trim();
    };
    const cierraNovela = async () => { await p.locator('.lec-cerrar').click(); await p.waitForTimeout(400); };
    const tamanos = [await abrirNovela(4)];
    await p.keyboard.press('-'); await p.waitForTimeout(400); await cierraNovela();
    tamanos.push(await abrirNovela(4)); await cierraNovela();
    tamanos.push(await abrirNovela(1)); await cierraNovela();
    if (tamanos.join() !== '150 %,140 %,100 %') mal(`la novela no sigue el tamaño del texto: ${tamanos}`);
    await p.evaluate(() => { localStorage.removeItem('bilateria-lecturas'); va(''); });
    // El buscador encuentra lo que dicen por dentro y abre esa página, con lo buscado señalado
    await p.evaluate(() => { va('buscar=coevaluación fiscalizada'); });
    const dentro = p.locator('#contenido .hallado').first();
    if (!(await dentro.waitFor({ timeout: 8000 }).then(() => 1, () => 0))) mal('el buscador no encuentra lo que dicen los documentos');
    else {
      await revisar('lo hallado en los documentos');
      const suya = (await dentro.locator('.abrir').getAttribute('href')).split('/').pop();
      await dentro.locator('.abrir').click();
      if (!(await p.waitForFunction((n) => document.querySelector('.lec.lista .lec-marca') && document.querySelector('.lec-pie input').value === n, suya, { timeout: 20000 }).catch(() => null))) mal('lo hallado en un documento no se abre en su página');
      await p.locator('.lec-cerrar').click(); await p.waitForTimeout(400);
      await p.evaluate(() => localStorage.removeItem('bilateria-lecturas'));
    }
    // Un enlace a una ficha abre su aula con la ficha ampliada encima (se elige antes de salir: en la portada no queda ninguna)
    const aFicha = await p.evaluate(() => { const f = [...document.querySelectorAll('.app')].find((x) => x.dataset.temas.split(' ')[0].includes(':')); const [t, ap] = f.dataset.temas.split(' ')[0].split(':'); return [`${t}/${ap}/${f.dataset.id}`, f.dataset.id]; });
    await p.evaluate(() => { va(''); });
    await p.waitForTimeout(200);
    await p.evaluate((h) => { va(h); }, aFicha[0]);
    await p.waitForTimeout(900);
    if (!(await p.evaluate((id) => document.querySelector('#ficha').open && document.querySelector('#ficha').dataset.id === id, aFicha[1]))) mal('un enlace a una ficha no la abre ampliada');
    await p.keyboard.press('Escape');
    await p.waitForTimeout(200);
    await p.evaluate(() => { va('leer'); });
    await p.waitForTimeout(300);
    // En la Biblioteca duerme bajo la mesa, en lugar del dibujado: susurra una sugerencia y, al pulsarlo, otra
    await p.waitForTimeout(400);
    const susurra = () => p.evaluate(() => [document.querySelectorAll('.gato-aula.dormilon.dentro').length === 1 && document.querySelector('.con-gato') && /Nuevo en la Biblioteca|leído|abierto todo/.test(document.querySelector('.bocadillo small')?.textContent), document.querySelector('.bocadillo a')?.getAttribute('href')]);
    const s1 = await susurra(); await p.locator('.gato-aula').click(); await p.waitForTimeout(300); const s2 = await susurra();
    if (!s1[0] || !s2[0] || !s1[1]?.startsWith('#leer/') || s1[1] === s2[1]) mal(`el gato de la Biblioteca no sugiere (${s1}; ${s2})`);
    // El buzón (ADR 25): se ve entero, sin tapar aulas ni el quiosco; se escribe, se envía y, si falla, no se pierde lo escrito
    await p.goto(base + '#'); await p.waitForTimeout(150);
    const tapaBuzon = await p.evaluate(() => { const piezas = [...document.querySelectorAll('.buzon-fachada .dibujo-buzon, .buzon-fachada > span')].map((n) => n.getBoundingClientRect());
      return piezas.some((c) => !c.width || c.left < 0 || c.right > innerWidth) ? 'no se ve entero' : [...document.querySelectorAll('.aula, .quiosco, .rotulo-quiosco')].filter((n) => { const r = n.getBoundingClientRect(); return piezas.some((c) => c.left < r.right - 3 && c.right > r.left + 3 && c.top < r.bottom - 3 && c.bottom > r.top + 3); }).map((n) => n.id || n.className).join(', '); });
    if (tapaBuzon) mal(`el buzón: ${tapaBuzon}`);
    // y en escritorio tiene su hueco: ni pegado a la escuela ni a la prensa, con el pie dentro del césped
    const hueco = await p.evaluate(() => { if (innerWidth <= 1000) return ''; const r = (s) => document.querySelector(s).getBoundingClientRect(), b = r('.buzon-fachada .dibujo-buzon'), c = r('#portada + .cesped');
      return b.left - r('.plantas').right < 12 || r('.quiosco').left - b.right < 12 ? 'está apretado' : b.bottom < c.top + 8 || b.bottom > c.bottom ? 'no está en el césped' : ''; });
    if (hueco) mal(`el buzón ${hueco}`);
    let estadoBuzon = 429, cartas = [];
    await p.route('**/buzon/enviar.php', (r) => { cartas.push(new URLSearchParams(r.request().postData())); return r.fulfill({ status: estadoBuzon, headers: { 'access-control-allow-origin': '*' }, body: '{}' }); });
    await p.locator('.buzon-fachada .dibujo-buzon').click();
    await p.waitForTimeout(150);
    if (await p.evaluate(() => DONDE() !== '#buzon' || !document.querySelector('#buzon').open || !document.querySelector('#buzon .sobre-recurso').hidden)) mal('el buzón de la fachada no abre su hoja');
    await revisar('buzón');
    await p.locator('.enviar-buzon').click();
    if (cartas.length) mal('el buzón envía un mensaje vacío');
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    if (await p.evaluate(() => DONDE() || document.querySelector('#buzon').open)) mal('el buzón no se cierra con Escape');
    await p.goto(base + '#' + temas[0].id); await p.waitForTimeout(150);
    const suFicha = await p.evaluate(() => { const f = document.querySelector('#contenido .app'); f.querySelector('.abrir').click(); return { id: f.dataset.id, nombre: f.querySelector('strong').textContent }; });
    await p.locator('#ficha .avisar').click(); await p.waitForTimeout(150);
    if ((await p.locator('#buzon .sobre-recurso b').innerText()) !== suFicha.nombre) mal('«Avisar de un fallo» no pone el recurso en el buzón');
    await p.locator('#buzon-mensaje').fill('Prueba'); await p.locator('#buzon-contacto').fill('ana@example.org');
    await p.locator('.enviar-buzon').click(); await p.waitForTimeout(200);
    if (!(await p.locator('.aviso-buzon').innerText()) || (await p.locator('#buzon-mensaje').inputValue()) !== 'Prueba') mal('si el buzón falla, no avisa o pierde lo escrito');
    await revisar('buzón con aviso');
    estadoBuzon = 200; await p.locator('.enviar-buzon').click(); await p.waitForTimeout(200);
    const carta = cartas.at(-1);
    if (cartas.length !== 2 || carta.get('m') !== 'Prueba' || carta.get('c') !== 'ana@example.org' || carta.get('r') !== suFicha.id || carta.get('tr') !== suFicha.nombre || carta.get('apodo')) mal('el buzón no envía lo escrito');
    if (!(await p.locator('#buzon .enviado p').innerText()).includes('ana@example.org')) mal('el buzón no confirma el envío');
    await revisar('buzón enviado');
    await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    if (!(await p.evaluate(() => document.querySelector('#ficha').open && !document.querySelector('#buzon').open))) mal('al cerrar el buzón no se vuelve a la ficha');
    await p.locator('#ficha .avisar').click(); await p.locator('.nota-buzon a').click(); await p.waitForTimeout(200);
    if (await p.evaluate(() => DONDE() !== '#creditos' || document.querySelector('#buzon').open || document.querySelector('#ficha').open)) mal('«Privacidad» del buzón no lleva a los créditos');
    await p.unroute('**/buzon/enviar.php');
    await p.goto(base + '#'); await p.waitForTimeout(150);
    // Los libros de la valla llevan a su ficha, con la reseña, los precios y «Ver en Amazon» (ADR 40)
    for (const id of ['pau-macs', 'libro-r']) {
      await p.evaluate(() => { va(''); scrollTo(0, 0); }); await p.waitForTimeout(150);
      await p.locator('.anuncio-' + id).click();
      await p.waitForFunction(() => document.querySelector('#ficha').open, null, { timeout: 5000 }).catch(() => mal(`${id}: la valla no abre su ficha`));
      if (await p.evaluate((t) => document.querySelectorAll('#ficha .ficha-texto > p').length < 2 || !/\d/.test(document.querySelector('#ficha .precios')?.textContent) || document.querySelector('#ficha .abrir-app').textContent.trim() !== t, 'Ver en Amazon')) mal(`${id}: la ficha no enseña la reseña, los precios o «Ver en Amazon»`);
      await revisar('ficha de ' + id);
      await p.keyboard.press('Escape'); await p.waitForTimeout(150);
    }
    // El hormiguero, el ciprés y el pino (ADR 41 y 42): en pantallas anchas se pulsan; su ficha se ve entera, con las fotos, y se cierra
    for (const [id, donde] of [['hormiguero', '.ver-hormiguero'], ['cipres', '.cipres-pared path'], ['pino', '.pino .mece-copa ellipse:nth-of-type(8)']]) {
      await p.goto(base + '#'); await p.waitForTimeout(150);
      // Los árboles se mecen: se pulsa donde están, arriba, sin esperar a que paren
      if (ancho > 1000) { const r = await p.locator(donde).first().boundingBox(); await p.mouse.click(r.x + r.width / 2, r.y + r.height * (id === 'cipres' ? .25 : .5)); } else await p.goto(base + '#' + id);
      await p.waitForFunction((id) => document.getElementById(id).open && [...document.querySelectorAll(`#${id} img`)].filter((x) => x.complete && x.naturalWidth).length === 2, id, { timeout: 6000 }).catch(() => mal(`${id}: no abre su ficha con las fotos`));
      await revisar(id);
      await p.keyboard.press('Escape');
      await p.waitForFunction((id) => !document.getElementById(id).open && DONDE() !== '#' + id, id, { timeout: 8000 }).catch(() => mal(`${id}: no se cierra`));
    }
    // El animal de cada aula (ADR 43) no está siempre: con el sorteo perdido, no sale (en el salón queda el aplique), y en la fachada no se ve
    await p.evaluate(() => { window.AZAR = Math.random; Math.random = () => .34; va(''); });
    if (await p.evaluate(() => [...document.querySelectorAll('.ser-dibujado')].some((x) => getComputedStyle(x).visibility !== 'hidden'))) mal('se ven los animales en la fachada');
    for (const aula of ['organizar', 'salon']) {
      await p.evaluate((x) => { va(x); }, aula); await p.waitForTimeout(300);
      if (await p.evaluate((x) => DONDE() !== '#' + x || document.querySelector('.ser-aula') || (x === 'salon' && !document.querySelector('.bajo-aplique').getBoundingClientRect().height), aula)) mal(`${aula}: sale su animal sin haberle tocado, o falta el aplique`);
      if (aula === 'salon') await revisar('salón sin animal');
    }
    // Con el sorteo ganado: se pulsa dentro, también en el móvil; su ficha tiene las dos fotos y al cerrarla se sigue en el aula
    await p.evaluate(() => { va(''); Math.random = () => .33; });
    for (const aula of await p.evaluate(() => [...document.querySelectorAll('symbol .ser-dibujado')].map((x) => x.closest('symbol').id.slice(2)))) {
      await p.evaluate((x) => { va(x); }, aula);
      const animal = p.locator('#contenido .ser-aula, .ser-aula').first(); await animal.waitFor({ timeout: 5000 }).catch(() => mal(`${aula}: no tiene su animal`));
      await animal.scrollIntoViewIfNeeded(); await animal.click({ timeout: 5000 }).catch(() => mal(`${aula}: su animal no se puede pulsar`));
      await p.waitForFunction(() => document.querySelector('#ser').open && document.querySelector('#ser-titulo').textContent && document.querySelectorAll('#ser dt').length > 3 && [...document.querySelectorAll('#ser img')].filter((x) => x.complete && x.naturalWidth).length === 2, null, { timeout: 6000 }).catch(() => mal(`${aula}: el animal no abre su ficha con las fotos`));
      // La accesibilidad, en tres (las demás fichas tienen la misma estructura); que no se salga de la pantalla, en todas
      if (['organizar', 'textos', 'salon'].includes(aula)) await revisar('animal de ' + aula);
      else if (await p.evaluate(() => { const v = document.querySelector('#ser'); return document.documentElement.scrollWidth > innerWidth || v.scrollWidth > v.clientWidth; })) mal(`${aula}: la ficha de su animal se sale de la pantalla`);
      await p.keyboard.press('Escape');
      await p.waitForFunction((x) => !document.querySelector('#ser').open && DONDE().split('/')[0] === '#' + x && document.querySelector('.ser-aula'), aula, { timeout: 8000 }).catch(() => mal(`${aula}: al cerrar la ficha de su animal no se sigue en el aula`));
    }
    await p.evaluate(() => { Math.random = window.AZAR; });
    // Con el enlace a su ficha, el animal está siempre, aunque el sorteo se pierda
    await p.goto('about:blank'); await p.goto(base + '#ser/abeja'); await p.evaluate(() => { Math.random = () => .9; }); await p.waitForFunction(() => document.querySelectorAll('#ser dt').length > 3, null, { timeout: 6000 }).catch(() => mal('el enlace a la ficha de un animal no la abre'));
    await p.keyboard.press('Escape');
    await p.waitForFunction(() => DONDE() === '#ia' && !document.querySelector('#ser').open && document.querySelector('.ser-aula'), null, { timeout: 8000 }).catch(() => mal('al cerrar la ficha de un animal abierta desde un enlace no se queda en su aula'));
    // El nombre del pie lleva a «Sobre el autor», con su título y los enlaces de fuera en otra pestaña
    await p.evaluate(() => { va(''); scrollTo(0, 0); });
    await p.waitForTimeout(100);
    await p.locator('footer a[href="#autor"]').click();
    await p.waitForTimeout(150);
    if (await p.evaluate(() => DONDE() !== '#autor' || !document.querySelector('#contenido .escena use[href="#d-despacho"]') || !document.querySelector('#contenido .salir-arriba') || !document.querySelector('#contenido .plano') || !document.querySelector('#contenido .perfiles a')
      || [...document.querySelectorAll('#contenido .autor a')].some((a) => !a.getAttribute('href').startsWith('#') && a.target !== '_blank'))) mal('el pie no lleva a «Sobre el autor»');
    // un solo corcho a la vista, en la pared o abajo, y sin pisar la placa
    if (await p.evaluate(() => { const c = [...document.querySelectorAll('#contenido .perfiles')].filter((x) => x.checkVisibility()); if (c.length !== 1) return true;
      const a = c[0].getBoundingClientRect(), b = document.querySelector('#contenido .placa').getBoundingClientRect(); return a.left < b.right && a.top < b.bottom && b.top < a.bottom; })) mal('el corcho de los perfiles no se ve bien');
    await revisar('autor');
    for (const h of ['nuevas', 'azar', 'creditos']) {
      await p.evaluate((x) => { va(x); }, h);
      await p.waitForTimeout(80);
      if (h !== 'creditos' && (await p.locator('#contenido .app').count()) < 3) mal(`${h} no muestra aplicaciones`);
      await revisar(h);
    }
    // Una etiqueta lleva a la ficha en su aula, a la vista y sin ampliarla, y las elegidas se comparten con un enlace que las muestra
    // (en el móvil, las etiquetas salen en lo buscado, no en las aulas; ADR 31)
    await p.evaluate((x) => { va(x); }, ancho === 390 ? 'buscar=chatbots' : 'ia');
    await p.waitForTimeout(100);
    await p.locator('#contenido .donde a:visible').first().click();
    await p.waitForTimeout(150);
    if (!(await p.evaluate(() => { const id = DONDE().split('/').pop(), f = document.querySelector(`#contenido .app[data-id="${CSS.escape(id)}"]`), r = f?.getBoundingClientRect();
      return f && !document.querySelector('#ficha').open && r.top < innerHeight && r.bottom > 0; }))) mal('la etiqueta no lleva a la ficha en su aula');
    await revisar('ficha en su aula');
    // El aula en la que se está se comparte con su página propia (ADR 21)
    await comparte(p.locator('.linea .acciones'), 'aula', await p.evaluate(() => location.origin + '/aula/' + DONDE().slice(1).split('/')[0] + '/'));
    await p.locator('.linea .acciones').click();
    await p.getByText('Elegir varios recursos').click();
    for (const i of [0, 1]) await p.locator('#contenido .app .abrir').nth(i).click();
    if ((await p.locator('#barra p').innerText()) !== '2 recursos') mal('no se pueden elegir varias');
    await revisar('eligiendo');
    const dos = await p.locator('#contenido .app').evaluateAll((x) => x.slice(0, 2).map((y) => y.dataset.id).join(','));
    await p.getByText('Salir', { exact: true }).click();
    await p.evaluate((x) => { va('apps=' + x); }, dos);
    await p.waitForTimeout(100);
    if ((await p.locator('#contenido .app').count()) !== 2) mal('el enlace de varias no las muestra');
    await revisar('selección');
    // El viento (ADR 29) mueve la bandera y, donde se ven, los árboles; con el movimiento reducido, nada
    await p.evaluate(() => { va(''); }); await p.waitForTimeout(150);
    const sopla = () => p.evaluate(() => ['.bandera'].map((x) => getComputedStyle(document.querySelector(x)).animationName).join());
    const quieta = await sopla(); await p.emulateMedia({ reducedMotion: 'no-preference' }); const mueve = await sopla(); await p.emulateMedia({ reducedMotion: 'reduce' });
    if (quieta !== 'none' || mueve !== 'viento-bandera') mal(`el viento no va como debe (${quieta}; ${mueve})`);
    // Las fiestas (ADR 36): solo si se piden; no ensanchan la página, no tapan los enlaces y no salen dentro de un aula
    if (await p.locator('.fiesta').count()) mal('la fiesta sale en las pruebas sin pedirla');
    for (const [f, n] of [['nieve', 2], ['ano', 1]]) {
      await p.goto(base + '?lang=es&fiesta=' + f); await p.waitForTimeout(900);
      const x = await p.evaluate(() => { const r = document.querySelector('#letrero').getBoundingClientRect();
        return { lienzos: document.querySelectorAll('.fiesta').length, ancha: document.documentElement.scrollWidth > innerWidth, libre: Boolean(document.elementFromPoint(r.x + r.width / 2, r.y + 12)?.closest('#letrero')) || r.top > innerHeight, feliz: document.querySelector('.feliz > span')?.textContent || '' }; });
      if (x.lienzos !== n || x.ancha || !x.libre || (f === 'ano') !== /^¡Feliz 20\d\d!$/.test(x.feliz)) mal(`la fiesta «${f}» no va como debe (${JSON.stringify(x)})`);
      // El sonido de los fuegos no se baja ni suena hasta que se pide; sin movimiento no se ofrece
      if (f === 'ano') {
        const boton = p.locator('.feliz button'); let bajado = 0; const mira = (r) => { if (r.url().endsWith('/fuegos.mp3')) bajado++; }; p.on('request', mira);
        const escondido = !(await boton.isVisible()); await p.emulateMedia({ reducedMotion: 'no-preference' }); await p.waitForTimeout(300);
        const antes = bajado; await boton.click(); await p.waitForTimeout(400);
        if (!escondido || antes || bajado !== 1 || !(await boton.evaluate((b) => b.classList.contains('suena')))) mal(`el sonido de los fuegos no va como debe (${escondido}, ${antes}, ${bajado})`);
        await boton.click(); p.off('request', mira); await p.emulateMedia({ reducedMotion: 'reduce' });
      }
      await p.evaluate(() => { va('mates'); }); // en Firefox tarda unos 130 ms en irse, y más con varios procesos a la vez
      for (let i = 0; i < 20 && await p.locator('.fiesta:visible, .feliz:visible').count(); i++) await p.waitForTimeout(100);
      if (await p.locator('.fiesta:visible, .feliz:visible').count()) mal(`la fiesta «${f}» sale dentro de un aula`);
    }
    // La puerta «Todo» lleva al vestíbulo (ADR 24), con todos los recursos en grupos de letras
    await p.goto(base + '?lang=es'); await p.locator('.plantas > .puerta').click(); await p.waitForTimeout(700);
    const todo = await p.evaluate(() => { const ids = [...document.querySelectorAll('#contenido .app')].map((f) => f.dataset.id);
      return { sala: Boolean(document.querySelector('#contenido .escena.vestibulo .calle')), hay: ids.length, sinRepetir: new Set(ids).size, suma: [...document.querySelectorAll('#contenido .rotulo small')].reduce((s, n) => s + parseInt(n.textContent, 10), 0),
        total: parseInt(document.querySelector('.aula-total b').textContent, 10), puerta: document.querySelector('.plano [aria-current]')?.getAttribute('href') }; });
    if (!todo.sala || todo.puerta !== '#todas') mal('«Todo» no lleva al vestíbulo');
    if (new Set([todo.hay, todo.sinRepetir, todo.suma, todo.total]).size > 1) mal('las cifras del vestíbulo no cuadran: ' + JSON.stringify(todo));
    await revisar('vestíbulo');
    await p.locator('.letras button').last().click(); await p.waitForTimeout(1500);
    if (!(await p.evaluate(() => { const r = [...document.querySelectorAll('#contenido .rotulo')].at(-1).getBoundingClientRect(); return r.top >= 0 && r.top < innerHeight / 2; }))) mal('la última letra del vestíbulo no lleva a su grupo');
    // El gato está en su caja (ADR 28): se asoma y, al pulsarlo, se esconde y vuelve con otra cosa
    await p.evaluate(() => scrollTo(0, 0)); await p.locator('.bocadillo a').waitFor({ state: 'visible', timeout: 8000 }).catch(() => {});
    const desdeLaCaja = () => p.evaluate(() => document.querySelector('.en-caja.dentro.fuera .asoma') && document.querySelector('.bocadillo a')?.getAttribute('href'));
    // se presenta solo la primera vez que habla desde que se abre la página
    const dice = () => p.locator('.bocadillo small').textContent({ timeout: 5000 }).catch(() => '');
    const sale = await desdeLaCaja(), saluda = await dice(); await p.locator('.gato-aula').click(); await p.waitForTimeout(500); const vuelveASalir = await desdeLaCaja();
    if (!saluda.startsWith('Soy Schrödinger.') || /Schrödinger/.test(await dice())) mal(`el gato no se presenta, o se presenta dos veces (${saluda})`);
    if (!sale || !vuelveASalir || sale === vuelveASalir) mal(`el gato no sugiere desde su caja (${sale}, ${vuelveASalir})`);
    await p.locator('.bocadillo a').click({ timeout: 8000 }).catch(() => mal('el gato no sugiere nada en el vestíbulo')); await p.waitForTimeout(400);
    if (await p.evaluate(() => !DONDE().startsWith('#todas/') || !document.querySelector('#ficha').open)) mal('la sugerencia del gato en el vestíbulo no abre su ficha');
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    await p.fill('#q', 'estadística');
    await p.waitForTimeout(150);
    if (!(await p.locator('#contenido .app').count())) mal('el buscador no encuentra «estadística»');
    // El blog también: sus artículos salen después, las casillas los quitan y sus etiquetas buscan los que las llevan
    await p.fill('#q', 'latex');
    await p.waitForTimeout(150);
    if (!(await p.locator('#contenido .articulo').count()) || !(await p.locator('#contenido .app:not(.articulo)').count())) mal('«latex» no encuentra aplicaciones y artículos');
    await revisar('búsqueda');
    // Los resultados salen en la conserjería (ADR 23): la sala no se rehace al escribir, y el corcho, el plano y el letrero del blog cuentan lo que se ve
    if (!(await p.locator('#contenido .escena.conserjeria use[href="#d-conserjeria"]').count())) mal('la búsqueda no está en la conserjería');
    await p.evaluate(() => { window.__sala = document.querySelector('.escena.conserjeria'); });
    await p.fill('#q', 'late'); await p.waitForTimeout(100); await p.fill('#q', 'latex'); await p.waitForTimeout(150);
    const cuenta = await p.evaluate(() => { const n = (s) => document.querySelectorAll('#contenido ' + s).length, cifra = (s) => parseInt(document.querySelector('#contenido ' + s)?.textContent || '0', 10);
      return { misma: window.__sala === document.querySelector('.escena.conserjeria'), total: n('.rejilla > *') === cifra('.aula-total b'), blog: n('.articulo') === cifra('.letrero-plano b'), aulas: n('.plantas-plano a.con') }; });
    if (!cuenta.misma) mal('la conserjería se rehace al escribir');
    if (!cuenta.total || !cuenta.blog || !cuenta.aulas) mal('las cifras de la conserjería no son las de los resultados: ' + JSON.stringify(cuenta));
    await p.locator('.letrero-plano').click(); await p.waitForTimeout(400);
    if (await p.evaluate(() => !document.querySelector('#tablon').open || document.querySelector('#q-blog').value !== 'latex' || !document.querySelector('#tablon .encontrados').children.length)) mal('el letrero del plano no abre el tablón con lo buscado');
    await p.locator('#tablon .cerrar').click(); await p.waitForTimeout(400);
    if (await p.evaluate(() => document.querySelector('#tablon').open || DONDE() !== '#buscar=latex')) mal('al cerrar el tablón no se vuelve a la búsqueda');
    // Las fichas no llevan botón de compartir: pulsarlas abre la ficha ampliada, que se comparte y se cierra con Escape
    if (await p.locator('#contenido .app > .compartir').count()) mal('quedan fichas o artículos con botón de compartir');
    const primera = p.locator('#contenido .app:not(.articulo)').first();
    const suEnlace = await primera.locator('.abrir').evaluate((a) => a.href);
    await primera.locator('.abrir').click();
    await p.waitForTimeout(200);
    if (!(await p.evaluate(() => document.querySelector('#ficha').open))) mal('pulsar la ficha no abre la ficha ampliada');
    else {
      await revisar('ficha ampliada');
      if (!(await p.locator('#ficha .objeto .captura').count())) mal('la ficha ampliada no enseña el recurso en su objeto');
      if ((await p.locator('#ficha .abrir-app').getAttribute('href')) !== suEnlace) mal('«Abrir» de la ficha ampliada no lleva a la aplicación');
      // La dirección y lo que se copia son los de la ficha; el del recurso, en «Enlace a la aplicación» o «al recurso» (ADR 34)
      const [suAula, ...suSitio] = (await primera.locator('.donde a').first().getAttribute('href')).slice(1).split('/');
      if (await p.evaluate((s) => DONDE() !== s, `#${suAula}/${suSitio.join('/')}`)) mal('al pulsar una ficha, la dirección no pasa a ser la suya');
      await comparte(p.locator('#ficha .ficha-botones .compartir'), 'ficha ampliada', await p.evaluate(([a, s]) => `${location.origin}/aula/${a}/#${s}`, [suAula, suSitio.join('/')]));
      await p.locator('#ficha .ficha-botones .compartir').click();
      await p.locator('#menu').getByText(/^Enlace (a la aplicación|al recurso)/).click(); await p.waitForTimeout(100);
      if ((await p.evaluate(() => window.copiado)) !== suEnlace) mal('el enlace directo no copia el del recurso');
      await p.waitForFunction(() => !document.querySelector('#menu').matches(':popover-open'), null, { timeout: 4000 }).catch(() => {});
      await p.keyboard.press('Escape');
      await p.waitForTimeout(200);
      if (await p.evaluate(() => document.querySelector('#ficha').open)) mal('la ficha ampliada no se cierra con Escape');
      if (await p.evaluate(() => DONDE() !== '#buscar=latex')) mal('al cerrar una ficha pulsada no se vuelve a lo que se veía');
      // elegir varias desde ella la cierra, para poder marcar las demás
      await primera.locator('.abrir').click();
      await p.waitForTimeout(200);
      await p.locator('#ficha .ficha-botones .compartir').click();
      await p.locator('#menu').getByText('Elegir varios recursos').click();
      await p.waitForTimeout(200);
      if (await p.evaluate(() => document.querySelector('#ficha').open || !document.body.classList.contains('eligiendo'))) mal('elegir varias desde la ficha ampliada no la cierra');
      await p.getByText('Salir', { exact: true }).click();
    }
    await p.locator('#en-blog').click();
    if (await p.locator('#contenido .articulo').count()) mal('la casilla del blog no quita los artículos');
    await p.locator('#en-blog').click();
    await p.locator('#en-apps').click(); await p.locator('#en-biblioteca').click();
    if (await p.locator('#contenido .app:not(.articulo)').count()) mal('las casillas no quitan las aplicaciones');
    await p.locator('#en-apps').click(); await p.locator('#en-biblioteca').click();
    const etiqueta = p.locator('#contenido .articulo .donde a').first(), nombre = await etiqueta.innerText();
    await etiqueta.click();
    await p.waitForTimeout(200);
    if ((await p.inputValue('#q')) !== nombre || !(await p.locator('#contenido .articulo').count())) mal('la etiqueta de un artículo no busca los que la llevan');
    await p.fill('#q', 'zzzz');
    await p.waitForTimeout(150);
    if (!/Ningún/.test(await p.locator('#rotulo').innerText())) mal('el buscador no avisa cuando no hay resultados');
    // Lo dicho de otra forma también se encuentra y, si no hay nada exacto, sale lo más parecido sin contarlo como resultado (ADR 30)
    const busca = async (q) => { await p.evaluate((x) => va('buscar=' + encodeURIComponent(x)), q); await p.waitForFunction((x) => document.querySelector('#rotulo')?.textContent.includes(x), q, { timeout: 5000 });
      return p.evaluate(() => ({ ids: [...document.querySelectorAll('#contenido .filas:not(.parecidas) .app')].map((f) => f.dataset.id), parecidas: document.querySelectorAll('#contenido .parecidas .app').length, apps: document.querySelector('[data-en=apps]').firstChild.textContent })); };
    const dicho = await busca('sortear alumnos'); if (!dicho.ids.includes('selector-nombres')) mal('«sortear alumnos» no encuentra el selector de nombres');
    const exacta = await busca('"sortear alumnos"'); if (exacta.ids.length || exacta.parecidas) mal('una frase entre comillas encuentra lo que no la lleva');
    const cerca = await busca('calcular nota media de la evaluación'); if (!cerca.parecidas || cerca.apps !== '0') mal('sin nada exacto, no sale lo más parecido: ' + JSON.stringify(cerca));
    // En el móvil, las fichas van una por fila, la Biblioteca en columnas y el buscador ocupa la fila al usarlo (ADR 31)
    if (ancho === 390) {
      const filas = async (id) => { await p.evaluate((x) => va(x), id); await p.waitForTimeout(250); return p.evaluate(() => { const f = [...document.querySelectorAll('#contenido .rejilla .app')]; return { una: f[0].offsetTop !== f[1].offsetTop, extras: f.some((e) => [...e.querySelectorAll(':scope > .relacion, :scope > .tambien')].some((x) => x.offsetHeight)) }; }); };
      const mates = await filas('mates'), leer = await filas('leer');
      if (!mates.una || mates.extras || leer.una) mal('las fichas del móvil no van como deben: ' + JSON.stringify({ mates, leer }));
      await p.locator('#q').focus(); const ancha = await p.evaluate(() => document.querySelector('#q').offsetWidth); await p.locator('#q').blur();
      if (ancha < 290) mal(`en el móvil, el buscador mide ${ancha} px al usarlo`);
    }
    await p.close();
  }
  // Los otros idiomas: la página entera traducida, sin nada que se salga y sin fallos de accesibilidad, en un aula, en una
  // búsqueda y con el tablón abierto; y el selector cambia el idioma sin perder lo que se ve
  // Las búsquedas de prueba (ADR 30): nueve de cada diez enseñan un recurso adecuado entre los cinco primeros
  const { medir } = await import('./busquedas.mjs'), medida = medir(JSON.parse(fs.readFileSync(path.join(RAIZ, 'herramientas/busquedas.json'), 'utf8')));
  if (medida.conParecidas < medida.casos * 0.9) mal(`el buscador solo acierta ${medida.conParecidas} de ${medida.casos} búsquedas de prueba: ` + medida.fallos.map((f) => f.q).join(' · '));
  const { TEXTOS } = await import('data:text/javascript,' + encodeURIComponent(fs.readFileSync(path.join(RAIZ, 'recursos/textos.js'), 'utf8').replace('const TEXTOS = window.TEXTOS', 'export const TEXTOS')));
  if (!+process.env.ANCHO) for (const [ancho, alto] of [[1366, 768], [390, 844]]) for (const l of ['ca', 'gl', 'eu', 'en']) {
    const colorScheme = l === 'eu' || l === 'gl' ? 'dark' : 'light';
    const p = await b.newPage({ viewport: { width: ancho, height: alto }, colorScheme, reducedMotion: 'reduce', locale: 'es-ES' });
    await p.addInitScript(POR_DENTRO);
    const donde = `${nav} ${ancho} ${colorScheme} ${l}`;
    const mal = (x) => fallos.push(`${donde}: ${x}`);
    p.on('pageerror', (e) => mal(e.message));
    p.on('response', (r) => r.status() >= 400 && mal(`${r.status()} ${r.url()}`));
    const revisar = async (vista) => {
      await p.waitForTimeout(150);
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) mal(`${vista} se sale de la pantalla`);
      await p.evaluate(axe);
      for (const v of await p.evaluate(async () => (await window.axe.run()).violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0].html.slice(0, 120)}`))) mal(`${vista}, accesibilidad: ${v}`);
    };
    await p.goto(base + '?lang=' + l);
    if ((await p.evaluate(() => document.documentElement.lang)) !== l || (await p.locator('#idioma-codigo').textContent()) !== l.toUpperCase()) mal('no abre en el idioma de la dirección');
    if ((await p.locator('.titulo p').textContent()).trim() !== TEXTOS[l].subtitulo) mal('el subtítulo no está traducido');
    await revisar('portada');
    await p.goto(base + '?lang=' + l + '#mates');
    if ((await p.locator('#contenido .volver').innerText()).trim() !== TEXTOS[l].todas_aulas) mal('el aula no está traducida');
    await revisar('aula');
    await p.goto(base + '?lang=' + l + '#autor');
    if ((await p.locator('#rotulo').innerText()).trim() !== TEXTOS[l].autor_t
      || (await p.locator('#contenido .autor-texto .cargo').innerHTML()) !== TEXTOS[l].autor.match(/<p class="cargo">(.*?)<\/p>/)[1]) mal('«Sobre el autor» no está traducido');
    if (await p.evaluate(() => [...document.querySelectorAll('.libros-valla a')].filter((x) => getComputedStyle(x).display !== 'none').map((x) => x.className).join()) !== (l === 'ca' ? 'anuncio-pau-macs' : 'anuncio-libro-r')) mal('la valla no enseña el libro de su idioma');
    await revisar('autor');
    await p.goto(base + '?lang=' + l + '#buscar=' + { ca: 'grup', gl: 'grupo', eu: 'talde', en: 'group' }[l]);
    if (!(await p.locator('#contenido .app').count())) mal('no encuentra con una palabra del idioma');
    await revisar('búsqueda');
    await p.goto(base + '?lang=' + l); await p.locator('#letrero').click(); await p.waitForTimeout(400);
    await revisar('tablón');
    // Al cerrarse, el tablón vuelve atrás en el historial: hay que esperar a que acabe antes de ir a otra parte
    await p.keyboard.press('Escape'); await p.waitForFunction(() => !DONDE() && !document.querySelector('#tablon').open);
    await p.goto(base + '?lang=' + l + '#mates');
    // En otro idioma, un aula y sus apartados se comparten con su dirección en él (ADR 21)
    for (const [boton, que, x] of [['.linea .acciones', 'el aula', /^\/mates\/$/], ['#contenido .rotulo .compartir', 'un apartado', /^\/mates\/#[\w-]+$/]]) {
      await p.evaluate(() => { window.copiado = ''; navigator.clipboard.writeText = async (t) => { window.copiado = t; }; });
      await p.locator(boton).first().click(); await p.locator('#menu button', { has: p.locator(`span:text-is("${TEXTOS[l].copiar}")`) }).click(); await p.waitForTimeout(100);
      const c = await p.evaluate(() => window.copiado.replace(location.origin, ''));
      if (!c.startsWith('/' + l) || !x.test(c.slice(l.length + 1))) mal(`al compartir ${que} se copia ${c}`);
      await p.keyboard.press('Escape');
    }
    // El menú del idioma, con el aspecto de los demás y el suyo marcado
    await p.locator('#idioma').click(); await revisar('menú del idioma');
    if ((await p.locator('#menu [aria-current]').getAttribute('lang')) !== l || (await p.locator('#menu .lengua').count()) !== 5) mal('el menú del idioma no marca el elegido');
    await p.keyboard.press('Escape');
    if (!(await p.evaluate(() => document.activeElement.id === 'idioma'))) mal('al cerrar el menú del idioma no se vuelve a su botón');
    await p.locator('#idioma').click(); await p.locator('#menu [lang=es]').click();
    const vuelve = await p.waitForFunction(() => document.querySelector('#contenido .volver')?.textContent.trim() === 'Todas las aulas' && location.pathname === '/es/mates/', null, { timeout: 5000 }).then(() => true, () => false);
    if (!vuelve) mal(`el selector no vuelve al castellano en la misma aula (${await p.evaluate(() => [location.pathname + location.search + location.hash, document.querySelector('#contenido .volver')?.textContent, document.documentElement.lang, document.querySelector('#idioma-codigo').textContent].join(' | '))})`);
    await p.close();
  }
  await b.close();
}
if (+process.env.ANCHO) { servidor.close(); if (fallos.length) console.error([...new Set(fallos)].join('\n')); else console.log('Todo correcto'); process.exit(fallos.length ? 1 : 0); }
// Los fondos de color del blog (ADR 8): cada color, en su clase, y cada clase, distinta del papel y legible en los dos temas
for (const [a, clase] of [[{ style: 'background-color:#ffe2e2' }, 'rosa'], [{ style: 'background-color:#fff2b9' }, 'amarillo'], [{ style: 'background-color:#ffee0012' }, 'amarillo'],
  [{ style: 'background:linear-gradient(135deg,rgb(255,254,194) 0%,rgb(255,254,194) 100%)' }, 'amarillo'], [{ style: 'background-color:#e6e6e6' }, 'gris'], [{ style: 'background:#eee' }, 'gris'],
  [{ class: 'has-dark-gray-background-color has-background' }, 'gris'], [{ class: 'has-pale-pink-background-color' }, 'rosa'], [{ class: 'has-white-background-color' }, ''], [{ style: 'background:#fff' }, ''], [{ style: 'color:#f00' }, '']])
  if (fondo(a) !== clase) fallos.push(`el fondo ${JSON.stringify(a)} sale «${fondo(a)}» y no «${clase}»`);
if (limpiar('<div style="background-color:#e6e6e6"><p>a</p></div><p style="background-color:#ffe2e2"> </p>', { fondos: true }) !== '<div class="fondo gris"><p>a</p></div>') fallos.push('limpiar no conserva bien los fondos');
{
  const textos = path.join(RAIZ, 'recursos/blog/articulos'), con = (c) => fs.readdirSync(textos).find((f) => fs.readFileSync(path.join(textos, f), 'utf8').includes(`class="fondo ${c}"`))?.replace('.html', '');
  for (const nav of (process.env.NAVEGADORES || 'chromium,firefox').split(',')) {
    const b = await playwright[nav].launch();
    for (const clase of ['rosa', 'amarillo', 'gris']) for (const [colorScheme, width] of [['light', 1366], ['dark', 390]]) {
      const slug = con(clase), mal = (x) => fallos.push(`${nav} ${width} ${colorScheme}, fondo ${clase}: ${x}`);
      if (!slug) { mal('ningún artículo lo lleva'); continue; }
      const p = await b.newPage({ viewport: { width, height: 844 }, colorScheme, reducedMotion: 'reduce', locale: 'es-ES' });
      await p.goto(`${base}#blog/${slug}`);
      const bloque = p.locator(`#tablon .cuerpo-articulo .fondo.${clase}`).first();
      if (!(await bloque.waitFor({ timeout: 8000 }).then(() => true, () => false))) mal('no se ve');
      else {
        await bloque.scrollIntoViewIfNeeded();
        if (await bloque.evaluate((n) => { const c = (x) => getComputedStyle(x).backgroundColor; return c(n) === 'rgba(0, 0, 0, 0)' || c(n) === c(n.closest('.lectura')); })) mal('no se distingue del papel');
        if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) mal('se sale de la pantalla');
        await p.evaluate(axe);
        for (const v of await p.evaluate(async () => (await window.axe.run('#tablon .cuerpo-articulo .fondo')).violations.map((x) => `${x.id}: ${x.nodes[0].html.slice(0, 120)}`))) mal(`accesibilidad: ${v}`);
      }
      await p.close();
    }
    await b.close();
  }
}
// Las páginas para compartir (ADR 21): una por aula y una por artículo, con su imagen, y llevan a su sitio en la escuela, con el
// apartado y el idioma si los traen
const og = (f) => fs.readFileSync(path.join(RAIZ, f), 'utf8').match(/property="og:image" content="([^"]+)"/)?.[1];
for (const t of temas) {
  const img = fs.existsSync(path.join(RAIZ, `aula/${t.id}/index.html`)) && og(`aula/${t.id}/index.html`);
  if (!img) fallos.push(`falta la página para compartir el aula ${t.id}`);
  else if (img.startsWith('https://jjdeharo.github.io/') && !fs.existsSync(path.join(RAIZ, img.slice(27)))) fallos.push(`la imagen del aula ${t.id} no está: ${img}`);
}
const articulo = JSON.parse(fs.readFileSync(path.join(RAIZ, 'datos/blog.json')))[0];
if (!fs.existsSync(path.join(RAIZ, `blog/${articulo.slug}/index.html`))) fallos.push(`falta la página para compartir «${articulo.titulo}»`);
{
  const b = await playwright.chromium.launch(), p = await b.newPage({ locale: 'es-ES' });
  for (const [ir, llega] of [['aula/mates/', '/es/mates/'], ['aula/mates/?lang=ca#funciones', '/ca/mates/#funciones'], ['#mates', '/es/mates/'], ['?lang=gl#mates/funciones', '/gl/mates/#funciones'], [`blog/${articulo.slug}/`, `/#blog/${articulo.slug}`]]) {
    await p.goto(base + ir);
    const ok = await p.waitForFunction((x) => location.pathname + location.search + location.hash === x, llega, { timeout: 5000 }).then(() => true, () => false);
    if (!ok) fallos.push(`${ir} no lleva a ${llega} (${await p.evaluate(() => location.pathname + location.search + location.hash)})`);
  }
  await b.close();
}
// Las páginas de las aulas para los buscadores (ADR 26): una por aula e idioma, completas, anunciadas en los demás idiomas y en el mapa
{
  const SITIO = 'https://jjdeharo.github.io/', LENGUAS = ['es', 'ca', 'gl', 'eu', 'en'], leida = (f) => (fs.existsSync(path.join(RAIZ, f)) ? fs.readFileSync(path.join(RAIZ, f), 'utf8') : '');
  const mapa = leida('sitemap.xml'), portada = leida('index.html');
  const deAula = (id) => [...portada.matchAll(/<article class="app"[^>]* data-temas="([^"]*)"[\s\S]*?<a class="abrir" href="([^"]*)"/g)].filter((m) => m[1].split(' ').some((x) => x.split(':')[0] === id)).map((m) => m[2]);
  if ((mapa.match(/<loc>/g) || []).length !== LENGUAS.length * temas.length + 6) fallos.push('el mapa del sitio no lleva la portada y todas las aulas');
  if (!leida('robots.txt').includes(`Sitemap: ${SITIO}sitemap.xml`)) fallos.push('robots.txt no dice dónde está el mapa');
  for (const l of LENGUAS) {
    if (!portada.includes(`hreflang="${l}" href="${SITIO}?lang=${l}"`)) fallos.push(`la portada no anuncia el idioma ${l}`);
    for (const t of temas) {
      const r = `${l}/${t.id}/`, h = leida(r + 'index.html'), mal = (x) => fallos.push(`${r}: ${x}`);
      if (!h) { mal('falta la página'); continue; }
      if (/noindex/.test(h)) mal('lleva noindex');
      if (!h.includes(`<html lang="${l}">`) || !h.includes(`<link rel="canonical" href="${SITIO}${r}">`) || !mapa.includes(`<loc>${SITIO}${r}</loc>`)) mal('su idioma, su dirección oficial o el mapa no están bien');
      const foto = `recursos/aulas/${t.id}${l === 'es' ? '' : '-' + l}.jpg`;
      if (!h.includes(`property="og:image" content="${SITIO}${foto}"`) || !fs.existsSync(path.join(RAIZ, foto))) mal('no lleva su imagen para redes en su idioma');
      if (LENGUAS.some((x) => !h.includes(`hreflang="${x}" href="${SITIO}${x}/${t.id}/"`))) mal('no anuncia los otros idiomas');
      const suyos = deAula(t.id), faltan = suyos.filter((u) => !h.includes(`href="${u}"`));
      if (!suyos.length || faltan.length) mal(`le faltan recursos: ${faltan.join(', ')}`);
    }
  }
  for (const nav of (process.env.NAVEGADORES || 'chromium,firefox').split(',')) {
    const b = await playwright[nav].launch();
    for (const [i, t] of temas.entries()) {
      const l = LENGUAS[i % 5], [width, height] = [[1366, 768], [390, 844], [320, 600], [820, 1180]][i % 4], colorScheme = i % 2 ? 'dark' : 'light', r = `${l}/${t.id}/`;
      const p = await b.newPage({ viewport: { width, height }, colorScheme, locale: 'es-ES' }), mal = (x) => fallos.push(`${nav} ${r} ${width}: ${x}`);
      p.on('pageerror', (e) => mal(e.message)); p.on('response', (x) => x.status() >= 400 && mal(`${x.status()} ${x.url()}`));
      // La lista, que es lo que queda si la escuela no se puede cargar
      await p.route('**/index.html', (x) => x.abort());
      await p.goto(base + r); await p.waitForFunction(() => !document.documentElement.classList.contains('abriendo'));
      await p.evaluate(async () => { const f = [...document.images]; for (const x of f) x.loading = 'eager'; await Promise.all(f.map((x) => x.decode().catch(() => {}))); });
      if (await p.evaluate(() => [...document.images].some((x) => !x.naturalWidth))) mal('falta una imagen');
      if (await p.evaluate(() => document.documentElement.scrollWidth > innerWidth)) mal('se sale de la pantalla');
      for (const tema of [colorScheme === 'dark' ? 'oscuro' : 'claro', colorScheme === 'dark' ? 'claro' : 'oscuro']) {
        if ((await p.evaluate(() => document.documentElement.dataset.tema)) !== tema) mal(`no está en tema ${tema}`);
        await p.evaluate(axe);
        for (const v of await p.evaluate(async () => (await window.axe.run()).violations.map((x) => `${x.id} (${x.nodes.length}): ${x.nodes[0].html.slice(0, 120)}`))) mal(`${tema}, accesibilidad: ${v}`);
        await p.locator('#tema').click();
      }
      await p.locator('.entrar').click();
      const entra = await p.waitForFunction((x) => location.pathname + location.search + location.hash === x && document.querySelector('#rotulo'), `/${l}/${t.id}/`, { timeout: 8000 }).then(() => true, () => false);
      if (!entra) mal('no entra en el aula de la escuela');
      else if ((await p.evaluate(() => document.querySelector('link[rel=canonical]').href)) !== `${SITIO}?lang=${l}`) mal('la portada no pone la dirección oficial de su idioma');
      // Y lo normal: en esa dirección se abre la escuela, en el aula, con los datos de la página en la cabecera
      await p.unroute('**/index.html');
      const nombre = (await p.locator('#rotulo').textContent()), titulo = leida(r + 'index.html').match(/<title>([^<]*)/)[1];
      const abre = async (x) => { await p.goto('about:blank'); await p.goto(base + x); await p.waitForFunction(() => document.querySelector('#contenido :is(.escena, .sala-actos)') && !document.documentElement.classList.contains('traduciendo'), null, { timeout: 8000 }); };
      const ahora = () => p.evaluate(() => `${location.pathname + location.search + location.hash} ${document.querySelector('#vista').hidden ? '' : document.querySelector('#rotulo').textContent}`.trim());
      const queda = async (que, x) => { const ok = await p.waitForFunction((y) => `${location.pathname + location.search + location.hash} ${document.querySelector('#vista').hidden ? '' : document.querySelector('#rotulo')?.textContent}`.trim() === y, x, { timeout: 5000 }).then(() => true, () => false); if (!ok) mal(`${que}: ${await ahora()} y no ${x}`); };
      try {
        await abre(r);
        await queda('no abre la escuela en su aula', `/${r} ${nombre}`);
        const cab = await p.evaluate(() => [document.title, ...[...document.querySelectorAll('link[rel=canonical]')].map((x) => x.href)].join(' ')), debe = titulo.replace(/&amp;/g, '&') + ' ' + SITIO + r;
        if (cab !== debe) mal(`su título o su dirección oficial no son los suyos: ${cab}`);
        if (await p.evaluate(() => document.querySelectorAll('#fichas, .hoja-diario').length)) mal('lleva lo que no se ve en el aula');
        const otro = temas[(i + 1) % temas.length].id;
        await p.locator(`#contenido .plano a[href="#${otro}"]`).click(); await p.waitForFunction((x) => location.pathname === x, `/${l}/${otro}/`, { timeout: 5000 });
        if (!(await ahora()).startsWith(`/${l}/${otro}/ `)) mal(`el plano no lleva a otra aula: ${await ahora()}`);
        if (!(await p.locator('#fichas').count())) mal('no devuelve lo apartado');
        await p.goBack(); await queda('atrás no vuelve al aula', `/${r} ${nombre}`);
        await p.locator('#contenido .volver').click(); await queda('no se sale a la fachada', `/?lang=${l}`);
        await p.goBack(); await queda('atrás desde la fachada', `/${r} ${nombre}`);
        await p.locator('#q').fill('latex'); await p.waitForFunction(() => location.hash === '#buscar=latex' && document.querySelector('#contenido .app'), null, { timeout: 5000 });
        await abre(r); await p.locator('#contenido .plano a[href="#blog"]').click(); await p.waitForFunction(() => document.querySelector('#tablon').open && location.hash === '#blog', null, { timeout: 5000 });
        await p.locator('#tablon .cerrar').click(); await queda('al cerrar el tablón', `/${r} ${nombre}`);
        if (t.apartados?.length > 1) { const x = t.apartados[1][0]; await abre(`${r}#${x}`); if (!(await p.waitForFunction((y) => { const c = document.querySelector(`#apartado-${y}, #cartelde-${y}[open]`)?.getBoundingClientRect().top; const b = document.querySelector('#contenido .cabeza').getBoundingClientRect(); return c >= (getComputedStyle(document.querySelector('#contenido .cabeza')).position === 'sticky' && b.top < 1 ? b.bottom : 0) && c < innerHeight * 0.7; }, x, { timeout: 4000 }).then(() => true, () => false))) mal(`no baja al apartado ${x}`); await p.evaluate(() => scrollTo(0, 0)); }
        const a = LENGUAS[(i + 1) % 5]; await p.locator('#idioma').click(); await p.locator(`#menu [lang=${a}]`).click(); await p.waitForFunction((x) => location.pathname === x, `/${a}/${t.id}/`, { timeout: 5000 });
        if (await p.evaluate(() => document.documentElement.lang) !== a) mal('el selector no cambia el idioma');
      } catch (e) { mal(`la escuela desde su dirección: ${e.message.split('\n')[0]} (${await ahora().catch(() => '')})`); }
      await p.close();
    }
    await b.close();
  }
}
// Instalada como aplicación (ADR 22): el navegador la acepta, abarca solo su página y, tras abrirla una vez, se abre sin conexión.
// En el navegador, sin instalar, no se guarda ninguna copia
for (const nav of (process.env.NAVEGADORES || 'chromium,firefox').split(',')) {
  const b = await playwright[nav].launch(), mal = (x) => fallos.push(`${nav}, instalada: ${x}`);
  const suelta = await b.newPage({ locale: 'es-ES' });
  await suelta.goto(base); await suelta.waitForTimeout(800);
  if (await suelta.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length)) mal('guarda copia sin estar instalada');
  if (nav === 'chromium') {
    const c = await suelta.context().newCDPSession(suelta);
    const { errors, manifest } = await c.send('Page.getAppManifest'), { installabilityErrors } = await c.send('Page.getInstallabilityErrors');
    const pegas = [...errors.map((x) => x.message), ...installabilityErrors.map((x) => x.errorId).filter((x) => x !== 'in-incognito')];
    if (pegas.length) mal('no se puede instalar: ' + pegas.join(', '));
    if (manifest?.scope !== base + 'index.html') mal(`abarca ${manifest?.scope}`);
  }
  await suelta.close();
  const ctx = await b.newContext({ locale: 'es-ES', reducedMotion: 'reduce' });
  await ctx.addInitScript(() => { const de = window.matchMedia.bind(window); window.matchMedia = (q) => (q === '(display-mode: standalone)' ? Object.assign(new EventTarget(), { matches: true, media: q }) : de(q)); });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => mal(e.message));
  await p.goto(base + 'index.html');
  await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 }).catch(() => mal('no guarda la copia'));
  const ambito = await p.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).map((r) => r.scope).join());
  if (ambito !== base + 'index.html') mal(`la copia abarca ${ambito}`);
  await ctx.setOffline(true);
  await p.goto(base + 'index.html?lang=ca#mates').catch((e) => mal('sin conexión no se abre: ' + e.message.split('\n')[0]));
  const bien = await p.waitForFunction(() => document.querySelector('#contenido .volver')?.textContent.trim() === 'Totes les aules' && getComputedStyle(document.querySelector('header')).display === 'flex', null, { timeout: 8000 }).then(() => true, () => false);
  if (!bien) mal('sin conexión no se ve el aula');
  await b.close();
}
servidor.close();
if (fallos.length) { console.error([...new Set(fallos)].join('\n')); process.exit(1); }
console.log('Todo correcto');
