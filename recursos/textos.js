// SPDX-License-Identifier: AGPL-3.0-or-later
// Los textos de la página en sus cinco idiomas (ADR 9). Las claves de los textos fijos del HTML (data-k, data-kh, data-ka)
// y las de web.js. Una cadena o una función (para los plurales y los datos). Si falta una clave en un idioma, sale en castellano.
// Los temas y las frases de las aplicaciones no están aquí: en datos/idiomas/LL.json.
'use strict';
const TEXTOS = window.TEXTOS = {};
TEXTOS.es = {
  titulo_pagina: 'Escuela Bilateria · recursos educativos',
  subtitulo: 'La web de Juan José de Haro: educación, IA y software libre',
  buscar_aria: 'Buscar un recurso',
  buscar_ph: 'Buscar: grupos, examen…',
  idioma_t: 'Idioma',
  ver_noche: 'Ver de noche',
  ver_dia: 'Ver de día',
  edificio: 'Blog, diario, grupos y temas',
  blog_sub: 'Blog sobre educación',
  grupo_telegram: 'Grupo de Telegram ',
  grupo_chatgpt: 'Uso de la inteligencia artificial en educación: experiencias, herramientas y dudas.',
  grupo_vce: 'Creación de aplicaciones educativas con IA, describiendo con palabras lo que se quiere.',
  grupo_edumedia: 'IA generativa para crear audio, vídeo e imagen en las propuestas didácticas.',
  grupo_exelearning: 'Ayuda y recursos para quienes crean materiales didácticos con el programa eXeLearning.',
  // La valla y la puerta
  valla_rotulo: 'Novedades',
  valla_recurso: 'Nuevo recurso',
  valla_blog: 'En el blog',
  hueco_nuevas_t: 'Los últimos recursos',
  hueco_todas: 'Todo',
  hueco_todas_t: 'Todo, por orden alfabético',
  sr_recursos: ' recursos',
  de_pago: 'De pago · Amazon',
  // En las fichas de los asistentes: se abren en Gemini Notebook y piden entrar con una cuenta
  cuaderno_google: 'Gemini Notebook · cuenta de Google',
  // En las fichas, los recursos relacionados directamente y la colección de la que forma parte una pieza
  relacionado: 'Relacionado:',
  relacionados: 'Relacionados:',
  forma_parte: 'Forma parte de:',
  ver_en_aula: 'Ver en su aula',
  // Sobre los grupos de Telegram, en su letrero
  grupos_lema: 'Punto de encuentro y debate docente',
  // En el dibujo del aula de audio y vídeo: el letrero luminoso de la radio (10 letras como mucho)
  en_el_aire: 'EN EL AIRE',
  // El quiosco y el Diario
  prensa: 'Prensa',
  quiosco_que: 'Las noticias de IA educativa de este día, en el Diario de IA Educativa',
  leer_diario: 'Leer en el diario',
  portada_diario: 'Portada del diario',
  breves: 'Breves',
  vineta: 'La viñeta de Tiza y Algoritmo',
  a_partir: 'A partir de',
  comprobado: 'Comprobado en',
  en_el_diario: 'Escuchar, comentar o compartir esta noticia en el Diario',
  navegacion: 'Navegación',
  ant_noticia: 'Noticia anterior',
  sig_noticia: 'Noticia siguiente',
  vecinas_noticia: 'Noticia anterior y siguiente',
  ant_articulo: 'Artículo anterior',
  sig_articulo: 'Artículo siguiente',
  vecinas_articulo: 'Artículo anterior y siguiente',
  // El tablón del blog
  buscar_blog: 'Buscar en el blog',
  buscar_blog_ph: 'Buscar en el blog…',
  ir_al_blog: 'Ir al blog',
  cerrar: 'Cerrar',
  ultimos_articulos: 'Últimos artículos',
  todos_articulos: 'Todos los artículos',
  articulos: (n) => (n === 1 ? 'Un artículo' : `${n} artículos`),
  ningun_articulo: (q) => `Ningún artículo con «${q}». Prueba con otra palabra.`,
  cargando: 'Cargando el artículo…',
  no_carga: 'No se ha podido cargar el artículo.',
  leelo_en_blog: 'Léelo en el blog',
  leer_en_blog: 'Leer en el blog y comentar',
  // Las vistas
  tambien_en: 'También en',
  todas_aulas: 'Todas las aulas',
  otra_aula: 'Ir a otra aula',
  acciones: 'Acciones',
  abrir_app: 'Abrir',
  leer_pk: 'Leer en PageKeeper',
  pk_t: 'Lo abre en PageKeeper, un lector libre y gratuito que recuerda la página por la que vas',
  esta_en: 'Está en',
  gato_t: 'El gato te sugiere un recurso de esta aula',
  gato_solo: 'El gato',
  gato_prueba: '¿Has probado esto?',
  gato_nuevo: 'Nuevo en esta aula:',
  gato_todo: 'Ya has abierto toda el aula. ¿Repites?',
  temas: 'Temas',
  apartados: 'Apartados',
  otras: 'Otras',
  al_azar: 'Al azar',
  otros: 'Otros',
  estos_recursos: 'estos recursos',
  ultimos_recursos: 'Últimos recursos',
  vestibulo: 'Vestíbulo',
  vestibulo_frase: 'Toda la escuela, por orden alfabético.',
  ir_aula: 'Ir a un aula',
  gato_t_escuela: 'El gato te sugiere un recurso',
  gato_nuevo_escuela: 'Nuevo en la escuela:',
  gato_todo_escuela: 'Ya has abierto toda la escuela. ¿Repites?',
  todo_instituto: 'Toda la escuela',
  por_orden: (n) => `${n}, por orden alfabético.`,
  recursos: (n) => `${n} ${n === 1 ? 'recurso' : 'recursos'}`,
  seleccion: (cuantos) => `Selección de ${cuantos}`,
  ya_no_estan: 'Estos recursos ya no están',
  autor_cartel: 'Sobre el autor',
  autor_t: 'Sobre el autor',
  autor: `<div class="hoja-autor"><h3>Juan José de Haro</h3><p class="cargo">Doctor en Biología · docente de Biología, Matemáticas y Digitalización</p><p>Su trabajo se centra en la inteligencia artificial aplicada a la educación, el software libre y los recursos educativos abiertos. Todo lo que hace está en esta escuela: aplicaciones, guías, libros y asistentes de IA, con el blog <a href="https://educacion.bilateria.org/">Bilateria</a> y el <a href="https://diarioiaeducativa.github.io/">Diario de IA Educativa</a>.</p><p>Creó en Telegram las comunidades docentes <a href="https://t.me/ChatGPTedu">ChatGPT-IA-edu</a>, <a href="https://t.me/vceduca">Vibe Coding Educativo</a> y <a href="https://t.me/eXeLearning">eXeLearning</a>, que administra junto con otras personas. Ha impartido cursos y conferencias para el INTEF y varias comunidades autónomas, y es autor del <a href="https://jjdeharo.github.io/miae/">Marco para la integración de la IA generativa en las tareas educativas</a> (MIAE) y de la guía <a href="https://vibe-coding-educativo.github.io/vibe-responsable/">Vibe coding responsable</a>.</p><p>Entomólogo de formación, comparte sus observaciones de insectos y otras especies en <a href="https://www.inaturalist.org/observations?place_id=any&amp;user_id=jjdeharo&amp;verifiable=any">iNaturalist</a>.</p></div><p class="perfiles"><a href="https://educacion.bilateria.org/">Blog</a><a href="https://github.com/jjdeharo">GitHub</a><a href="https://scholar.google.es/citations?user=qDZ1GOUAAAAJ&amp;hl=es">Google Scholar</a><a href="https://orcid.org/0000-0002-8064-5583">ORCID</a><a href="https://zenodo.org/search?q=metadata.creators.person_or_org.identifiers.identifier%3A%220000-0002-8064-5583%22&amp;sort=newest">Zenodo</a><a href="https://www.inaturalist.org/observations?place_id=any&amp;user_id=jjdeharo&amp;verifiable=any">iNaturalist</a><a href="https://www.linkedin.com/in/jjdeharo">LinkedIn</a><a href="https://bsky.app/profile/jjdeharo.bsky.social">Bluesky</a><a href="https://x.com/jjdeharo">X</a><a href="#leer/pago">Libros</a></p>`,
  creditos_t: 'Créditos y uso de IA',
  creditos_corto: 'Créditos',
  // La búsqueda
  resultados: (n) => `${n} ${n === 1 ? 'resultado' : 'resultados'}`,
  sr_resultados: (n) => (n === 1 ? ' resultado' : ' resultados'),
  con: (que, q) => `${que} con «${q}»`,
  conserjeria: 'Conserjería',
  lo_buscado: (q) => `«${q}»`,
  donde_hay: 'Dónde hay resultados',
  ningun_resultado: (q) => `Ningún resultado con «${q}»`,
  buscar_en: 'Buscar en',
  lugar_apps: 'Aplicaciones',
  lugar_biblioteca: 'Biblioteca',
  lugar_blog: 'Blog',
  y: ' y ',
  articulos_blog: 'Artículos del blog',
  marca_donde: 'Marca dónde quieres buscar.',
  hay_sin_marcar: 'Hay resultados en lo que no está marcado.',
  prueba_otra: 'Prueba con otra palabra o entra en un aula.',
  esta_busqueda: 'esta búsqueda',
  // Compartir y elegir varios
  compartir: 'Compartir',
  compartir_que: (que) => `Compartir ${que}`,
  enviar: 'Enviar',
  copiar: 'Copiar el enlace',
  copiado: 'Enlace copiado',
  elegir_varios: 'Elegir varios recursos',
  elegidos: 'Recursos elegidos',
  elegir: (nombre) => `Elegir ${nombre}`,
  marca_los: 'Marca los que quieras',
  salir: 'Salir',
  // El pie y los créditos (HTML)
  pie: (v) => `© 2026 Juan José de Haro. <a href="https://github.com/jjdeharo/jjdeharo.github.io/releases">Versión ${v}</a>. <a href="https://github.com/jjdeharo/jjdeharo.github.io">Código</a> <a href="https://www.gnu.org/licenses/agpl-3.0.html">AGPL v3</a>, contenidos <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es">CC BY-SA 4.0</a>. <a href="#creditos">Créditos y uso de IA</a>.`,
  creditos: `<h3>Uso de IA</h3>
<p>Esta página está hecha con IA, en el <a href="https://jjdeharo.github.io/miae/?nivel=4">nivel 4 del MIAE</a> (cocreación), con Claude. El autor ha decidido la organización y el diseño, y ha probado la página para detectar errores y aspectos que mejorar. La accesibilidad y el funcionamiento se comprueban además con pruebas automáticas en cada cambio.</p>
<p><a href="https://vibe-coding-educativo.github.io/vibe-responsable/vcer/?r=recomendable&amp;p=100&amp;f=2026-12&amp;v=1.10.1&amp;t=IES%20Bilateria&amp;u=https%3A%2F%2Fjjdeharo.github.io%2F">Evaluación VCER de la versión 1.10.1: Recomendable (100 %), diciembre de 2026</a>. <a href="https://github.com/jjdeharo/jjdeharo.github.io/blob/main/evaluacion-vcer.md">Informe completo</a>.</p>
<h3>Privacidad</h3>
<p>Esta página no pide datos ni usa cookies. Para saber cuántas visitas recibe, qué partes se leen y qué recursos se abren, el navegador guarda la hora de la última visita y envía a bilateria.org, el servidor del autor, solo qué página o qué recurso se ha abierto; no se guarda la dirección IP ni nada que identifique a quien la visita. Además, guarda en el propio navegador, sin enviarla a ningún sitio, la lista de los recursos que se abren y de los que sugiere el gato de las aulas, para que no repita ni sugiera los que ya se conocen. Lo guardado en el navegador se borra a los 13 meses; las cifras se guardan 25 meses, y después solo queda el total de cada año. Si la página se instala como aplicación, guarda además en el aparato una copia de lo que se ve, para abrirla sin conexión; se borra al borrar los datos del navegador. Los artículos del blog y las noticias del Diario se copian en la página. Solo el pódcast de algunos artículos se reproduce desde Internet Archive, y únicamente si se pulsa para escucharlo.</p>
<h3>Licencias</h3>
<p>© 2026 <a href="https://bilateria.org">Juan José de Haro</a>. El <a href="https://github.com/jjdeharo/jjdeharo.github.io">código</a> se publica con la licencia <a href="https://www.gnu.org/licenses/agpl-3.0.html">AGPL v3</a>, y los textos, los dibujos y las capturas, con <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.es">CC BY-SA 4.0</a>, salvo el material de otros:</p>
<ul>
  <li>Tipografía <a href="https://github.com/googlefonts/lexend">Lexend</a>, de The Lexend Project Authors (OFL 1.1).</li>
  <li>Iconos de los botones, de <a href="https://lucide.dev">Lucide</a> (ISC).</li>
  <li>Icono de Telegram, de <a href="https://simpleicons.org">Simple Icons</a> (CC0); la marca es de Telegram.</li>
  <li>Logotipo de <a href="https://github.com/exelearning/exelearning">eXeLearning</a>, del proyecto eXeLearning (AGPL v3).</li>
  <li>Imagen del grupo <a href="https://t.me/EduMediaIAG">EduMedia-IAG</a>, de Raül Torres, que lo creó.</li>
  <li>Noticias y dibujos del <a href="https://diarioiaeducativa.github.io/">Diario de IA Educativa</a>, de Juan José de Haro (CC BY-SA 4.0), redactados por agentes de IA a partir de las conversaciones de los grupos.</li>
  <li>Mapas de las capturas del Planificador de rutas y de El viaje del Beagle, de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> y quienes colaboran en él (ODbL).</li>
  <li>Emojis de las capturas, de <a href="https://github.com/googlefonts/noto-emoji">Noto Emoji</a>, de Google (OFL 1.1).</li>
  <li>Cubierta de <i>Ciudadanía e identidad digital</i>, del <a href="https://www.libreria.educacion.gob.es/libro/ciudadania-e-identidad-digital_179846/">Ministerio de Educación</a>, y primera página de los capítulos de los informes ODITE, de <a href="https://ciberespiral.org/">Espiral</a>, para identificarlos.</li>
</ul>
<p>La imagen del grupo ChatGPT-IA-edu, el icono de Karla bot, la foto de la captura del Visor 360° y la mayoría de las cubiertas de los artículos están generadas con IA.</p>`,
};

