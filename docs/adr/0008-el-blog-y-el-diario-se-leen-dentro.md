# 8. El blog y el Diario de IA Educativa se leen dentro, sin salir del instituto

Fecha: 2026-12-10 · Estado: aceptado

## Contexto

El tablón enseñaba los últimos artículos del blog y cada uno llevaba al blog (ADR 5). Juanjo
pidió poner también el Diario de IA Educativa del día, «bien integrado con el aspecto actual»,
y después que tanto las noticias como los artículos se pudieran leer sin salir de la página,
con acceso a todos los artículos desde el tablón y flechas para moverse.

La página no se conecta con ningún otro servidor (ADR 1).

## Decisión

- **El Diario, en un quiosco de prensa** plantado en el césped, a la derecha del instituto (en
  tableta y móvil, debajo): toldo de rayas, rótulo «Prensa» y, en el escaparate, una quiosquera
  tras el mostrador, entre estantes de revistas (como las personas de las aulas), y el periódico
  del día con el dibujo y el titular de la noticia de apertura. En la imagen para redes, el
  periódico sale sin la fecha ni el titular, para que no se quede atrasada. De noche, el escaparate se ilumina.
  Abre una ventana con forma de periódico (`#diario`): la apertura, las demás noticias en
  columnas, las breves y la viñeta de Tiza y Algoritmo. Cada titular abre su noticia entera en la
  misma ventana (`#diario/noticia`), con el enlace a la conversación del grupo de donde sale, las
  fuentes con que se comprobó y un enlace al Diario para escucharla, comentarla o compartirla.
- `herramientas/diario.mjs` copia el número más reciente de `noticias.json` del Diario, el
  cuerpo de cada noticia (de su página), sus dibujos y la viñeta de la portada, con los colores
  de su hoja de estilos (`comun.css`), en `datos/diario.json` y `recursos/diario/`. Si el número
  trae menos de tres noticias, no cambia nada.
- **El blog, en el tablón**: las hojas de los últimos artículos y, debajo, la lista de todos por
  años. Cada uno se lee entero en una hoja clavada en el corcho (`#blog/artículo`), con su fecha,
  sus categorías y etiquetas y el enlace al blog para comentar. Los
  enlaces a otros artículos del blog se quedan en el tablón. «Ir al blog», en la cabecera, lleva al
  artículo que se está leyendo y, si no hay ninguno abierto, a la portada del blog.
- **Un buscador solo para el blog**, arriba del tablón: busca como el del instituto (ADR 7), pero
  solo en los artículos, y sus resultados sustituyen a las hojas y a la lista en el mismo tablón.
  Lo escrito se queda mientras el tablón está abierto, para volver a los resultados después de leer
  uno; las flechas de un artículo abierto desde ellos siguen su orden. Las categorías y etiquetas
  de un artículo buscan también en el blog, sin cerrar el tablón.
  En móvil, el rótulo y «Ir al blog» comparten la primera fila, y el buscador y el cierre, la
  segunda. La cabecera tiene dos filas definidas para que el cierre no ocupe una tercera al
  estrecharse la pantalla y quede más sitio para los artículos.
- `herramientas/blog.mjs` guarda el texto de cada artículo en `recursos/blog/articulos/`, y la
  página lo pide al abrirlo (de su mismo sitio), para no cargar 2,6 MB de texto en cada visita.
  Las imágenes se reducen a 1000 px de ancho y se pasan a WebP con `sharp` (unas 480, 17 MB);
  las fórmulas de LaTeX se pintan en SVG con `mathjax-full`, como las pinta MathJax en el blog.
  Los vídeos de YouTube pasan a ser un enlace con su portada, y los marcos, un enlace que los
  abre en otra pestaña. Las entradas sin texto propio, como la lista de la portada del blog, no
  salen.
- `herramientas/limpiar.mjs`, común a los dos, deja del HTML solo lo que se lee (párrafos,
  títulos, listas, citas, tablas, código, imágenes y fórmulas) y quita botones, scripts, iconos y
  botones de compartir.
- **Los fondos de color del blog se conservan, con los colores de la escuela** (desde el 20-12-2026). Al
  limpiar se perdían, y el aviso de que un artículo ya no sirve parecía un párrafo más. `fondo()`, en
  `limpiar.mjs`, los reduce a tres clases según su tono: rosa (avisos), amarillo (sustituciones y
  aclaraciones) y gris (prompts y órdenes para copiar, y cualquier otro color). Se miran el color escrito en
  el bloque y las clases de WordPress; el blanco no cuenta. Al inventariar los 129 artículos había 5 bloques
  rosas, 22 amarillos, de más de diez tonos, y 91 grises. No se copia el color original porque los
  claros del blog deslumbran en el tema oscuro. Los bloques de código siguen con su fondo
  oscuro. Solo se aplica al blog, no al Diario, y un aviso nuevo no pide hacer nada en la escuela.
- **Para moverse**: al leer, una barra fija arriba con la vuelta a la lista o la portada, el botón de compartir (ADR 4) y las
  flechas a la noticia o el artículo anterior y siguiente, que también van con las flechas del
  teclado; al final, los dos con su título. Cada paso queda en el historial, así que el botón de
  volver atrás del navegador o del móvil deshace el último; cerrar la ventana vuelve a donde se
  estaba antes de abrirla.
- La tarea de `actualizar.yml` copia el Diario cada vez que se ejecuta, y añade una ejecución a
  las 6:23 (UTC), poco después de que salga el número. Se publica aunque falle un detalle de aspecto (ADR 27).

## Alternativas

- **Pedir las noticias y los artículos a sus servidores al abrirlos**: siempre al día, pero cada
  lectura conectaría con otro servidor, y las imágenes del blog dependerían de que esté en marcha.
- **Cargar las imágenes del blog desde el blog**: ahorraría los 17 MB del repositorio, por la misma
  razón no.
- **Meter todo el texto del blog en la página**: no haría falta pedirlo al abrir un artículo, pero
  la página pasaría de 0,5 a más de 3 MB.

## Consecuencias

- Lo único que se pide fuera es el audio de los pódcast de algunos artículos (en Internet
  Archive), y solo si se pulsa para escucharlo. Lo dicen los créditos.
- El repositorio crece con cada artículo nuevo, por sus imágenes; la tarea solo reduce las nuevas
  (`datos/blog-imagenes.json` guarda las hechas).
- Si el Diario cambia el marcado de sus páginas (`div.cuerpo`, `p.breve-texto`,
  `section.vineta`), `diario.mjs` falla o deja la noticia con enlace al Diario, y la tarea sigue
  con el número que había.
- Se valida con `npm run comprobar`, que abre un artículo y una noticia, pasa al siguiente con la
  flecha, vuelve a la lista y cierra, y revisa la accesibilidad de cada vista.
