# 26. Las aulas tienen páginas para los buscadores, en cinco idiomas

Fecha: 2026-12-19 · Estado: aceptado

## Contexto

Juanjo preguntó si la escuela estaba preparada para que la indexaran Google y otros buscadores. Solo lo estaba la portada:
lo que va detrás de `#` no cuenta como otra página, las de compartir (ADR 21) llevan `noindex`, no había mapa del sitio y
los otros cuatro idiomas (ADR 9) no se anunciaban. Además, la portada elige el idioma del navegador, y el robot de Google
suele pedir las páginas en inglés. Juanjo pidió las páginas en los cinco idiomas: 14 aulas, 70 páginas.

## Decisión

- **Una página por aula e idioma**, en `LL/ID/` (`es/mates/`, `ca/mates/`…), con el dibujo del aula, sus apartados y todos
  sus recursos escritos en el HTML, sin programa que los ponga. El botón «Entrar en la escuela» lleva al aula dibujada.
  Cada una enlaza con las demás aulas y con los otros idiomas.
- **Las hace `herramientas/paginas.mjs`**, que llama `construir.mjs`, con los mismos datos, dibujos y traducciones que la
  escuela: un recurso nuevo entra solo. Sus estilos están en `recursos/paginas.css`, aparte, para que pesen poco.
- **Las páginas de compartir no cambian**: `aula/ID/` sigue con `noindex` y entra directamente en el aula. Convertirlas en
  estas habría añadido un paso a quien llega por un enlace compartido.
- **Cada idioma, anunciado**: `hreflang` en las 70 páginas y en la portada (`?lang=`). La dirección oficial (`canonical`) de
  la portada la pone el guion de la cabecera, porque depende de `?lang=` y el HTML es el mismo para todos los idiomas.
- **`sitemap.xml` y `robots.txt`**, que también se generan. El mapa lleva la portada en cada idioma y las 70 páginas. No
  lleva fechas, porque la del montaje no diría cuándo cambió cada una.
- **Se llega desde los créditos**, con un enlace en cada idioma: un buscador puede tardar en leer el mapa, y sin un enlace
  no las encontraría.
- **Alta en Google Search Console** (20-12-2026), con el archivo `google0f64171555c8a8ac.html` en la raíz, el mismo que usan
  las otras webs de Juanjo. Bing la importa desde allí, sin archivos ni códigos suyos en la web.

## Alternativas descartadas

- 14 páginas que cambien de idioma con `?lang=`: el HTML iría en castellano y solo verían los otros idiomas los buscadores que
  ejecutan el programa.
- Indexar también los artículos: los originales están en el blog, y la copia competiría con ellos.
- La portada entera en cada idioma (ADR 9): pesa más de 700 KB y se rehace varias veces al día.

## Consecuencias

- `robots.txt` vale para todo `jjdeharo.github.io`, también para las otras webs de esa dirección. Lo permite todo.
- El contador de visitas (ADR 13) no cuenta estas páginas, solo la portada, también cuando se entra desde una de ellas.
- `es`, `ca`, `gl`, `eu` y `en` no pueden ser nombres de repositorios de la cuenta: GitHub Pages los serviría en la misma
  ruta (el 19-12-2026 no hay ninguno).

## Riesgos y limitaciones

- Nada garantiza que se indexen. Google tarda con los sitios de `github.io`: a principios de diciembre de 2026 aún no había
  leído los mapas de otras dos webs de Juanjo.
- Hipótesis pendiente de validar: que Google recoja cada idioma por separado. Se verá en Search Console tras el alta.

## Validación

`comprobar.mjs` comprueba que están las 70, sin `noindex`, con su dirección oficial, sus idiomas y todos los recursos del
aula; que el mapa las lleva todas; y, en el navegador, que no se salen de la pantalla, no les falta nada, pasan axe y
llevan al aula en su idioma.