TEXTOS.ca = {
  tambien_en: 'També a',
  titulo_pagina: 'Escuela Bilateria · recursos educatius',
  subtitulo: 'El web de Juan José de Haro: educació, IA i programari lliure',
  buscar_aria: 'Cerca un recurs',
  buscar_ph: 'Cerca: grups, examen…',
  idioma_t: 'Idioma',
  ver_noche: 'Veure de nit',
  ver_dia: 'Veure de dia',
  edificio: 'Blog, diari, grups i temes',
  blog_sub: 'Blog sobre educació',
  grupo_telegram: 'Grup de Telegram ',
  grupo_chatgpt: 'Ús de la intel·ligència artificial en educació: experiències, eines i dubtes.',
  grupo_vce: 'Creació d’aplicacions educatives amb IA, descrivint amb paraules què vols fer.',
  grupo_edumedia: 'IA generativa per crear àudio, vídeo i imatges en les propostes didàctiques.',
  grupo_exelearning: 'Ajuda i recursos per a qui crea materials didàctics amb el programa eXeLearning.',
  // L’escala i la porta
  valla_rotulo: 'Novetats',
  valla_recurso: 'Recurs nou',
  valla_blog: 'Al blog',
  hueco_nuevas_t: 'Els últims recursos',
  hueco_todas: 'Tot',
  hueco_todas_t: 'Tot, per ordre alfabètic',
  sr_recursos: ' recursos',
  de_pago: 'De pagament · Amazon',
  cuaderno_google: 'Gemini Notebook · compte de Google',
  relacionado: 'Relacionat:',
  relacionados: 'Relacionats:',
  forma_parte: 'Forma part de:',
  ver_en_aula: 'Veure-ho a la seva aula',
  grupos_lema: 'Punt de trobada i debat docent',
  // Al dibuix de l’aula d’àudio i vídeo: el rètol lluminós de la ràdio (10 caràcters com a màxim)
  en_el_aire: 'EN ANTENA',
  // El quiosc i el Diari
  prensa: 'Premsa',
  quiosco_que: 'Les notícies d’IA educativa d’aquest dia, al Diario de IA Educativa',
  leer_diario: 'Llegir al diari',
  portada_diario: 'Portada del diari',
  breves: 'Breus',
  vineta: 'La vinyeta de Tiza y Algoritmo',
  a_partir: 'A partir de',
  comprobado: 'Comprovat a',
  en_el_diario: 'Escoltar, comentar o compartir aquesta notícia al diari',
  navegacion: 'Navegació',
  ant_noticia: 'Notícia anterior',
  sig_noticia: 'Notícia següent',
  vecinas_noticia: 'Notícia anterior i següent',
  ant_articulo: 'Article anterior',
  sig_articulo: 'Article següent',
  vecinas_articulo: 'Article anterior i següent',
  // El tauler del blog
  buscar_blog: 'Cerca al blog',
  buscar_blog_ph: 'Cerca al blog…',
  ir_al_blog: 'Anar al blog',
  cerrar: 'Tancar',
  ultimos_articulos: 'Últims articles',
  todos_articulos: 'Tots els articles',
  articulos: (n) => (n === 1 ? 'Un article' : `${n} articles`),
  ningun_articulo: (q) => `Cap article amb «${q}». Prova amb una altra paraula.`,
  cargando: 'S’està carregant l’article…',
  no_carga: 'No s’ha pogut carregar l’article.',
  leelo_en_blog: 'Llegeix-lo al blog',
  leer_en_blog: 'Llegir al blog i comentar',
  // Les vistes
  todas_aulas: 'Totes les aules',
  otra_aula: 'Anar a una altra aula',
  acciones: 'Accions',
  abrir_app: 'Obrir',
  leer_pk: 'Llegir a PageKeeper',
  pk_t: 'L’obre a PageKeeper, un lector lliure i gratuït que recorda la pàgina per on vas',
  esta_en: 'És a',
  gato_t: 'El gat et suggereix un recurs d’aquesta aula',
  gato_solo: 'El gat',
  gato_prueba: 'Has provat això?',
  gato_nuevo: 'Nou en aquesta aula:',
  gato_todo: 'Ja has obert tota l’aula. Hi tornes?',
  temas: 'Temes',
  apartados: 'Apartats',
  otras: 'Altres',
  al_azar: 'A l’atzar',
  otros: 'Altres',
  estos_recursos: 'aquests recursos',
  ultimos_recursos: 'Últims recursos',
  vestibulo: 'Vestíbul',
  vestibulo_frase: 'Tota l’escola, per ordre alfabètic.',
  ir_aula: 'Anar a una aula',
  gato_t_escuela: 'El gat et suggereix un recurs',
  gato_nuevo_escuela: 'Nou a l’escola:',
  gato_todo_escuela: 'Ja has obert tota l’escola. Hi tornes?',
  todo_instituto: 'Tota l’escola',
  por_orden: (n) => `${n}, per ordre alfabètic.`,
  recursos: (n) => `${n} ${n === 1 ? 'recurs' : 'recursos'}`,
  seleccion: (cuantos) => `Selecció de ${cuantos}`,
  ya_no_estan: 'Aquests recursos ja no hi són',
  autor_cartel: 'Sobre l’autor',
  autor_t: 'Sobre l’autor',
  autor: `<div class="hoja-autor"><h3>Juan José de Haro</h3><p class="cargo">Doctor en Biologia · docent de Biologia, Matemàtiques i Digitalització</p><p>La seva feina se centra en la intel·ligència artificial aplicada a l’educació, el programari lliure i els recursos educatius oberts. Tot el que fa és en aquesta escola: aplicacions, guies, llibres i assistents d’IA, amb el blog <a href="https://educacion.bilateria.org/">Bilateria</a> i el <a href="https://diarioiaeducativa.github.io/">Diario de IA Educativa</a>.</p><p>Va crear a Telegram les comunitats docents <a href="https://t.me/ChatGPTedu">ChatGPT-IA-edu</a>, <a href="https://t.me/vceduca">Vibe Coding Educativo</a> i <a href="https://t.me/eXeLearning">eXeLearning</a>, que administra juntament amb altres persones. Ha impartit cursos i conferències per a l’INTEF i diverses comunitats autònomes, i és autor del <a href="https://jjdeharo.github.io/miae/">Marc per a la integració de la IA generativa en les tasques educatives</a> (MIAE) i de la guia <a href="https://vibe-coding-educativo.github.io/vibe-responsable/">Vibe coding responsable</a>.</p><p>Entomòleg de formació, comparteix les seves observacions d’insectes i altres espècies a <a href="https://www.inaturalist.org/observations?place_id=any&amp;user_id=jjdeharo&amp;verifiable=any">iNaturalist</a>.</p></div><p class="perfiles"><a href="https://educacion.bilateria.org/">Blog</a><a href="https://github.com/jjdeharo">GitHub</a><a href="https://scholar.google.es/citations?user=qDZ1GOUAAAAJ&amp;hl=es">Google Scholar</a><a href="https://orcid.org/0000-0002-8064-5583">ORCID</a><a href="https://zenodo.org/search?q=metadata.creators.person_or_org.identifiers.identifier%3A%220000-0002-8064-5583%22&amp;sort=newest">Zenodo</a><a href="https://www.inaturalist.org/observations?place_id=any&amp;user_id=jjdeharo&amp;verifiable=any">iNaturalist</a><a href="https://www.linkedin.com/in/jjdeharo">LinkedIn</a><a href="https://bsky.app/profile/jjdeharo.bsky.social">Bluesky</a><a href="https://x.com/jjdeharo">X</a><a href="#leer/pago">Llibres</a></p>`,
  creditos_t: 'Crèdits i ús de la IA',
  creditos_corto: 'Crèdits',
  // La cerca
  resultados: (n) => `${n} ${n === 1 ? 'resultat' : 'resultats'}`,
  sr_resultados: (n) => (n === 1 ? ' resultat' : ' resultats'),
  con: (que, q) => `${que} amb «${q}»`,
  conserjeria: 'Consergeria',
  lo_buscado: (q) => `«${q}»`,
  donde_hay: 'On hi ha resultats',
  ningun_resultado: (q) => `Cap resultat amb «${q}»`,
  buscar_en: 'Cerca a',
  lugar_apps: 'Aplicacions',
  lugar_biblioteca: 'Biblioteca',
  lugar_blog: 'Blog',
  y: ' i ',
  articulos_blog: 'Articles del blog',
  marca_donde: 'Marca on vols cercar.',
  hay_sin_marcar: 'Hi ha resultats als llocs que no has marcat.',
  prueba_otra: 'Prova amb una altra paraula o entra en una aula.',
  esta_busqueda: 'aquesta cerca',
  // Compartir i triar-ne diversos
  compartir: 'Compartir',
  compartir_que: (que) => `Compartir ${que}`,
  enviar: 'Enviar',
  copiar: 'Copiar l’enllaç',
  copiado: 'Enllaç copiat',
  elegir_varios: 'Triar diversos recursos',
  elegidos: 'Recursos triats',
  elegir: (nombre) => `Triar ${nombre}`,
  marca_los: 'Marca els que vulguis',
  salir: 'Sortir',
  // El peu i els crèdits (HTML)
  pie: (v) => `© 2026 Juan José de Haro. <a href="https://github.com/jjdeharo/jjdeharo.github.io/releases">Versió ${v}</a>. <a href="https://github.com/jjdeharo/jjdeharo.github.io">Codi</a> <a href="https://www.gnu.org/licenses/agpl-3.0.html">AGPL v3</a>, continguts <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ca">CC BY-SA 4.0</a>. <a href="#creditos">Crèdits i ús de la IA</a>.`,
  creditos: `<h3>Ús de la IA</h3>
<p>Aquesta pàgina s’ha fet amb IA, al <a href="https://jjdeharo.github.io/miae/?nivel=4">nivell 4 del MIAE</a> (cocreació), amb Claude. L’autor n’ha decidit l’organització i el disseny i ha provat la pàgina per detectar-hi errors i aspectes que cal millorar. A més, amb cada canvi es comproven l’accessibilitat i el funcionament amb proves automàtiques.</p>
<p><a href="https://vibe-coding-educativo.github.io/vibe-responsable/vcer/?r=recomendable&amp;p=100&amp;f=2026-12&amp;v=1.10.1&amp;t=IES%20Bilateria&amp;u=https%3A%2F%2Fjjdeharo.github.io%2F">Avaluació VCER de la versió 1.10.1: Recomanable (100 %), desembre de 2026</a>. <a href="https://github.com/jjdeharo/jjdeharo.github.io/blob/main/evaluacion-vcer.md">Informe complet</a>.</p>
<h3>Privadesa</h3>
<p>Aquesta pàgina no demana dades ni fa servir galetes. Per saber quantes visites rep, quines parts es llegeixen i quins recursos s’obren, el navegador desa l’hora de l’última visita i envia a bilateria.org, el servidor de l’autor, només quina pàgina o quin recurs s’ha obert; no es desa l’adreça IP ni res que identifiqui qui la visita. A més, desa al mateix navegador, sense enviar-la enlloc, la llista dels recursos que s’obren i dels que suggereix el gat de les aules, perquè no repeteixi ni suggereixi els que ja es coneixen. El que es desa al navegador s’esborra als 13 mesos; les xifres es desen 25 mesos, i després només en queda el total de cada any. Si la pàgina s’instal·la com a aplicació, desa a més al dispositiu una còpia del que es veu, per obrir-la sense connexió; s’esborra en esborrar les dades del navegador. Els articles del blog i les notícies del diari es copien a la pàgina. Només el pòdcast d’alguns articles es reprodueix des d’Internet Archive, i només si prems per escoltar-lo.</p>
<h3>Llicències</h3>
<p>© 2026 <a href="https://bilateria.org">Juan José de Haro</a>. El <a href="https://github.com/jjdeharo/jjdeharo.github.io">codi</a> es publica amb la llicència <a href="https://www.gnu.org/licenses/agpl-3.0.html">AGPL v3</a>, i els textos, els dibuixos i les captures, amb <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ca">CC BY-SA 4.0</a>, tret del material d’altres persones i entitats:</p>
<ul>
  <li>Tipografia <a href="https://github.com/googlefonts/lexend">Lexend</a>, de The Lexend Project Authors (OFL 1.1).</li>
  <li>Icones dels botons, de <a href="https://lucide.dev">Lucide</a> (ISC).</li>
  <li>Icona de Telegram, de <a href="https://simpleicons.org">Simple Icons</a> (CC0). La marca és de Telegram.</li>
  <li>Logotip d’<a href="https://github.com/exelearning/exelearning">eXeLearning</a>, del projecte eXeLearning (AGPL v3).</li>
  <li>Imatge del grup <a href="https://t.me/EduMediaIAG">EduMedia-IAG</a>, de Raül Torres, que va crear el grup.</li>
  <li>Notícies i dibuixos del <a href="https://diarioiaeducativa.github.io/">Diario de IA Educativa</a>, de Juan José de Haro (CC BY-SA 4.0), elaborats per agents d’IA a partir de les converses dels grups.</li>
  <li>Mapes de les captures del Planificador de rutes i d’El viatge del Beagle, d’<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> i de qui hi col·labora (ODbL).</li>
  <li>Emojis de les captures, de <a href="https://github.com/googlefonts/noto-emoji">Noto Emoji</a>, de Google (OFL 1.1).</li>
  <li>Coberta de <i>Ciudadanía e identidad digital</i>, del <a href="https://www.libreria.educacion.gob.es/libro/ciudadania-e-identidad-digital_179846/">Ministeri d’Educació</a>, i primera pàgina dels capítols dels informes ODITE, d’<a href="https://ciberespiral.org/">Espiral</a>, per identificar-los.</li>
</ul>
<p>La imatge del grup ChatGPT-IA-edu, la icona de Karla bot, la foto de la captura del Visor 360° i la majoria de les cobertes dels articles s’han generat amb IA.</p>`,
};

