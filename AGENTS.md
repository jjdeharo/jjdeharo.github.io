# Índice de aplicaciones: instrucciones para agentes

Lee el [README](README.md): dice de dónde salen las aplicaciones y qué archivo se
edita para cada cosa. `CLAUDE.md` y `GEMINI.md` son enlaces a este archivo.

- `index.html`, `datos/vce.json`, `datos/descubiertas.json`, `datos/sin-captura.json`,
  `datos/articulos.json`, `datos/blog.json`, `datos/blog-imagenes.json`, `datos/diario.json`,
  `recursos/blog/` y `recursos/diario/` se generan: no se editan. Antes de subir algo, `git pull`, porque la tarea automática
  también publica.
- Entran todos los programas de Juanjo, educativos o no. Solo quedan fuera los
  privados, los ajenos, las pruebas, las versiones antiguas de otro que ya está y los que
  Juanjo ha dado por finalizados.
- Los textos (guías, libros, apuntes) van en la Biblioteca, el tema `leer`, si siguen al
  día (ADR 6). Los artículos del blog no: están en el tablón y el buscador. Los libros de
  Amazon van en su apartado, `leer:pago`, con `"pago": true`; al sacar una edición nueva,
  se cambia la ficha por la nueva. Su imagen se hace con `node herramientas/cubiertas.mjs ID`.
- Los asistentes de IA son cuadernos públicos de Gemini Notebook y van en su aula, `asistentes`, con
  `"cuaderno": true` y sin fecha de alta. Su imagen se hace con `node herramientas/retratos.mjs ID`, después de
  añadir allí su icono y sus rasgos. Los cuadernos de conversaciones de los grupos de Telegram no entran (ADR 10).
- Cada recurso lleva su `tipo` en el catálogo, que decide en qué objeto se enseña (ADR 20, con la tabla): `app` si se usa,
  `web` si se lee o se consulta, `recopilacion` si reúne muchas cosas entre las que se busca, `libro`, `apuntes`, `documento`, `prensa`, `programa`, `bot` o `asistente`. Unos apuntes o un
  bot nuevos necesitan su dibujo en `dibujos/objetos.mjs`, y el bot, su icono en `recursos/bots/`. `construir.mjs` avisa de lo que falta.
- Un documento con un PDF o EPUB libre lleva `archivo` en el catálogo, la dirección o una por idioma, y su ficha ofrece
  leerlo en PageKeeper (ADR 19, con las condiciones). Al sacar una versión nueva del documento (el MIAE lleva el número en
  el nombre del archivo; en Zenodo cambia el del registro), se cambia también ahí. `construir.mjs` avisa si uno ya no está.
- El lector (`recursos/lector/`) es una copia del proyecto `lector-documentos` y aquí no se toca (ADR 33): se cambia allí y se trae con su
  `herramientas/actualizar.mjs`. Lo de la escuela (colores, buscador, lo que se recuerda) está en `web.js` y en las variables `--lector-*` de `estilos.css`.
- Un documento en PDF y en EPUB lleva `formatos: { pdf, epub }` en vez de `archivo`, y es una sola ficha, con un «Leer» y un «Leer en PageKeeper» que ofrecen los dos (ADR 34).
- Si un artículo del blog presenta el recurso, su slug va en `articulo`, y la ficha lo enlaza en el tablón de la escuela. Si el artículo aún no está en `datos/articulos.json`, `construir.mjs` avisa: `node herramientas/blog.mjs`.
- Un EPUB se lee también en él: `archivo` y `cita` en el catálogo (`doi` y `licencia`, si los tiene) y `node herramientas/documentos.mjs ID`. Su servidor tiene que dejar leerlo desde otra web (CORS).
- Un PDF se lee además en el lector de la escuela (ADR 32). Para añadir uno: el archivo, en `recursos/documentos/`; en el catálogo, `archivo`, `doi`,
  `licencia` y `cita` (APA, con los títulos entre `*` y sin el DOI); después, `node herramientas/documentos.mjs ID` y `construir.mjs`. Si el PDF no trae
  marcadores, su índice se escribe en `datos/indices.json`. Al cambiar un PDF (también el del MIAE o el de «Vibe coding responsable», en sus proyectos), se repite.
- Los capítulos de ODITE llevan en `url` y en `archivo` su copia de `recursos/documentos/`, no Zenodo, que obliga a descargar el PDF (ADR 19).
- Si una colección reúne aplicaciones independientes (Conexión en Directo), cada una
  tiene su ficha, además de la de la colección.
