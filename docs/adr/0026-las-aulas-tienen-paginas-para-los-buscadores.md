# 26. Cada aula tiene su dirección para los buscadores, en cinco idiomas, y abre la escuela

Fecha: 2026-12-19, cambiado el 2026-12-20 · Estado: aceptado

## Contexto

Juanjo preguntó si la escuela estaba preparada para que la indexaran Google y otros buscadores. Solo lo estaba la portada:
lo que va detrás de `#` no cuenta como otra página, las de compartir (ADR 21) llevan `noindex`, no había mapa del sitio y
los otros cuatro idiomas (ADR 9) no se anunciaban. Además, la portada elige el idioma del navegador, y el robot de Google
suele pedir las páginas en inglés. Juanjo pidió las páginas en los cinco idiomas: 14 aulas, 70 páginas.

Al principio (1.48.0), esas páginas eran una lista sencilla con un botón para entrar en la escuela. Juanjo vio el problema: los
buscadores llevarían a una versión simplificada de la web. «Lo que se indexa es lo que se tiene que ver» (20-12-2026).

## Decisión

- **Una dirección por aula e idioma**, `LL/ID/` (`es/mates/`, `ca/mates/`…), que **abre la escuela en esa aula**, igual que
  `#mates`. Un guion de la cabecera trae `index.html` y pone sus piezas en lugar de las de la página, con el título, la descripción, la
  dirección oficial y los idiomas de esta, y con `<base href="/?lang=LL">`, para que todo lo demás se busque desde la portada.
- **Cada aula tiene una sola dirección** (1.51.0): también al entrar en ella desde la escuela, la barra dice `/es/mates/`, y
  `/es/mates/#funciones` en un apartado. Los enlaces de antes (`/#mates`) pasan solos a la nueva. Lo demás (la fachada, la búsqueda, el
  blog, el buzón) sigue en la portada, con `#`. Se cambia sin recargar, y atrás y adelante funcionan.
- **Por dentro, todo se nombra como antes, con `#`.** En `web.js`, `HASH()` dice qué se ve, `DIR()` da la dirección de una vista e
  `irA()` lleva a ella. Los enlaces siguen siendo `#mates`. La aplicación instalada no cambia, porque no puede salir de `/index.html` (ADR 22).
- **La página lleva además la lista de sus recursos en el HTML**, para los buscadores que no ejecutan el programa y por si la
  escuela no llega. Mientras se carga solo se ve el cielo. A los 3 segundos se enseña la lista, y si ya se ha empezado a usar, se queda.
- **Las fichas de las otras aulas y las noticias del Diario**, que están en la portada sin verse, se apartan en estas páginas
  hasta que alguien las usa: son casi todo el texto, y con ellas las 70 se parecerían tanto que un buscador podría tomarlas por copias.
- **Las hace `herramientas/paginas.mjs`**, que llama `construir.mjs`, con los mismos datos, dibujos y traducciones que la
  escuela: un recurso nuevo entra solo. Sus estilos están en `recursos/paginas.css`, aparte, para que pesen poco.
- **Las páginas de compartir no cambian**: `aula/ID/` sigue con `noindex` y entra directamente en el aula. Convertirlas en
  estas habría añadido un paso a quien llega por un enlace compartido.
- **Cada idioma, anunciado**: `hreflang` en las 70 páginas y en la portada (`?lang=`). La dirección oficial (`canonical`) de
  la portada la pone el guion de la cabecera, porque depende de `?lang=` y el HTML es el mismo para todos los idiomas.
- **`sitemap.xml` y `robots.txt`**, que también se generan. El mapa lleva la portada en cada idioma y las 70 páginas. No
  lleva fechas, porque la del montaje no diría cuándo cambió cada una.
- **Se enlazan desde los créditos**, en cada idioma: un buscador puede tardar en leer el mapa, y sin un enlace
  no las encontraría.
- **Alta en Google Search Console** (20-12-2026), con el archivo `google0f64171555c8a8ac.html` en la raíz, el mismo que usan
  las otras webs de Juanjo. Bing la importa desde allí, sin archivos ni códigos suyos en la web.

## Alternativas descartadas

- Que la lista salte a `/#mates`: los buscadores siguen el salto y se quedan con la portada. Saltar solo si entra una persona
  es enseñarles otra cosa que a la gente, y lo penalizan.
- Sustituir la página con `document.write`: en Firefox, 11 de 210 cargas seguidas dejaron la escuela pintada y sin su programa.
- Copiar la escuela entera en cada página: 70 copias de más de 700 KB, rehechas varias veces al día.
- Dejar `#mates` al moverse por dentro (1.50.0): cada aula tenía dos direcciones, y la que se veía en la barra no era la que se
  indexa. Juanjo lo vio al pulsar un aula: «sigo sin ver las páginas».
- 14 páginas que cambien de idioma con `?lang=`: el HTML iría en castellano y solo verían los otros idiomas los buscadores que
  ejecutan el programa.
- Indexar también los artículos: los originales están en el blog, y la copia competiría con ellos.
- La portada entera en cada idioma (ADR 9): pesa más de 700 KB y se rehace varias veces al día.

## Consecuencias

- `robots.txt` vale para todo `jjdeharo.github.io`, también para las otras webs de esa dirección. Lo permite todo.
- El contador de visitas (ADR 13) cuenta cada aula con su dirección (`/es/mates`), en cada idioma por separado. Hasta la 1.49.2 eran `/mates`,
  sin idioma; esas cifras siguen en el panel con ese nombre.
- Pesan lo mismo que la portada, más la lista (unos 10 KB comprimida).
- `es`, `ca`, `gl`, `eu` y `en` no pueden ser nombres de repositorios de la cuenta: GitHub Pages los serviría en la misma
  ruta (el 19-12-2026 no hay ninguno).

## Riesgos y limitaciones

- Nada garantiza que se indexen. Google tarda con los sitios de `github.io`: a principios de diciembre de 2026 aún no había
  leído los mapas de otras dos webs de Juanjo.
- Hipótesis pendiente de validar: que Google recoja cada idioma por separado. Se verá en Search Console tras el alta.

## Validación

`comprobar.mjs` comprueba que están las 70, sin `noindex`, con su dirección oficial, sus idiomas y todos los recursos del
aula, y que el mapa las lleva todas. En el navegador, y en cada aula: la lista, cuando la escuela no se carga, y la escuela abierta
desde su dirección, con su título, el plano, atrás, la fachada, la búsqueda, el tablón y el cambio de idioma. El 20-12-2026 se probó
además en Chromium, Firefox y WebKit, en escritorio y móvil, que el aula se ve igual que con `#`.