TEXTOS.gl = {
  tambien_en: 'Tamén en',
  titulo_pagina: 'Escuela Bilateria · recursos educativos',
  subtitulo: 'A web de Juan José de Haro: educación, IA e software libre',
  buscar_aria: 'Buscar un recurso',
  buscar_ph: 'Buscar: grupos, exame…',
  idioma_t: 'Idioma',
  ver_noche: 'Ver de noite',
  ver_dia: 'Ver de día',
  edificio: 'Blog, diario, grupos e temas',
  blog_sub: 'Blog sobre educación',
  grupo_telegram: 'Grupo de Telegram ',
  grupo_chatgpt: 'Uso da intelixencia artificial na educación: experiencias, ferramentas e dúbidas.',
  grupo_vce: 'Creación de aplicacións educativas con IA, describindo con palabras o que se quere.',
  grupo_edumedia: 'IA xerativa para crear audio, vídeo e imaxes nas propostas didácticas.',
  grupo_exelearning: 'Axuda e recursos para quen crea materiais didácticos co programa eXeLearning.',
  // A escaleira e a porta
  valla_rotulo: 'Novidades',
  valla_recurso: 'Recurso novo',
  valla_blog: 'No blog',
  hueco_nuevas_t: 'Os últimos recursos',
  hueco_todas: 'Todo',
  hueco_todas_t: 'Todo, por orde alfabética',
  sr_recursos: ' recursos',
  de_pago: 'De pagamento · Amazon',
  cuaderno_google: 'Gemini Notebook · conta de Google',
  relacionado: 'Relacionado:',
  relacionados: 'Relacionados:',
  forma_parte: 'Forma parte de:',
  ver_en_aula: 'Ver na súa aula',
  grupos_lema: 'Punto de encontro e debate docente',
  // No debuxo da aula de audio e vídeo: o letreiro luminoso da radio (10 caracteres como máximo)
  en_el_aire: 'EN DIRECTO',
  // O quiosco e o Diario
  prensa: 'Prensa',
  quiosco_que: 'As novas de IA educativa deste día, no Diario de IA Educativa',
  leer_diario: 'Ler no diario',
  portada_diario: 'Portada do diario',
  breves: 'Breves',
  vineta: 'A viñeta de Tiza y Algoritmo',
  a_partir: 'A partir de',
  comprobado: 'Comprobado en',
  en_el_diario: 'Escoitar, comentar ou compartir esta nova no Diario',
  navegacion: 'Navegación',
  ant_noticia: 'Nova anterior',
  sig_noticia: 'Nova seguinte',
  vecinas_noticia: 'Nova anterior e seguinte',
  ant_articulo: 'Artigo anterior',
  sig_articulo: 'Artigo seguinte',
  vecinas_articulo: 'Artigo anterior e seguinte',
  // O taboleiro do blog
  buscar_blog: 'Buscar no blog',
  buscar_blog_ph: 'Buscar no blog…',
  ir_al_blog: 'Ir ao blog',
  cerrar: 'Pechar',
  ultimos_articulos: 'Últimos artigos',
  todos_articulos: 'Todos os artigos',
  articulos: (n) => (n === 1 ? 'Un artigo' : `${n} artigos`),
  ningun_articulo: (q) => `Ningún artigo con «${q}». Proba con outra palabra.`,
  cargando: 'Cargando o artigo…',
  no_carga: 'Non se puido cargar o artigo.',
  leelo_en_blog: 'Leo no blog',
  leer_en_blog: 'Ler no blog e comentar',
  // As vistas
  todas_aulas: 'Todas as aulas',
  otra_aula: 'Ir a outra aula',
  acciones: 'Accións',
  abrir_app: 'Abrir',
  leer_pk: 'Ler en PageKeeper',
  pk_t: 'Ábreo en PageKeeper, un lector libre e gratuíto que lembra a páxina pola que vas',
  esta_en: 'Está en',
  gato_t: 'O gato suxíreche un recurso desta aula',
  gato_solo: 'O gato',
  gato_prueba: 'Probaches isto?',
  gato_nuevo: 'Novo nesta aula:',
  gato_todo: 'Xa abriches toda a aula. Repites?',
  temas: 'Temas',
  apartados: 'Seccións',
  otras: 'Outras',
  al_azar: 'Ao chou',
  otros: 'Outros',
  estos_recursos: 'estes recursos',
  ultimos_recursos: 'Últimos recursos',
  vestibulo: 'Vestíbulo',
  vestibulo_frase: 'Toda a escola, por orde alfabética.',
  ir_aula: 'Ir a unha aula',
  gato_t_escuela: 'O gato suxíreche un recurso',
  gato_nuevo_escuela: 'Novo na escola:',
  gato_todo_escuela: 'Xa abriches toda a escola. Repites?',
  todo_instituto: 'Toda a escola',
  por_orden: (n) => `${n}, por orde alfabética.`,
  recursos: (n) => `${n} ${n === 1 ? 'recurso' : 'recursos'}`,
  seleccion: (cuantos) => `Selección de ${cuantos}`,
  ya_no_estan: 'Estes recursos xa non están dispoñibles',
  autor_cartel: 'Sobre o autor',
  autor_t: 'Sobre o autor',
  autor: `<div class="hoja-autor"><h3>Juan José de Haro</h3><p class="cargo">Doutor en Bioloxía · docente de Bioloxía, Matemáticas e Dixitalización</p><p>O seu traballo céntrase na intelixencia artificial aplicada á educación, o software libre e os recursos educativos abertos. Todo o que fai está nesta escola: aplicacións, guías, libros e asistentes de IA, co blog <a href="https://educacion.bilateria.org/">Bilateria</a> e o <a href="https://diarioiaeducativa.github.io/">Diario de IA Educativa</a>.</p><p>Creou en Telegram as comunidades docentes <a href="https://t.me/ChatGPTedu">ChatGPT-IA-edu</a>, <a href="https://t.me/vceduca">Vibe Coding Educativo</a> e <a href="https://t.me/eXeLearning">eXeLearning</a>, que administra xunto con outras persoas. Impartiu cursos e conferencias para o INTEF e varias comunidades autónomas, e é autor do <a href="https://jjdeharo.github.io/miae/">Marco para a integración da IA xerativa nas tarefas educativas</a> (MIAE) e da guía <a href="https://vibe-coding-educativo.github.io/vibe-responsable/">Vibe coding responsable</a>.</p><p>Entomólogo de formación, comparte as súas observacións de insectos e outras especies en <a href="https://www.inaturalist.org/observations?place_id=any&amp;user_id=jjdeharo&amp;verifiable=any">iNaturalist</a>.</p></div><p class="perfiles"><a href="https://educacion.bilateria.org/">Blog</a><a href="https://github.com/jjdeharo">GitHub</a><a href="https://scholar.google.es/citations?user=qDZ1GOUAAAAJ&amp;hl=es">Google Scholar</a><a href="https://orcid.org/0000-0002-8064-5583">ORCID</a><a href="https://zenodo.org/search?q=metadata.creators.person_or_org.identifiers.identifier%3A%220000-0002-8064-5583%22&amp;sort=newest">Zenodo</a><a href="https://www.inaturalist.org/observations?place_id=any&amp;user_id=jjdeharo&amp;verifiable=any">iNaturalist</a><a href="https://www.linkedin.com/in/jjdeharo">LinkedIn</a><a href="https://bsky.app/profile/jjdeharo.bsky.social">Bluesky</a><a href="https://x.com/jjdeharo">X</a><a href="#leer/pago">Libros</a></p>`,
  creditos_t: 'Créditos e uso da IA',
  creditos_corto: 'Créditos',
  // A busca
  resultados: (n) => `${n} ${n === 1 ? 'resultado' : 'resultados'}`,
  sr_resultados: (n) => (n === 1 ? ' resultado' : ' resultados'),
  con: (que, q) => `${que} con «${q}»`,
  conserjeria: 'Conserxería',
  lo_buscado: (q) => `«${q}»`,
  donde_hay: 'Onde hai resultados',
  ningun_resultado: (q) => `Ningún resultado con «${q}»`,
  buscar_en: 'Buscar en',
  lugar_apps: 'Aplicacións',
  lugar_biblioteca: 'Biblioteca',
  lugar_blog: 'Blog',
  y: ' e ',
  articulos_blog: 'Artigos do blog',
  marca_donde: 'Marca onde queres buscar.',
  hay_sin_marcar: 'Hai resultados nas opcións que non marcaches.',
  prueba_otra: 'Proba con outra palabra ou entra nunha aula.',
  esta_busqueda: 'esta busca',
  // Compartir e escoller varios
  compartir: 'Compartir',
  compartir_que: (que) => `Compartir ${que}`,
  enviar: 'Enviar',
  copiar: 'Copiar a ligazón',
  copiado: 'Ligazón copiada',
  elegir_varios: 'Escoller varios recursos',
  elegidos: 'Recursos escollidos',
  elegir: (nombre) => `Escoller ${nombre}`,
  marca_los: 'Marca os que queiras',
  salir: 'Saír',
  // O pé e os créditos (HTML)
  pie: (v) => `© 2026 Juan José de Haro. <a href="https://github.com/jjdeharo/jjdeharo.github.io/releases">Versión ${v}</a>. <a href="https://github.com/jjdeharo/jjdeharo.github.io">Código</a> <a href="https://www.gnu.org/licenses/agpl-3.0.html">AGPL v3</a>, contidos <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.gl">CC BY-SA 4.0</a>. <a href="#creditos">Créditos e uso da IA</a>.`,
  creditos: `<h3>Uso da IA</h3>
<p>Esta páxina está feita con IA, no <a href="https://jjdeharo.github.io/miae/?nivel=4">nivel 4 do MIAE</a> (cocreación), con Claude. O autor decidiu a organización e o deseño, e probou a páxina para detectar erros e ver que se podía mellorar. A accesibilidade e o funcionamento compróbanse tamén con probas automáticas en cada cambio.</p>
<p><a href="https://vibe-coding-educativo.github.io/vibe-responsable/vcer/?r=recomendable&amp;p=100&amp;f=2026-12&amp;v=1.10.1&amp;t=IES%20Bilateria&amp;u=https%3A%2F%2Fjjdeharo.github.io%2F">Avaliación VCER da versión 1.10.1: Recomendable (100 %), decembro de 2026</a>. <a href="https://github.com/jjdeharo/jjdeharo.github.io/blob/main/evaluacion-vcer.md">Informe completo</a>.</p>
<h3>Privacidade</h3>
<p>Esta páxina non pide datos nin usa cookies. Para saber cantas visitas recibe, que partes se len e que recursos se abren, o navegador garda a hora da última visita e envía a bilateria.org, o servidor do autor, só que páxina ou que recurso se abriu; non se garda o enderezo IP nin nada que identifique a quen a visita. Ademais, garda no propio navegador, sen enviala a ningures, a lista dos recursos que se abren e dos que suxire o gato das aulas, para que non repita nin suxira os que xa se coñecen. O que se garda no navegador bórrase aos 13 meses; as cifras gárdanse 25 meses, e despois só queda o total de cada ano. Se a páxina se instala como aplicación, garda ademais no dispositivo unha copia do que se ve, para abrila sen conexión; bórrase ao borrar os datos do navegador. Os artigos do blog e as novas do Diario cópianse na páxina. Só o pódcast dalgúns artigos se reproduce desde Internet Archive, e unicamente se premes para escoitalo.</p>
<h3>Licenzas</h3>
<p>© 2026 <a href="https://bilateria.org">Juan José de Haro</a>. O <a href="https://github.com/jjdeharo/jjdeharo.github.io">código</a> publícase coa licenza <a href="https://www.gnu.org/licenses/agpl-3.0.html">AGPL v3</a>, e os textos, os debuxos e as capturas, con <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.gl">CC BY-SA 4.0</a>, agás o material doutras persoas:</p>
<ul>
  <li>Tipografía <a href="https://github.com/googlefonts/lexend">Lexend</a>, de The Lexend Project Authors (OFL 1.1).</li>
  <li>Iconas dos botóns, de <a href="https://lucide.dev">Lucide</a> (ISC).</li>
  <li>Icona de Telegram, de <a href="https://simpleicons.org">Simple Icons</a> (CC0); a marca é de Telegram.</li>
  <li>Logotipo de <a href="https://github.com/exelearning/exelearning">eXeLearning</a>, do proxecto eXeLearning (AGPL v3).</li>
  <li>Imaxe do grupo <a href="https://t.me/EduMediaIAG">EduMedia-IAG</a>, de Raül Torres, que o creou.</li>
  <li>Novas e debuxos do <a href="https://diarioiaeducativa.github.io/">Diario de IA Educativa</a>, de Juan José de Haro (CC BY-SA 4.0), redactados por axentes de IA a partir das conversas dos grupos.</li>
  <li>Mapas das capturas do Planificador de rutas e de El viaje del Beagle, de <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> e de quen colabora no proxecto (ODbL).</li>
  <li>Emojis das capturas, de <a href="https://github.com/googlefonts/noto-emoji">Noto Emoji</a>, de Google (OFL 1.1).</li>
  <li>Cuberta de <i>Ciudadanía e identidad digital</i>, do <a href="https://www.libreria.educacion.gob.es/libro/ciudadania-e-identidad-digital_179846/">Ministerio de Educación</a>, e primeira páxina dos capítulos dos informes ODITE, de <a href="https://ciberespiral.org/">Espiral</a>, para identificalos.</li>
</ul>
<p>A imaxe do grupo ChatGPT-IA-edu, a icona de Karla bot, a foto da captura do Visor 360° e a maioría das cubertas dos artigos xeráronse con IA.</p>`,
};