- `relacionados` solo une recursos relacionados directamente: uno hecho a partir del otro, otra versión de la misma
  herramienta o una guía y sus ejemplos. Compartir tema o plataforma no basta, porque eso ya lo dicen el aula y el
  apartado; tampoco se enlaza lo que ya no está activo (ADR 11).
- Un aula, un apartado o un artículo se comparten con su página propia (`aula/ID/`, `blog/SLUG/`), que hace
  `construir.mjs` y no se edita (ADR 21). Si cambia el dibujo o el nombre de un aula, o hay una nueva, se rehacen sus imágenes
  para redes, una por idioma, con `node herramientas/imagen-aulas.mjs ID`; `construir.mjs` avisa si falta alguna.
- Las direcciones de las aulas para los buscadores (`es/`, `ca/`, `gl/`, `eu/`, `en/`) abren la escuela en esa aula. Esas páginas, `sitemap.xml` y `robots.txt` los hace
  `herramientas/paginas.mjs` desde `construir.mjs` y no se editan (ADR 26).
  En `web.js`, lo que se ve se lee con `HASH()` y se cambia con `irA()`, nunca con `location.hash`, que en `/es/mates/` está vacío. Los enlaces de dentro siguen siendo `#mates`. Los enlaces de los créditos llevan a la de «Organizar y evaluar».
  `google0f64171555c8a8ac.html` es la verificación de Google Search Console: si se borra, se pierde el acceso a sus datos.
- Los `id` de `datos/catalogo.json` y de los apartados no se cambian: están en los
  enlaces que la gente comparte (ADR 4).
- Al crear, mudar o retirar una aplicación, se pone al día su entrada en
  `datos/catalogo.json` en el mismo trabajo: nombre corto, una frase que diga qué
  hace (sin tono publicitario) y sus temas. Si su imagen ha cambiado, `node herramientas/capturar.mjs ID`.
- Una que no deba salir: el tema (*topic*) `fuera-del-indice` en su repositorio, y se quita su línea de
  `datos/catalogo.json` y de `datos/idiomas/*.json`; `descubrir.mjs` la saca también de `datos/descubiertas.json`. Si llega
  de Vibe Coding Educativo, su entrada de `datos/catalogo.json` se queda con `"fuera": true`:
  si se borra, vuelve a entrar sola. Así está el boletín de EduMedia-IAG, que no es suyo.
- Un tema con unas 15 aplicaciones o más se parte en apartados; las que no tienen
  apartado salen en «Otras».
- El repositorio es público: nada personal.
- Escuela Bilateria (hasta la 1.28.0, IES Bilateria; ADR 16) es la página principal de Juanjo, con todo lo que hace.
  El nombre no se traduce. Su subtítulo es «La web de Juan José de Haro: educación, IA y software libre», y en el
  móvil y la tableta no sale (decidido el 17-12-2026 y el 25-12-2026); la misma frase abre la descripción de la página y la tarjeta para redes.
  El nombre del autor, en el pie, lleva a «Sobre el autor» (`#autor`), con su presentación y sus perfiles, sin correo. La descripción sigue con
  «N recursos libres», sin volver a «aplicaciones y recursos gratuitos». La puerta «Todo» lleva el total que se ve,
  con los libros de pago incluidos (ADR 6). El título dice «recursos educativos».
- La página está en cinco idiomas (ADR 9). Al añadir o cambiar una aplicación del catálogo, su
  frase va también en `datos/idiomas/ca.json`, `gl.json`, `eu.json` y `en.json` (los nombres no
  se traducen); un tema nuevo o un apartado, igual. Un texto nuevo de la interfaz lleva su clave en
  los cinco idiomas de `recursos/textos.js` (`data-k`, `data-kh` o `data-ka` si está en el HTML).
  `construir.mjs` avisa de lo que falta por traducir.
- Un `font-size` nuevo en `rem` va multiplicado por `var(--tam)`, o por `var(--tam-t)` si es de 1,4 rem o más, para que crezca con el botón de
  accesibilidad (ADR 35). `--letra` es otra cosa, el color del texto de cada aula. Para saber si hay que estarse quieto, en `web.js` se mira `CALMA.matches`,
  no `matchMedia`. Una animación nueva la para sola la regla de `[data-calma]`.
- El contador de visitas (ADR 13) cuenta en la plantilla y en `web.js`; su servidor, `ionos/estadisticas/`, se copia a
  mano a `app/ies-bilateria/` del hosting de IONOS (`ssh ionos-webspace`), sin tocar el `config.php` de allí, que tiene
  la contraseña. Panel: https://bilateria.org/app/ies-bilateria/. Si cambia lo que se cuenta, se cambia también el
  párrafo de privacidad de los créditos, en los cinco idiomas.
