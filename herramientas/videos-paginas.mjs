// SPDX-License-Identifier: AGPL-3.0-or-later
// Cómo se hacen los vídeos (ADR 39): videos/ explica el proceso y videos/ID/, lo destacable de cada uno, qué hizo cada modelo y sus
// fuentes completas; en catalán, lo mismo en …/ca/. Los datos están en datos/fuentes.json, y el texto del proceso, aquí.
// Las enlazan las descripciones de YouTube y los créditos de los vídeos, así que sus direcciones no se cambian.
// Lo llama construir.mjs: las páginas no se editan a mano.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { ESCUDO } from './paginas.mjs';

const SITIO = 'https://jjdeharo.github.io/';
const T = {
  es: { nombre: 'Castellano', noche: 'Ver de noche', dia: 'Ver de día', idioma: 'Idioma', licencia: 'Licencia CC BY-SA 4.0',
    como: 'Cómo se hacen los vídeos', de: 'Cómo se ha hecho', ver: 'Ver el vídeo', detalles: 'Lo destacable', quien: 'Qué hizo cada modelo', fuentes: 'Fuentes', articulos: 'Artículos',
    niveles: { texto: 'Texto completo', resumen: 'Resumen', referencia: 'Solo la referencia' },
    aviso: 'La etiqueta de cada artículo indica qué consultó la IA: el texto completo (entero o las partes que necesitaba), solo el resumen o solo la referencia, es decir, que el artículo existe y sus datos son correctos.',
    que: (t) => `Qué hizo cada modelo de IA en el vídeo «${t}», qué tiene de particular y todas sus fuentes.`, mas: 'Detalles y fuentes', min: (s) => `${Math.round(s / 60)} min` },
  ca: { nombre: 'Català', noche: 'Veure de nit', dia: 'Veure de dia', idioma: 'Idioma', licencia: 'Llicència CC BY-SA 4.0',
    como: 'Com es fan els vídeos', de: 'Com s’ha fet', ver: 'Mira el vídeo', detalles: 'El més destacable', quien: 'Què va fer cada model', fuentes: 'Fonts', articulos: 'Articles',
    niveles: { texto: 'Text complet', resumen: 'Resum', referencia: 'Només la referència' },
    aviso: 'L’etiqueta de cada article indica què va consultar la IA: el text complet (sencer o les parts que necessitava), només el resum o només la referència, és a dir, que l’article existeix i les dades són correctes.',
    que: (t) => `Què va fer cada model d’IA al vídeo «${t}», què té de particular i totes les fonts.`, mas: 'Detalls i fonts', min: (s) => `${Math.round(s / 60)} min` },
};
const PROCESO = {
  es: (n) => `<p>Los vídeos de biología de la Escuela Bilateria se hacen con inteligencia artificial, pero sin generadores de vídeo. La IA escribe un programa que dibuja la animación, y el ordenador la convierte en vídeo. Por eso se puede corregir cualquier detalle, desde una molécula hasta un rótulo.</p>
<h2>Qué hace cada modelo</h2>
<p>Este es el reparto en los vídeos más recientes. En la página de cada uno está el suyo.</p>
<table><tbody>
<tr><th scope="row">Coordinación, guion y música</th><td>Claude Opus 5.6</td></tr>
<tr><th scope="row">Revisión del guion, dibujos y animación</th><td>Claude Fable 5.2</td></tr>
<tr><th scope="row">Revisión de las imágenes</th><td>Claude Opus 5.6 y GPT-6.3 Astra</td></tr>
<tr><th scope="row">Voz</th><td>Gemini</td></tr>
<tr><th scope="row">Traducción al catalán</th><td>Claude Fable 5.2, revisada por Claude Sonnet 5.6</td></tr>
</tbody></table>
<p>Donde más se nota el modelo es en los dibujos: con Opus, los resultados eran mediocres. También importa que ningún trabajo lo revise el mismo agente que lo ha hecho.</p>
<h2>Paso a paso</h2>
<ol>
<li><strong>Qué se explica.</strong> La IA busca el tema en los currículos de Bachillerato y en las pruebas de acceso a la universidad de las comunidades autónomas.</li>
<li><strong>El guion.</strong> Parte de un caso concreto, como el pinchazo de una espina o un suero que viaja en trineo, y siempre que se puede incluye la evolución.</li>
<li><strong>La revisión del guion.</strong> Otro agente lo comprueba frase a frase con fuentes, y mira también si lo que se dirá encaja con lo que se dibujará.</li>
<li><strong>La voz.</strong> Se genera con el guion ya revisado. Un programa la compara con el texto y anota en qué momento suena cada palabra.</li>
<li><strong>Los dibujos.</strong> Cada escena se programa siguiendo la voz, de modo que las imágenes cambian con las palabras. La IA mira capturas de lo que dibuja y lo corrige. Muchas moléculas parten de su estructura real.</li>
<li><strong>La revisión de las imágenes.</strong> Otros agentes recorren el vídeo captura a captura en busca de errores científicos, rótulos tapados o escalas equivocadas.</li>
<li><strong>La música.</strong> También es un programa. Es distinta en cada vídeo y acompaña lo que se cuenta.</li>
<li><strong>El catalán.</strong> Se traducen el guion y los rótulos, y se genera otra voz. Los dibujos son los mismos.</li>
</ol>
<p>Las revisiones siempre encuentran errores. En la página de cada vídeo se cuentan algunos.</p>
<h2>Quién responde del resultado</h2>
<p>Juan José de Haro, doctor en Biología, elige los temas, decide cómo tienen que ser los vídeos y los ve terminados antes de publicarlos. Los guiones y las imágenes los revisa la IA, no una persona experta, y puede quedar algún error. Si encuentras uno, puedes escribirlo en el <a href="/?lang=es#buzon">buzón de la escuela</a>.</p>
<h2>Las fuentes</h2>
<p>La página de cada vídeo reúne todas sus fuentes con su enlace: libros de texto en abierto, bases de datos, organismos y artículos científicos. ${n}</p>
<h2>Equipo y coste</h2>
<p>El ordenador es un portátil normal, sin tarjeta gráfica dedicada. Hace falta una suscripción a Claude, en este caso Max 5x, porque los dibujos gastan mucho. ChatGPT Team se usa para una parte de las revisiones y no es imprescindible. La voz sale gratis con la API de Gemini, con un límite diario, y el resto son programas libres.</p>
<h2>Los vídeos, uno a uno</h2>`,
  ca: (n) => `<p>Els vídeos de biologia de l’Escuela Bilateria es fan amb intel·ligència artificial, però sense generadors de vídeo. La IA escriu un programa que dibuixa l’animació, i l’ordinador la converteix en vídeo. Per això es pot corregir qualsevol detall, des d’una molècula fins a un rètol.</p>
<h2>Què fa cada model</h2>
<p>Aquest és el repartiment en els vídeos més recents. A la pàgina de cadascun hi ha el seu.</p>
<table><tbody>
<tr><th scope="row">Coordinació, guió i música</th><td>Claude Opus 5.6</td></tr>
<tr><th scope="row">Revisió del guió, dibuixos i animació</th><td>Claude Fable 5.2</td></tr>
<tr><th scope="row">Revisió de les imatges</th><td>Claude Opus 5.6 i GPT-6.3 Astra</td></tr>
<tr><th scope="row">Veu</th><td>Gemini</td></tr>
<tr><th scope="row">Traducció al català</th><td>Claude Fable 5.2, revisada per Claude Sonnet 5.6</td></tr>
</tbody></table>
<p>On més es nota el model és en els dibuixos: amb Opus, els resultats eren mediocres. També importa que cap feina la revisi el mateix agent que l’ha fet.</p>
<h2>Pas a pas</h2>
<ol>
<li><strong>Què s’explica.</strong> La IA busca el tema als currículums de Batxillerat i a les proves d’accés a la universitat de les comunitats autònomes.</li>
<li><strong>El guió.</strong> Parteix d’un cas concret, com la punxada d’una espina o un sèrum que viatja en trineu, i sempre que es pot inclou l’evolució.</li>
<li><strong>La revisió del guió.</strong> Un altre agent el comprova frase a frase amb fonts, i mira també si el que es dirà encaixa amb el que es dibuixarà.</li>
<li><strong>La veu.</strong> Es genera amb el guió ja revisat. Un programa la compara amb el text i anota en quin moment sona cada paraula.</li>
<li><strong>Els dibuixos.</strong> Cada escena es programa seguint la veu, de manera que les imatges canvien amb les paraules. La IA mira captures del que dibuixa i ho corregeix. Moltes molècules parteixen de la seva estructura real.</li>
<li><strong>La revisió de les imatges.</strong> Altres agents recorren el vídeo captura a captura buscant errors científics, rètols tapats o escales equivocades.</li>
<li><strong>La música.</strong> També és un programa. És diferent en cada vídeo i acompanya el que s’explica.</li>
<li><strong>El català.</strong> Es tradueixen el guió i els rètols, i es genera una altra veu. Els dibuixos són els mateixos. La traducció és automàtica, sense revisió professional.</li>
</ol>
<p>Les revisions sempre troben errors. A la pàgina de cada vídeo se n’expliquen alguns.</p>
<h2>Qui respon del resultat</h2>
<p>Juan José de Haro, doctor en Biologia, tria els temes, decideix com han de ser els vídeos i els veu acabats abans de publicar-los. Els guions i les imatges els revisa la IA, no una persona experta, i hi pot quedar algun error. Si en trobes un, pots escriure’l a la <a href="/?lang=ca#buzon">bústia de l’escola</a>.</p>
<h2>Les fonts</h2>
<p>La pàgina de cada vídeo reuneix totes les fonts amb el seu enllaç: llibres de text en obert, bases de dades, organismes i articles científics. ${n}</p>
<h2>Equip i cost</h2>
<p>L’ordinador és un portàtil normal, sense targeta gràfica dedicada. Cal una subscripció a Claude, en aquest cas Max 5x, perquè els dibuixos gasten molt. ChatGPT Team es fa servir per a una part de les revisions i no és imprescindible. La veu surt gratis amb l’API de Gemini, amb un límit diari, i la resta són programes lliures.</p>
<h2>Els vídeos, un per un</h2>`,
};
const RECUENTO = {
  es: (c) => `De los ${c.total} artículos, la IA consultó el texto completo de ${c.texto} y solo el resumen de ${c.resumen}. De los ${c.referencia} restantes solo consta que comprobara la referencia. En cada artículo se indica cuál es el caso.`,
  ca: (c) => `Dels ${c.total} articles, la IA va consultar el text complet de ${c.texto} i només el resum de ${c.resumen}. Dels ${c.referencia} restants només consta que en comprovés la referència. A cada article s’indica quin és el cas.`,
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fuera = (s) => s.replace(/<a href="http/g, '<a target="_blank" rel="noopener" href="http');
// En catalán cambian la «y» que une a los autores y el «En» de los capítulos, no los títulos
const enLengua = (c, l) => { if (l !== 'ca') return c; const i = c.indexOf(' ('); return (c.slice(0, i).replace(/ y (?=[^,]+(, [^,]+)?$)/, ' i ') + c.slice(i)).replace('. En <i>', '. A <i>'); };

export function videosPaginas({ RAIZ, apps }) {
  const leer = (f) => JSON.parse(fs.readFileSync(new URL(f, RAIZ), 'utf8')), datos = leer('datos/fuentes.json'), videos = leer('datos/videos.json');
  const sello = createHash('sha1').update(fs.readFileSync(new URL('recursos/paginas.css', RAIZ))).update(fs.readFileSync(new URL('recursos/videos.css', RAIZ))).digest('hex').slice(0, 8);
  const ruta = (id, l) => `videos/${id ? id + '/' : ''}${l === 'es' ? '' : l + '/'}`;
  const nombre = (id, l) => videos[id][l].titulo, salon = (id, l) => `/?lang=${l}#salon/${apps.find((a) => a.id === id).temas[0].split(':')[1]}/${id}`;
  const marco = (id, l, titulo, descripcion, cuerpo, imagen) => `<!doctype html>
<!-- SPDX-License-Identifier: AGPL-3.0-or-later -->
<!-- La hace herramientas/videos-paginas.mjs: no se edita -->
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)} · Escuela Bilateria</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="author" content="Juan José de Haro">
<link rel="canonical" href="${SITIO}${ruta(id, l)}">
${Object.keys(T).map((x) => `<link rel="alternate" hreflang="${x}" href="${SITIO}${ruta(id, x)}">`).join('\n')}
<link rel="icon" href="/recursos/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/recursos/paginas.css?v=${sello}">
<link rel="stylesheet" href="/recursos/videos.css?v=${sello}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Escuela Bilateria">
<meta property="og:url" content="${SITIO}${ruta(id, l)}">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:image" content="${SITIO}${imagen}">
<meta name="twitter:card" content="summary_large_image">
<script>document.documentElement.dataset.tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';</script>
</head>
<body>
<header>
<a class="escuela" href="/?lang=${l}">${ESCUDO}Escuela Bilateria</a>
<nav aria-label="${T[l].idioma}">${Object.keys(T).map((x) => `<a href="/${ruta(id, x)}" hreflang="${x}" lang="${x}"${x === l ? ' aria-current="page"' : ''}>${T[x].nombre}</a>`).join('')}</nav>
<button type="button" id="tema" hidden data-noche="${T[l].noche}" data-dia="${T[l].dia}"><svg class="a-noche" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg><svg class="a-dia" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg><span></span></button>
</header>
<main class="videos">
${cuerpo}
</main>
<footer><p>© 2026 Juan José de Haro · <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.${l}" target="_blank" rel="noopener">${T[l].licencia}</a></p></footer>
<script>
(() => {
  const b = document.getElementById('tema'), r = document.documentElement, s = matchMedia('(prefers-color-scheme: dark)');
  const poner = (t) => { r.dataset.tema = t; b.lastChild.textContent = b.title = t === 'oscuro' ? b.dataset.dia : b.dataset.noche; };
  b.onclick = () => poner(r.dataset.tema === 'oscuro' ? 'claro' : 'oscuro');
  s.addEventListener('change', () => poner(s.matches ? 'oscuro' : 'claro'));
  poner(r.dataset.tema); b.hidden = false;
})();
</script>
</body>
</html>
`;
  const lista = (citas) => `<ul class="citas">\n${citas.map((c) => `<li>${c}</li>`).join('\n')}\n</ul>`;
  const articulo = (a, l) => {
    const u = a.url || `https://doi.org/${a.doi}`;
    if (!a.leido) console.warn(`Sin decir qué se leyó: ${u}`);
    return `${enLengua(a.cita, l)} <a href="${esc(u)}" target="_blank" rel="noopener">${esc(u)}</a> <span class="leido ${a.leido}">${T[l].niveles[a.leido]}</span>`;
  };
  const deUno = (id, l) => {
    const t = T[l], v = datos[id], titulo = nombre(id, l);
    return marco(id, l, titulo + ' · ' + t.de, t.que(titulo), `<p class="de"><a href="/${ruta('', l)}">${t.como}</a></p>
<h1>${esc(titulo)}</h1>
<a class="entrar" href="${salon(id, l)}">${t.ver}</a>
<h2>${t.detalles}</h2>
<ul class="puntos">
${v.detalles.map((x) => `<li>${x[l]}</li>`).join('\n')}
</ul>
<h2>${t.quien}</h2>
<table><tbody>
${v.trabajo.map(([r, q]) => `<tr><th scope="row">${r[l]}</th><td>${q[l] || q}</td></tr>`).join('\n')}
</tbody></table>
<h2 id="fuentes">${t.fuentes}</h2>
${v.nota ? `<p>${v.nota[l]}</p>\n` : ''}${v.secciones.map((s) => `<h3>${esc(s.titulo[l])}</h3>\n${lista(s.citas.map((c) => typeof c === 'string' ? c : c[l]).filter(Boolean).map(fuera))}`).join('\n')}${v.articulos.length ? `
<h3>${t.articulos}</h3>
<p>${t.aviso}</p>
${lista(v.articulos.map((a) => articulo(a, l)))}` : ''}`, `recursos/videos/${id}-${l}.webp`);
  };
  const unicos = [...new Map(Object.values(datos).flatMap((v) => v.articulos).map((a) => [a.doi || a.url, a.leido])).values()];
  const c = { total: unicos.length }; for (const n of ['texto', 'resumen', 'referencia']) c[n] = unicos.filter((x) => x === n).length;
  const general = (l) => marco('', l, T[l].como, { es: 'Qué modelos de IA intervienen en los vídeos de la Escuela Bilateria, cómo se hacen paso a paso y las fuentes de cada uno.', ca: 'Quins models d’IA intervenen en els vídeos de l’Escuela Bilateria, com es fan pas a pas i les fonts de cadascun.' }[l],
    `<h1>${T[l].como}</h1>
${PROCESO[l](RECUENTO[l](c))}
<ul class="fichas">
${Object.keys(datos).reverse().map((id) => `<li><img src="/recursos/videos/${id}-${l}.webp" width="720" height="720" alt=""><a href="/${ruta(id, l)}">${esc(nombre(id, l))}</a><span>${T[l].min(videos[id][l].segundos)}</span></li>`).join('\n')}
</ul>`, 'recursos/og.png');
  const escribir = (f, html) => { const u = new URL(f + 'index.html', RAIZ); if (!fs.existsSync(u) || fs.readFileSync(u, 'utf8') !== html) { fs.mkdirSync(new URL('.', u), { recursive: true }); fs.writeFileSync(u, html); } };
  for (const id of Object.keys(videos)) if (!datos[id]) console.warn(`Vídeo sin su página: ${id} (datos/fuentes.json, ADR 39)`);
  for (const l of Object.keys(T)) { escribir(ruta('', l), general(l)); for (const id of Object.keys(datos)) escribir(ruta(id, l), deUno(id, l)); }
  return Object.keys(T).length * (Object.keys(datos).length + 1);
}