TEXTOS.eu = {
  tambien_en: 'Hemen ere',
  titulo_pagina: 'Escuela Bilateria · hezkuntza-baliabideak',
  subtitulo: 'Juan José de Haroren webgunea: hezkuntza, AA eta software librea',
  buscar_aria: 'Bilatu baliabide bat',
  buscar_ph: 'Bilatu: taldeak, azterketa…',
  idioma_t: 'Hizkuntza',
  ver_noche: 'Gauez ikusi',
  ver_dia: 'Egunez ikusi',
  edificio: 'Bloga, egunkaria, taldeak eta gaiak',
  blog_sub: 'Hezkuntzari buruzko bloga',
  grupo_telegram: 'Telegram taldea: ',
  grupo_chatgpt: 'Adimen artifizialaren erabilera hezkuntzan: esperientziak, tresnak eta zalantzak.',
  grupo_vce: 'Hezkuntzarako aplikazioak AArekin sortzea, nahi dena hitzez azalduz.',
  grupo_edumedia: 'AA sortzailea, proposamen didaktikoetarako audioa, bideoa eta irudiak sortzeko.',
  grupo_exelearning: 'eXeLearning programarekin material didaktikoak sortzen dituztenentzako laguntza eta baliabideak.',
  // La valla y la puerta
  valla_rotulo: 'Berrikuntzak',
  valla_recurso: 'Baliabide berria',
  valla_blog: 'Blogean',
  hueco_nuevas_t: 'Azken baliabideak',
  hueco_todas: 'Guztia',
  hueco_todas_t: 'Guztia, ordena alfabetikoan',
  sr_recursos: ' baliabide',
  de_pago: 'Ordainpekoa · Amazon',
  cuaderno_google: 'Gemini Notebook · Google kontua',
  relacionado: 'Lotuta:',
  relacionados: 'Lotuta:',
  forma_parte: 'Bilduma:',
  ver_en_aula: 'Ikusi bere ikasgelan',
  grupos_lema: 'Irakasleen topagunea eta eztabaida',
  // En el dibujo del aula de audio y vídeo: el letrero luminoso de la radio (10 letras como mucho)
  en_el_aire: 'ZUZENEAN',
  // El quiosco y el Diario
  prensa: 'Prentsa',
  quiosco_que: 'Egun horretako hezkuntzako AAri buruzko berriak, «Diario de IA Educativa» egunkarian',
  leer_diario: 'Irakurri egunkarian',
  portada_diario: 'Egunkariaren azala',
  breves: 'Albiste laburrak',
  vineta: '«Tiza y Algoritmo»ren bineta',
  a_partir: 'Oinarria',
  comprobado: 'Non egiaztatu den',
  en_el_diario: 'Entzun, komentatu edo partekatu albiste hau egunkarian',
  navegacion: 'Nabigazioa',
  ant_noticia: 'Aurreko albistea',
  sig_noticia: 'Hurrengo albistea',
  vecinas_noticia: 'Aurreko eta hurrengo albisteak',
  ant_articulo: 'Aurreko artikulua',
  sig_articulo: 'Hurrengo artikulua',
  vecinas_articulo: 'Aurreko eta hurrengo artikuluak',
  // El tablón del blog
  buscar_blog: 'Bilatu blogean',
  buscar_blog_ph: 'Bilatu blogean…',
  ir_al_blog: 'Joan blogera',
  cerrar: 'Itxi',
  ultimos_articulos: 'Azken artikuluak',
  todos_articulos: 'Artikulu guztiak',
  articulos: (n) => (n === 1 ? 'Artikulu bat' : `${n} artikulu`),
  ningun_articulo: (q) => `Ez da artikulurik aurkitu «${q}» bilatuta. Saiatu beste hitz batekin.`,
  cargando: 'Artikulua kargatzen…',
  no_carga: 'Ezin izan da artikulua kargatu.',
  leelo_en_blog: 'Irakurri blogean',
  leer_en_blog: 'Irakurri eta komentatu blogean',
  // Las vistas
  todas_aulas: 'Ikasgela guztiak',
  otra_aula: 'Beste ikasgela batera joan',
  acciones: 'Ekintzak',
  abrir_app: 'Ireki',
  leer_pk: 'Irakurri PageKeeper-en',
  pk_t: 'PageKeeper irakurgailu libre eta doakoan irekitzen du: zein orrialdetan zauden gogoratzen du',
  esta_en: 'Hemen dago',
  gato_t: 'Katuak gela honetako baliabide bat iradokitzen dizu',
  gato_solo: 'Katua',
  gato_prueba: 'Probatu duzu hau?',
  gato_nuevo: 'Berria ikasgela honetan:',
  gato_todo: 'Ikasgela osoa ireki duzu jada. Berriro?',
  temas: 'Gaiak',
  apartados: 'Atalak',
  otras: 'Beste batzuk',
  al_azar: 'Ausaz',
  otros: 'Beste batzuk',
  estos_recursos: 'baliabide hauek',
  ultimos_recursos: 'Azken baliabideak',
  vestibulo: 'Atondoa',
  vestibulo_frase: 'Eskola osoa, ordena alfabetikoan.',
  ir_aula: 'Ikasgela batera joan',
  gato_t_escuela: 'Katuak baliabide bat iradokitzen dizu',
  gato_nuevo_escuela: 'Berria eskolan:',
  gato_todo_escuela: 'Eskola osoa ireki duzu jada. Berriro?',
  todo_instituto: 'Eskola osoa',
  por_orden: (n) => `${n} baliabide, ordena alfabetikoan.`,
  recursos: (n) => `${n} baliabide`,
  seleccion: (cuantos) => `Hautaketa: ${cuantos}`,
  ya_no_estan: 'Baliabide hauek jada ez daude eskuragarri',
  autor_cartel: 'Egileari buruz',
  autor_t: 'Egileari buruz',
  autor: `<div class="hoja-autor"><h3>Juan José de Haro</h3><p class="cargo">Biologian doktorea · Biologia, Matematika eta Digitalizazio irakaslea</p><p>Hezkuntzari aplikatutako adimen artifizialean, software librean eta hezkuntza-baliabide irekietan oinarritzen da bere lana. Egiten duen guztia eskola honetan dago: aplikazioak, gidak, liburuak eta AA laguntzaileak, <a href="https://educacion.bilateria.org/">Bilateria</a> blogarekin eta <a href="https://diarioiaeducativa.github.io/">Diario de IA Educativa</a> egunkariarekin batera.</p><p>Telegramen <a href="https://t.me/ChatGPTedu">ChatGPT-IA-edu</a>, <a href="https://t.me/vceduca">Vibe Coding Educativo</a> eta <a href="https://t.me/eXeLearning">eXeLearning</a> irakasle-komunitateak sortu zituen, eta beste pertsona batzuekin batera kudeatzen ditu. INTEFentzat eta hainbat autonomia-erkidegorentzat ikastaroak eta hitzaldiak eman ditu, eta <a href="https://jjdeharo.github.io/miae/">Hezkuntza-zereginetan IA sortzailea integratzeko esparruaren</a> (MIAE) eta <a href="https://vibe-coding-educativo.github.io/vibe-responsable/">Vibe coding responsable</a> gidaren egilea da.</p><p>Entomologoa ikasketaz, intsektuen eta beste espezie batzuen behaketak partekatzen ditu <a href="https://www.inaturalist.org/observations?place_id=any&amp;user_id=jjdeharo&amp;verifiable=any">iNaturalist</a> plataforman.</p></div><p class="perfiles"><a href="https://educacion.bilateria.org/">Blog</a><a href="https://github.com/jjdeharo">GitHub</a><a href="https://scholar.google.es/citations?user=qDZ1GOUAAAAJ&amp;hl=es">Google Scholar</a><a href="https://orcid.org/0000-0002-8064-5583">ORCID</a><a href="https://zenodo.org/search?q=metadata.creators.person_or_org.identifiers.identifier%3A%220000-0002-8064-5583%22&amp;sort=newest">Zenodo</a><a href="https://www.inaturalist.org/observations?place_id=any&amp;user_id=jjdeharo&amp;verifiable=any">iNaturalist</a><a href="https://www.linkedin.com/in/jjdeharo">LinkedIn</a><a href="https://bsky.app/profile/jjdeharo.bsky.social">Bluesky</a><a href="https://x.com/jjdeharo">X</a><a href="#leer/pago">Liburuak</a></p>`,
  creditos_t: 'Kredituak eta AAren erabilera',
  creditos_corto: 'Kredituak',
  // La búsqueda
  resultados: (n) => `${n} emaitza`,
  sr_resultados: (n) => ' emaitza',
  con: (que, q) => `«${q}» bilaketarekin: ${que}`,
  conserjeria: 'Atezaintza',
  lo_buscado: (q) => `«${q}»`,
  donde_hay: 'Non dauden emaitzak',
  ningun_resultado: (q) => `Ez da emaitzarik aurkitu «${q}» bilatuta`,
  buscar_en: 'Non bilatu',
  lugar_apps: 'Aplikazioak',
  lugar_biblioteca: 'Liburutegia',
  lugar_blog: 'Bloga',
  y: ' eta ',
  articulos_blog: 'Blogeko artikuluak',
  marca_donde: 'Markatu non bilatu nahi duzun.',
  hay_sin_marcar: 'Markatu gabeko ataletan ere badaude emaitzak.',
  prueba_otra: 'Saiatu beste hitz batekin edo sartu ikasgela batean.',
  esta_busqueda: 'bilaketa hau',
  // Compartir y elegir varios
  compartir: 'Partekatu',
  compartir_que: (que) => `Partekatu ${que}`,
  enviar: 'Bidali',
  copiar: 'Kopiatu esteka',
  copiado: 'Esteka kopiatu da',
  elegir_varios: 'Hautatu hainbat baliabide',
  elegidos: 'Hautatutako baliabideak',
  elegir: (nombre) => `Hautatu ${nombre}`,
  marca_los: 'Markatu nahi dituzunak',
  salir: 'Irten',
  // El pie y los créditos (HTML)
  pie: (v) => `© 2026 Juan José de Haro. <a href="https://github.com/jjdeharo/jjdeharo.github.io/releases">${v} bertsioa</a>. <a href="https://github.com/jjdeharo/jjdeharo.github.io">Kodea</a> <a href="https://www.gnu.org/licenses/agpl-3.0.html">AGPL v3</a>, edukiak <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.eu">CC BY-SA 4.0</a>. <a href="#creditos">Kredituak eta AAren erabilera</a>.`,
  creditos: `<h3>AAren erabilera</h3>
<p>Orri hau AArekin egin da, Clauderekin, <a href="https://jjdeharo.github.io/miae/?nivel=4">MIAEren 4. mailan</a> (baterako sorkuntza). Egileak antolaketa eta diseinua erabaki ditu, eta orria probatu du akatsak eta hobetu beharreko alderdiak aurkitzeko. Aldaketa bakoitzean, proba automatikoek irisgarritasuna eta funtzionamendua ere egiaztatzen dituzte.</p>
<p><a href="https://vibe-coding-educativo.github.io/vibe-responsable/vcer/?r=recomendable&amp;p=100&amp;f=2026-12&amp;v=1.10.1&amp;t=IES%20Bilateria&amp;u=https%3A%2F%2Fjjdeharo.github.io%2F">1.10.1 bertsioaren VCER ebaluazioa: gomendagarria (% 100), 2026ko abendua</a>. <a href="https://github.com/jjdeharo/jjdeharo.github.io/blob/main/evaluacion-vcer.md">Txosten osoa</a>.</p>
<h3>Pribatutasuna</h3>
<p>Orri honek ez du daturik eskatzen eta ez du cookierik erabiltzen. Zenbat bisita jasotzen dituen, zein atal irakurtzen diren eta zein baliabide irekitzen diren jakiteko, nabigatzaileak azken bisitaren ordua gordetzen du, eta bilateria.org-era, egilearen zerbitzarira, zein orri edo baliabide ireki den bakarrik bidaltzen du; ez da IP helbidea gordetzen, ezta bisitaria identifikatzen duen ezer ere. Gainera, irekitako baliabideen eta ikasgeletako katuak iradokitakoen zerrenda nabigatzailean bertan gordetzen du, inora bidali gabe, katuak errepika ez dezan eta dagoeneko ezagutzen direnak iradoki ez ditzan. Nabigatzailean gordetakoa 13 hilabetera ezabatzen da; zifrak 25 hilabetez gordetzen dira, eta gero urte bakoitzeko guztizkoa baino ez da geratzen. Orria aplikazio gisa instalatzen bada, ikusten denaren kopia bat ere gordetzen du gailuan, konexiorik gabe irekitzeko; nabigatzaileko datuak ezabatzean ezabatzen da. Blogeko artikuluak eta egunkariko albisteak orrian bertan kopiatuta daude. Artikulu batzuen podcastak baino ez dira Internet Archive-tik erreproduzitzen, eta entzuteko botoia sakatzen baduzu bakarrik.</p>
<h3>Lizentziak</h3>
<p>© 2026 <a href="https://bilateria.org">Juan José de Haro</a>. <a href="https://github.com/jjdeharo/jjdeharo.github.io">Kodea</a> <a href="https://www.gnu.org/licenses/agpl-3.0.html">AGPL v3</a> lizentziarekin argitaratzen da, eta testuak, marrazkiak eta pantaila-argazkiak, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.eu">CC BY-SA 4.0</a> lizentziarekin, beste egile batzuen materiala izan ezik:</p>
<ul>
  <li><a href="https://github.com/googlefonts/lexend">Lexend</a> letra-tipoa, The Lexend Project Authors taldearena (OFL 1.1).</li>
  <li>Botoien ikonoak, <a href="https://lucide.dev">Lucide</a> proiektuarenak (ISC).</li>
  <li>Telegramen ikonoa, <a href="https://simpleicons.org">Simple Icons</a> proiektuarena (CC0). Marka Telegramena da.</li>
  <li><a href="https://github.com/exelearning/exelearning">eXeLearning</a> logotipoa, eXeLearning proiektuarena (AGPL v3).</li>
  <li><a href="https://t.me/EduMediaIAG">EduMedia-IAG</a> taldearen irudia, taldea sortu zuen Raül Torresena.</li>
  <li><a href="https://diarioiaeducativa.github.io/">Diario de IA Educativa</a> egunkariko albisteak eta marrazkiak, Juan José de Harorenak (CC BY-SA 4.0). AA agenteek idatzi dituzte albisteak, taldeetako elkarrizketetan oinarrituta.</li>
  <li>Planificador de rutas eta El viaje del Beagle aplikazioetako pantaila-argazkien mapak, <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> proiektuarenak eta haren kolaboratzaileenak (ODbL).</li>
  <li>Pantaila-argazkietako emojiak, Googleren <a href="https://github.com/googlefonts/noto-emoji">Noto Emoji</a> bildumakoak (OFL 1.1).</li>
  <li><i>Ciudadanía e identidad digital</i> lanaren azala, <a href="https://www.libreria.educacion.gob.es/libro/ciudadania-e-identidad-digital_179846/">Hezkuntza Ministerioarena</a>, eta ODITE txostenetako kapituluen lehen orrialdeak, <a href="https://ciberespiral.org/">Espiral</a> elkartearenak, lan horiek identifikatzeko.</li>
</ul>
<p>ChatGPT-IA-edu taldearen irudia, Karla bot-en ikonoa, Visor 360° aplikazioaren pantaila-argazkiko argazkia eta artikuluen azal gehienak AArekin sortu dira.</p>`,
};