- El buzón (ADR 25) le pasa a Juanjo por Telegram lo que se escribe en él. Su servidor, `ionos/buzon/`, se copia a mano a
  `app/ies-bilateria/buzon/` del mismo hosting, sin tocar el `config.php` de allí, que tiene la clave del bot. `contar.php` lo usa
  para entregar lo pendiente. Si cambia lo que se pide o se guarda, se cambia el párrafo de privacidad, en los cinco idiomas.
- Los resultados del buscador salen en la conserjería (`dibujos/conserjeria.mjs`, ADR 23), que no está en la fachada ni es un aula. Mientras se
  escribe, `verBusqueda` solo cambia lo que cambia; la sala no se rehace.
- «Todo» (`#todas`) es el vestíbulo (`dibujos/vestibulo.mjs`, ADR 24). Los grupos de letras se calculan solos: no hay que tocarlos al añadir recursos. El gato, Schrödinger, vive allí en una caja (`dibujos/caja.mjs`, ADR 28); su broma no se explica en ningún texto de la página.
- Las personas de la portada van todas a la misma escala, la de las aulas (`--an` / 400). Un dibujo nuevo con personas fuera de un aula toma su altura de `--an`, como `.quiosquero`, y no del ancho de su caja.
- Los dibujos van dentro de la página: las clases de sus piezas no pueden llamarse como las de la página (`.cabeza` es la barra fija de las aulas); llevan el nombre del dibujo delante (`dormido-cabeza`).
- A cada recurso nuevo se le ponen en `buscar` (`datos/catalogo.json`) las palabras con que lo pediría un docente que no conoce su nombre («pasar lista», «hacer grupos»). Los sinónimos y las palabras de relleno están en `recursos/busqueda.js`; tras tocarlos, `node herramientas/busquedas.mjs --todo` (ADR 30).
- El salón de actos (`#salon`, ADR 37) enseña los vídeos de `videos-ciencia`. Al publicar uno en YouTube: `node herramientas/videos.mjs ID`, su ficha en `datos/catalogo.json`
  (`"tipo": "video"`, sin `url`, y su tema: `"temas": ["salon:genetica"]`) y su frase en los cuatro idiomas. Los temas son los apartados de `salon` en `datos/temas.json`; el que no tiene
  vídeos no sale. Los reproduce YouTube, y no se le pide nada hasta que se elige uno. Los que se están haciendo van en `datos/proximos.json` y salen en «Próximamente», sin enlace;
  al dar de alta su ficha con el mismo ID dejan de salir ahí, y se quita su línea.
  Los temas son los bloques del libro de Biología, y los vídeos van en su orden (`../llibre-pau-biologia/docs/index.md`), nunca por fecha: cada vídeo lleva su `"lugar": 1, 2, 3…` dentro del tema, y al meter uno en medio se renumeran los siguientes.
- Cómo se hacen los vídeos (`videos/`) y la página de cada uno, con sus modelos y sus fuentes (`videos/ID/`), están en los cinco idiomas (ADR 39). Al publicar un vídeo:
  `node herramientas/citas.mjs ID` (los artículos) y, en `datos/fuentes.json`, `trabajo`, `detalles`, `secciones` y, en cada artículo, `leido` (`texto`, `resumen` o `referencia`): solo lo que
  conste que se consultó. `detalles` no cuenta los errores que se corrigieron antes de publicar (Juanjo, 26-12-2026: «no interesan demasiado»); sí un fallo que siga en el vídeo publicado. Las direcciones no se cambian: están en YouTube y en los créditos. El reparto de modelos del proceso, en `herramientas/videos-paginas.mjs`, se pone al día si cambia.
- Toda página nueva de la escuela lleva su cabecera, su selector de idioma y su pie; no se le inventa otra. Las de los vídeos la sacan de `plantilla.html` (ADR 39).
- En pantallas anchas la portada no tiene barra arriba (ADR 38): el título va a la izquierda de la escuela y el buscador y los botones, a la derecha, y todo cabe en la
  pantalla, con el salón. Lo que se añada a la cabecera tiene que caber en `--izq` o `--der`; dentro de las aulas la barra sigue.
- Las fiestas (ADR 36): nieve el 24 y el 25 de diciembre y fuegos artificiales en Fin de Año, en `recursos/fiestas.js`. Las fechas están al principio de
  `web.js`. Para verlas otro día, `?fiesta=nieve` o `?fiesta=ano`. Si se añade a la portada algo en lo que se posaría la nieve, va en `colocar()`.
