# 19. La ficha se amplía y cada vista tiene su botón «Acciones»

Fecha: 2026-12-18 · Estado: aceptado

> Qué dirección se comparte desde la ficha, qué pasa al cerrarla y el énfasis al llegar por un enlace: hoy, como dice el ADR 34.

## Contexto

Cada ficha llevaba su botón de compartir en la esquina de la imagen: más de doscientos iconos iguales que ensuciaban
la rejilla. Juanjo pidió quitarlos, reunir lo que se puede hacer en cada sitio de la escuela (menos la portada) en un
menú, y ampliar la ficha.

## Decisión

- **La ficha ampliada.** Al pulsar una ficha, en cualquier sitio, se abre una ventana con la imagen grande, en su
  objeto (ADR 20), el nombre, de qué trata, sus distintivos (de pago, cuaderno de Gemini), los relacionados, todas
  las aulas donde está y dos botones: «Abrir», que abre la aplicación, y «Compartir», con el menú de siempre (enviar,
  copiar y elegir varias). Se cierra con la X, con Escape, pulsando fuera o al seguir un enlace de dentro (un
  relacionado, un aula). Vale para todas las fichas, también las portadas de libros y los retratos de los asistentes,
  para que todas funcionen igual.
- **Llegar a una ficha por su dirección la abre ampliada** (`#tema/apartado/id`, o `#tema/id`): un enlace compartido,
  la sugerencia del gato o un relacionado de dentro de la ficha. Debajo queda el aula, a la altura de la ficha, y al
  cerrarla la dirección pasa a ser la del aula (o del apartado), para que al recargar no se vuelva a abrir. Sustituye al
  latido con el que se señalaba la ficha (ADR 12). Las etiquetas de aula («También en», «Está en») llevan a la ficha en
  esa aula sin ampliarla. Dentro de la misma aula, ir a un apartado o a una ficha ya no vuelve a pintar el aula: solo
  se va allí (antes, el gato volvía a entrar).
- Esas etiquetas, pulsadas en la ficha ampliada, la cierran (18-12-2026, pedido por Juanjo). Antes se quedaba abierta: se
  cerraba al cambiar de recurso, y ellas llevan al mismo recurso en otra aula.
- Los documentos que PageKeeper puede abrir llevan, entre «Abrir» y «Compartir», «Leer en PageKeeper» (18-12-2026, pedido
  por Juanjo). Son los que tienen `archivo` en el catálogo: la dirección de un PDF o EPUB, o una por idioma. PageKeeper
  descarga el archivo desde el navegador, así que el servidor tiene que permitirlo (`Access-Control-Allow-Origin`): lo
  hacen GitHub Pages y Zenodo, en Zenodo solo con la dirección de su API (`/api/records/N/files/X.pdf/content`, que
  PageKeeper admite desde la 1.8.3), y la carpeta `libros/` de bilateria.org, con su `.htaccess`. No lo llevan los libros
  de pago, los que son una página web ni «Ciudadanía e identidad digital», que está en la librería del ministerio.
- Los documentos en PDF se leen en el lector de la escuela, que en su ficha ocupa el sitio de «Abrir» (20-12-2026, [ADR 32](0032-los-documentos-se-leen-en-la-escuela.md)).
- Los capítulos de Juanjo en las publicaciones de ODITE se abren directamente en su PDF (20-12-2026, pedido por Juanjo), en el idioma
  de la página si lo hay. Son copias en `recursos/documentos/`, porque Zenodo no deja ver el PDF en el navegador: lo descarga
  (`Content-Disposition: attachment`). El registro de Zenodo, con su DOI, sigue siendo el de referencia para citarlos.
- Los capítulos de 2025 y 2026 no tienen edición catalana: la página catalana de los informes (https://ciberespiral.org/informes-cat/) los da en castellano. No se traducen por cuenta propia (20-12-2026, decidido por Juanjo). Si ODITE publica la edición catalana, se añade.
- La aplicación se abre desde «Abrir», en la ficha ampliada, o directamente desde la ficha con Ctrl, Mayúsculas o la
  rueda del ratón (en otra pestaña), como cualquier enlace. Mientras se eligen varias, pulsar la ficha la marca.
- Primero solo la imagen ampliaba la ficha, con una lupa que salía al pasar el ratón (y siempre en las pantallas
  táctiles), y el resto de la ficha abría la aplicación. Juanjo prefirió quitar la lupa y que toda la ficha la ampliara,
  como en la Biblioteca, donde toda la ficha es un solo enlace: así una ficha hace una sola cosa, se pulse donde se pulse.
- **El botón «Acciones»** ocupa el sitio del antiguo «Compartir», junto al título de cada vista: en el aula (en la barra
  fija), en las listas, en el buscador, en «Sobre el autor» y en los créditos. Abre el mismo menú emergente, con lo que
  se puede hacer allí en grupos separados por una raya: en el aula, compartirla, elegir varios recursos e ir a otra aula
  (baja al plano); en las listas y el buscador, compartirlos y elegir varios; en «Sobre el autor» y los créditos,
  compartir la página. Los apartados conservan su botón de compartir, pequeño, junto a su nombre.
- Las tarjetas de los artículos del blog (en el buscador y en «Lo último») tampoco llevan botón: el artículo se
  comparte al leerlo. Dentro del tablón, en la portada, se quedan como estaban.
- **En el móvil, los botones de la ficha están siempre a la vista** (26-12-2026, aprobado por Juanjo): fijos abajo, el principal a lo
  ancho y los demás en una fila de iconos con su rótulo. En una pantalla de 317 × 566 px no se veían enteros en ninguna de las
  206 fichas medidas. La imagen se alinea con el texto y no llega a la X, así que ya no lleva un hueco encima; con el móvil
  apaisado, es más pequeña. En pantallas mayores, la ficha sigue igual.

## Alternativas descartadas

- **Un menú con el botón derecho o al mantener pulsado**, como pidió Juanjo al principio: sustituiría el del navegador
  («Abrir en otra pestaña», «Copiar enlace»), que se usa con las fichas, y nadie sabría que existe. Un botón visible,
  siempre en el mismo sitio, se descubre solo.
- **Compartir cada ficha solo desde «Acciones»** (elegir la ficha y compartirla): tres o cuatro toques en vez de dos.
- **Ampliar la imagen al pasar el ratón**: no sirve en el móvil y, al recorrer la rejilla, irían saltando
  ampliaciones que taparían las fichas de al lado.

## Evidencia

`npm run comprobar` mira que ninguna ficha ni tarjeta lleve botón de compartir, que al pulsar una ficha se abra la ficha ampliada, que su «Abrir» lleve a la aplicación, que su «Compartir» copie la dirección
de la aplicación que se cierre con Escape, que un enlace a una ficha y la sugerencia del gato la abran ampliada y que al cerrarla quede
la dirección del aula, y que una etiqueta lleve a la ficha sin ampliarla; y elige varias desde «Acciones». A mano, con Playwright: Chrome a 1366 px,
Firefox de noche y Safari en un móvil de 390 px.
`npm run comprobar` mira también, a 390 px, que los botones se vean al abrir la ficha y no tapen de qué trata.
