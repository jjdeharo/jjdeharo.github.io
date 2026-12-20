# 21. Las aulas y los artículos se comparten con una página propia, que lleva su imagen

Fecha: 2026-12-18 · Estado: aceptado

## Contexto

Lo que se comparte va en la dirección, detrás de `#` (ADR 4). Esa parte no llega al servidor, y las redes y los chats
(Telegram, WhatsApp, X, LinkedIn, Bluesky, Facebook) no ejecutan el programa de la página: leen las etiquetas de la
cabecera de `index.html`. Por eso, un aula o un artículo compartidos salían todos con la misma tarjeta, la general de la
escuela. Juanjo pidió una imagen distinta para cada aula, la sala tal como se ve en la portada, con el nombre de la web.

## Decisión

- Cada aula tiene una página pequeña, `aula/ID/`, y cada artículo del blog, `blog/SLUG/`. Llevan su título, su
  descripción y su imagen en las etiquetas para redes (`og:` y `twitter:`), y a quien las abre lo pasan enseguida a su
  sitio en la escuela (`/#ID`, `/#blog/SLUG`), con el idioma (`?lang=`) y el apartado (`aula/ID/#apartado` lleva a
  `/#ID/apartado`) si los traen. La redirección la hace el programa y no una etiqueta `refresh` de la cabecera, porque algunas
  redes siguen esa etiqueta y leerían la tarjeta general.
- Las hace `construir.mjs` cada vez que monta la página, así que un artículo nuevo tiene la suya sin hacer nada; las que ya
  no corresponden a un aula o a un artículo se borran. Llevan `noindex`, para que los buscadores no las tomen por páginas: las suyas son otras (ADR 26).
- El botón de compartir de un aula, de un apartado y de un artículo copia esa dirección. Si la escuela está en otro idioma, el de
  un aula o un apartado copia la suya en él (`/ca/mates/`, `/ca/mates/#funciones`; 1.53.0): la tarjeta sale en ese idioma, y
  quien la abre ve la escuela en él. Lo demás (una ficha, varias
  elegidas, una búsqueda, una noticia del Diario) se comparte como antes.
- La imagen de un aula es `recursos/aulas/ID.jpg` (1200 × 630): su dibujo de la portada, entero y enmarcado, y una franja
  con el nombre del aula y «Escuela Bilateria», sin el número de recursos, que cambia. La hace
  `herramientas/imagen-aulas.mjs`, que se vuelve a ejecutar cuando cambia el dibujo o el nombre de un aula; `construir.mjs`
  avisa si falta la de alguna, que mientras tanto sale con la imagen general.
- Las direcciones de cada aula en su idioma (`/ca/mates/`, ADR 26) llevan la imagen con el nombre en ese idioma: `ID-ca.jpg`,
  `ID-gl.jpg`, `ID-eu.jpg` e `ID-en.jpg`, con el mismo dibujo (1.52.0). La de castellano conserva su nombre, `ID.jpg`, porque ya
  está compartida.
- La imagen de un artículo es su portada en el blog, en su tamaño original o en el de 1024 px si pasa de 2000; la apunta
  `blog.mjs` en `datos/blog.json` (`redes`). No se copia aquí: la piden las redes al preparar la tarjeta, no quien visita la
  página. Un artículo sin portada sale con la imagen general.

## Alternativas descartadas

- **Una captura del aula por dentro**: fue la primera propuesta. Juanjo prefirió la sala de la portada, que es la que se
  reconoce. Además, recortar el dibujo a lo ancho cortaba la pizarra y el techo, y por eso va entero.
- **Páginas también para cada ficha**: al compartir una ficha se da la dirección del propio recurso (ADR 4), que ya trae su
  propia tarjeta. Serían unas 200 páginas que no cambiarían nada.
- **Cambiar `#` por direcciones de verdad en toda la página**: GitHub Pages no sirve la misma página en todas las rutas, y
  habría que rehacer la navegación.
- **Las páginas `aula/ID/` en otros idiomas**: multiplicaría las páginas por cinco. Ya existen las
  direcciones de cada aula en su idioma (ADR 26), que son las que se comparten entonces. Desde el castellano se comparte `aula/ID/`,
  sin idioma: la tarjeta va en castellano, y quien la abre ve la página en el suyo.

## Consecuencias

- Las tarjetas de un aula o de un artículo enseñan lo que se comparte. Las direcciones antiguas (`/#mates`) siguen
  funcionando, con la tarjeta general.
- Se añaden 70 imágenes, 14 por idioma (unos 4 MB en total; solo las piden las redes, no quien visita la página), y unas 140 páginas de 1 KB, que se rehacen solas.
- Un aula nueva o con otro nombre necesita sus imágenes (`node herramientas/imagen-aulas.mjs ID` hace las cinco).

## Evidencia

- Las redes leen las etiquetas Open Graph del HTML que sirve el servidor, sin ejecutar JavaScript, y el fragmento (`#…`) no
  forma parte de la petición HTTP (RFC 3986, apartado 3.5).
- Los nombres `aula` y `blog` no coinciden con ningún repositorio de la cuenta, que GitHub Pages serviría en la misma ruta
  (comprobado con `gh repo list` el 18-12-2026).

## Riesgos y limitaciones

- Las redes guardan la tarjeta de una dirección durante un tiempo: una imagen cambiada puede tardar en verse en los enlaces
  que ya se compartieron.
- Hipótesis pendiente de validar en cada red: que ninguna ejecute el programa de redirección antes de leer la tarjeta.

## Validación

`comprobar.mjs` comprueba que el aula y el artículo se comparten con su página, que hay una página con imagen para cada
aula y una para el último artículo, y que `aula/mates/`, `aula/mates/?lang=ca#funciones` y `blog/SLUG/` llevan a su sitio.