- La escuela se instala como aplicación (ADR 22). El ámbito, en `manifest.webmanifest` y al registrar `sw.js`, es `/index.html`, nunca `/`:
  con `/` abarcaría todas las webs de `jjdeharo.github.io`.
- La valla (ADR 14) muestra los avisos de Juanjo de `datos/valla.json` alternados con las novedades, de modo que sus avisos ocupan la mitad del tiempo; sin avisos vigentes, solo las novedades. Cuando
  pida poner algo en la valla, se añade allí: `{"texto": {"es": "…", "ca": "…", "gl": "…", "eu": "…", "en": "…"}, "url": "…",
  "hasta": "AAAA-MM-DD"}`, con las traducciones hechas por el agente, un enlace (una vista de la página, `#mates`, o una
  dirección de fuera) y, si no dice fecha, una semana desde el día en que lo pide. Caduca solo: no hay que volver a publicar.
  Los caducados se quitan del archivo la próxima vez que se toque. Texto corto: caben unas cuatro líneas.
- Arriba, la valla anuncia los libros propios (ADR 40): cuáles, en `ANUNCIADOS` de `construir.mjs`, y qué idioma ve cada uno, al final de `estilos.css`.
  Su reseña está en `datos/resenas.json`, en los cinco idiomas, y sus precios, en `precios` del catálogo: los de Amazon.es con IVA, que es lo que se paga
  (KDP los enseña sin IVA: 24,04 € son 25 € en papel; el del Kindle ya lo lleva). **Si cambia un precio en KDP, se cambia aquí el mismo día.**
- El hormiguero abre la ficha de su hormiga (ADR 41): el texto y las fuentes, en `hormiga` de `recursos/textos.js`; las fotos, en `recursos/hormiguero/`. El ciprés y el pino, igual (ADR 42): `cipres` y `pino`, y las fotos, en `recursos/arboles/`.
- El animal de cada aula (ADR 43): el dibujo y su caja, en `dibujos/seres.mjs`; los datos, las fotos y las fuentes, en `datos/seres/seres.json`; el nombre y los textos, en `datos/seres/LL.json` (los cinco idiomas), y las fotos, en `recursos/seres/ID-1.webp` e `ID-2.webp` (800 × 600, o 640 × 794 con `alta`).
  `construir.mjs` hace `recursos/seres/LL.json`, que no se edita. Un aula nueva lleva el suyo. El sitio se elige mirando el móvil: que no lo tapen la placa ni el bocadillo del gato. Al cambiar un dibujo, `imagen-aulas.mjs`.
  No está siempre: se sortea al entrar en el aula (`PROBABILIDAD_SER`, en `web.js`), y en la fachada no se ve.
  Cada uno se mueve a su manera, con pausas: sus piezas llevan una clase `ser-…` en `seres.mjs` y su movimiento está en `estilos.css`.
  Otro ser vivo con ficha en la fachada: su `<dialog class="ser-vivo">` en la plantilla, su botón y su línea en `ventanas`, `abrirVentana` y `VISTAS` de `web.js`.
- La tarea diaria publica el Diario y el blog si la página funciona (`funciona.mjs`) y avisa a Juanjo por Telegram de lo que falle después
  (ADR 27). Si cambia algo de lo que mira `funciona.mjs` (el quiosco, el tablón, las aulas, el buscador), se pone al día, o el número no saldrá;
  `npm run comprobar` la pasa también.
- Antes de dar un cambio por terminado, `npm run comprobar` (unos 12 minutos). Un cambio que es solo texto (una frase, una
  traducción) no lo necesita: basta con que `construir.mjs` acabe sin avisos.
  Una ficha nueva del catálogo, tampoco: `construir.mjs` sin avisos, `node herramientas/funciona.mjs` (unos segundos) y mirar la ficha en su aula.
  Si hace falta la batería entera, se reparte en procesos a la vez con `ANCHO`, `NAVEGADORES` y `TEMA` (explicado en `comprobar.mjs`): unos 5 minutos.
- Un formulario o una ventana en la que se escribe se prueba en el móvil con el teclado en pantalla abierto: la página se
  tiene que poder desplazar. La 1.47.0 se retiró el mismo día por esto, aunque se había probado en tamaño de móvil.
- Si se trabaja en una copia de la carpeta, los cambios no se devuelven copiando los archivos encima: otra sesión puede haber publicado desde esta misma carpeta, y `git fetch` no lo avisa. Se mira que `HEAD` sea el de cuando se hizo la copia y, si no, se juntan con `git merge-file` (el 20-12-2026 se deshizo así un cambio ajeno).