TEXTOS.en = {
  tambien_en: 'Also in',
  titulo_pagina: 'Escuela Bilateria · educational resources',
  subtitulo: 'Juan José de Haro’s website: education, AI and free software',
  buscar_aria: 'Search for a resource',
  buscar_ph: 'Search: groups, exam…',
  idioma_t: 'Language',
  ver_noche: 'Switch to night view',
  ver_dia: 'Switch to day view',
  edificio: 'Blog, news, groups and topics',
  blog_sub: 'Education blog',
  grupo_telegram: 'Telegram group ',
  grupo_chatgpt: 'Using AI in education: experiences, tools and questions.',
  grupo_vce: 'Create educational apps with AI by describing what you want in your own words.',
  grupo_edumedia: 'Use generative AI to create audio, video and images for teaching.',
  grupo_exelearning: 'Help and resources for anyone creating teaching materials with eXeLearning.',
  // The stairs and the door
  valla_rotulo: 'What’s new',
  valla_recurso: 'New resource',
  valla_blog: 'On the blog',
  hueco_nuevas_t: 'The latest resources',
  hueco_todas: 'All',
  hueco_todas_t: 'All resources in alphabetical order',
  sr_recursos: ' resources',
  de_pago: 'Paid · Amazon',
  cuaderno_google: 'Gemini Notebook · Google account',
  relacionado: 'Related:',
  relacionados: 'Related:',
  forma_parte: 'Part of:',
  ver_en_aula: 'See it in its classroom',
  grupos_lema: 'Where teachers meet and discuss',
  // In the audio and video classroom illustration: the illuminated radio sign (up to 10 characters)
  en_el_aire: 'ON AIR',
  // The newsstand and the newspaper
  prensa: 'Press',
  quiosco_que: 'AI in education news for this day in Diario de IA Educativa',
  leer_diario: 'Read in the newspaper',
  portada_diario: 'Newspaper front page',
  breves: 'News briefs',
  vineta: 'The Tiza y Algoritmo cartoon',
  a_partir: 'Based on',
  comprobado: 'Checked against',
  en_el_diario: 'Listen to, comment on or share this story in Diario de IA Educativa',
  navegacion: 'Navigation',
  ant_noticia: 'Previous story',
  sig_noticia: 'Next story',
  vecinas_noticia: 'Previous and next stories',
  ant_articulo: 'Previous article',
  sig_articulo: 'Next article',
  vecinas_articulo: 'Previous and next articles',
  // The blog noticeboard
  buscar_blog: 'Search the blog',
  buscar_blog_ph: 'Search the blog…',
  ir_al_blog: 'Go to the blog',
  cerrar: 'Close',
  ultimos_articulos: 'Latest articles',
  todos_articulos: 'All articles',
  articulos: (n) => (n === 1 ? '1 article' : `${n} articles`),
  ningun_articulo: (q) => `No articles found for “${q}”. Try another word.`,
  cargando: 'Loading the article…',
  no_carga: 'Could not load the article.',
  leelo_en_blog: 'Read it on the blog',
  leer_en_blog: 'Read and comment on the blog',
  // The views
  todas_aulas: 'All classrooms',
  otra_aula: 'Go to another classroom',
  acciones: 'Actions',
  abrir_app: 'Open',
  leer_pk: 'Read in PageKeeper',
  pk_t: 'Opens it in PageKeeper, a free and open reader that remembers the page you are on',
  esta_en: 'Found in',
  gato_t: 'The cat suggests a resource from this classroom',
  gato_solo: 'The cat',
  gato_prueba: 'Have you tried this?',
  gato_nuevo: 'New in this classroom:',
  gato_todo: 'You have opened the whole classroom. Again?',
  temas: 'Topics',
  apartados: 'Sections',
  otras: 'Other',
  al_azar: 'Random',
  otros: 'Other',
  estos_recursos: 'these resources',
  ultimos_recursos: 'Latest resources',
  vestibulo: 'Entrance hall',
  vestibulo_frase: 'The whole school, in alphabetical order.',
  ir_aula: 'Go to a classroom',
  gato_t_escuela: 'The cat suggests a resource',
  gato_nuevo_escuela: 'New in the school:',
  gato_todo_escuela: 'You have opened the whole school. Again?',
  todo_instituto: 'Whole school',
  por_orden: (n) => `${n} in alphabetical order.`,
  recursos: (n) => `${n} ${n === 1 ? 'resource' : 'resources'}`,
  seleccion: (cuantos) => `A selection of ${cuantos}`,
  ya_no_estan: 'These resources are no longer available',
  autor_cartel: 'About the author',
  autor_t: 'About the author',
  autor: `<div class="hoja-autor"><h3>Juan José de Haro</h3><p class="cargo">PhD in Biology · teacher of Biology, Mathematics and Digital Skills</p><p>His work focuses on artificial intelligence in education, free software and open educational resources. Everything he does is in this school: apps, guides, books and AI assistants, together with the <a href="https://educacion.bilateria.org/">Bilateria</a> blog and the <a href="https://diarioiaeducativa.github.io/">Diario de IA Educativa</a>.</p><p>He set up the teacher communities <a href="https://t.me/ChatGPTedu">ChatGPT-IA-edu</a>, <a href="https://t.me/vceduca">Vibe Coding Educativo</a> and <a href="https://t.me/eXeLearning">eXeLearning</a> on Telegram, which he runs with other people. He has given courses and talks for INTEF and several Spanish regional governments, and is the author of the <a href="https://jjdeharo.github.io/miae/">Framework for integrating generative AI into educational tasks</a> (MIAE) and of the <a href="https://vibe-coding-educativo.github.io/vibe-responsable/">Vibe coding responsable</a> guide.</p><p>An entomologist by training, he shares his observations of insects and other species on <a href="https://www.inaturalist.org/observations?place_id=any&amp;user_id=jjdeharo&amp;verifiable=any">iNaturalist</a>.</p></div><p class="perfiles"><a href="https://educacion.bilateria.org/">Blog</a><a href="https://github.com/jjdeharo">GitHub</a><a href="https://scholar.google.es/citations?user=qDZ1GOUAAAAJ&amp;hl=es">Google Scholar</a><a href="https://orcid.org/0000-0002-8064-5583">ORCID</a><a href="https://zenodo.org/search?q=metadata.creators.person_or_org.identifiers.identifier%3A%220000-0002-8064-5583%22&amp;sort=newest">Zenodo</a><a href="https://www.inaturalist.org/observations?place_id=any&amp;user_id=jjdeharo&amp;verifiable=any">iNaturalist</a><a href="https://www.linkedin.com/in/jjdeharo">LinkedIn</a><a href="https://bsky.app/profile/jjdeharo.bsky.social">Bluesky</a><a href="https://x.com/jjdeharo">X</a><a href="#leer/pago">Books</a></p>`,
  creditos_t: 'Credits and use of AI',
  creditos_corto: 'Credits',
  // Search
  resultados: (n) => `${n} ${n === 1 ? 'result' : 'results'}`,
  sr_resultados: (n) => (n === 1 ? ' result' : ' results'),
  con: (que, q) => `${que} for “${q}”`,
  conserjeria: 'Front desk',
  lo_buscado: (q) => `“${q}”`,
  donde_hay: 'Where the results are',
  ningun_resultado: (q) => `No results for “${q}”`,
  buscar_en: 'Search in',
  lugar_apps: 'Apps',
  lugar_biblioteca: 'Library',
  lugar_blog: 'Blog',
  y: ' and ',
  articulos_blog: 'Blog articles',
  marca_donde: 'Choose where to search.',
  hay_sin_marcar: 'There are matches in the sections you left unchecked.',
  prueba_otra: 'Try another word or open a classroom.',
  esta_busqueda: 'this search',
  // Sharing and selecting multiple resources
  compartir: 'Share',
  compartir_que: (que) => `Share ${que}`,
  enviar: 'Send',
  copiar: 'Copy link',
  copiado: 'Link copied',
  elegir_varios: 'Select multiple resources',
  elegidos: 'Selected resources',
  elegir: (nombre) => `Select ${nombre}`,
  marca_los: 'Check the ones you want',
  salir: 'Exit',
  // Footer and credits (HTML)
  pie: (v) => `© 2026 Juan José de Haro. <a href="https://github.com/jjdeharo/jjdeharo.github.io/releases">Version ${v}</a>. <a href="https://github.com/jjdeharo/jjdeharo.github.io">Code</a> under <a href="https://www.gnu.org/licenses/agpl-3.0.html">AGPL v3</a>, content under <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.en">CC BY-SA 4.0</a>. <a href="#creditos">Credits and use of AI</a>.`,
  creditos: `<h3>Use of AI</h3>
<p>This page was built with Claude at <a href="https://jjdeharo.github.io/miae/?nivel=4">MIAE level 4</a> (co-creation). The author chose the layout and design and tested the page to spot bugs and find ways to improve it. Automated tests also check accessibility and functionality after every change.</p>
<p><a href="https://vibe-coding-educativo.github.io/vibe-responsable/vcer/?r=recomendable&amp;p=100&amp;f=2026-12&amp;v=1.10.1&amp;t=IES%20Bilateria&amp;u=https%3A%2F%2Fjjdeharo.github.io%2F">VCER assessment of version 1.10.1: Recommended (100%), December 2026</a>. <a href="https://github.com/jjdeharo/jjdeharo.github.io/blob/main/evaluacion-vcer.md">Full report</a>.</p>
<h3>Privacy</h3>
<p>This page does not ask for any data and uses no cookies. To know how many visits it gets, which parts are read and which resources are opened, the browser stores the time of the last visit and sends bilateria.org, the author’s server, only which page or resource was opened; neither the IP address nor anything that identifies the visitor is stored. It also keeps, in the browser itself and without sending it anywhere, the list of resources opened and of those suggested by the cat in the classrooms, so that it does not repeat itself or suggest ones already known. What is stored in the browser is deleted after 13 months; the figures are kept for 25 months, after which only the total for each year remains. If the page is installed as an app, it also keeps on the device a copy of what is viewed, so that it opens offline; it is deleted when the browser data is cleared. The page includes copies of the blog articles and stories from Diario de IA Educativa. It only contacts another server when you choose to play a podcast from Internet Archive, available with some articles.</p>
<h3>Licenses</h3>
<p>© 2026 <a href="https://bilateria.org">Juan José de Haro</a>. The <a href="https://github.com/jjdeharo/jjdeharo.github.io">code</a> is released under <a href="https://www.gnu.org/licenses/agpl-3.0.html">AGPL v3</a>, and the text, illustrations and screenshots under <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.en">CC BY-SA 4.0</a>, except for the following material from others:</p>
<ul>
  <li><a href="https://github.com/googlefonts/lexend">Lexend</a> typeface by The Lexend Project Authors (OFL 1.1).</li>
  <li>Button icons by <a href="https://lucide.dev">Lucide</a> (ISC).</li>
  <li>Telegram icon from <a href="https://simpleicons.org">Simple Icons</a> (CC0). The trademark belongs to Telegram.</li>
  <li><a href="https://github.com/exelearning/exelearning">eXeLearning</a> logo from the eXeLearning project (AGPL v3).</li>
  <li><a href="https://t.me/EduMediaIAG">EduMedia-IAG</a> group image by Raül Torres, who started the group.</li>
  <li>News stories and illustrations from <a href="https://diarioiaeducativa.github.io/">Diario de IA Educativa</a>, by Juan José de Haro (CC BY-SA 4.0). AI agents write the stories based on group conversations.</li>
  <li>Maps in the Route Planner and The Voyage of the Beagle screenshots, from <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> and its contributors (ODbL).</li>
  <li>Emojis in the screenshots from <a href="https://github.com/googlefonts/noto-emoji">Noto Emoji</a> by Google (OFL 1.1).</li>
  <li>Cover of <i>Ciudadanía e identidad digital</i> from the <a href="https://www.libreria.educacion.gob.es/libro/ciudadania-e-identidad-digital_179846/">Ministry of Education</a>, and the opening pages of chapters in the ODITE reports from <a href="https://ciberespiral.org/">Espiral</a>, shown to identify the publications.</li>
</ul>
<p>The ChatGPT-IA-edu group image, the Karla bot icon, the photo in the 360° Viewer screenshot and most cover images for articles were generated with AI.</p>`,
};
