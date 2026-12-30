# Escuela Bilateria

Índice de todas las aplicaciones de Juan José de Haro, educativas o no, y de sus guías,
libros y apuntes, con buscador y por temas. Cada tema es un aula de una escuela dibujada en corte; a un lado,
una valla publicitaria anuncia sus libros y va pasando las novedades y, al otro, está el quiosco del diario.

**Abrir el índice:** https://jjdeharo.github.io/

En castellano, català, galego, euskara e inglés: abre en el idioma del navegador y se cambia con el globo de la cabecera (o con `?lang=ca`, `gl`, `eu` o `en` en la dirección).

No usa cookies. Cuenta las visitas sin datos de quien visita (ADR 13) y solo pide datos a quien escribe en el buzón (ADR 25).

Cada aula tiene además su dirección en cada idioma, para los buscadores (`es/mates/`, `ca/mates/`…; ADR 26), que abre la escuela en esa aula. Las hace
`herramientas/paginas.mjs`, con `sitemap.xml` y `robots.txt`, al montar la página.

## De dónde salen las aplicaciones

- **Del repositorio de [Vibe Coding Educativo](https://vibe-coding-educativo.github.io/app_edu/)**:
  las que firma Juanjo de Haro.
- **De GitHub**: los repositorios nuevos con página propia, de su cuenta y de sus
  organizaciones.
- **De `datos/catalogo.json`**: el nombre, la frase y los temas de cada una, y las
  que no están en los otros dos sitios.

El letrero del tejado abre el tablón del [blog](https://educacion.bilateria.org/): los últimos
artículos clavados en el corcho y, debajo, la lista de todos, que se leen enteros en el mismo
tablón. El buscador también los encuentra, por su título, sus categorías y etiquetas, su
resumen o su texto (en `recursos/blog/textos.json`, que hace `construir.mjs`); lo que va entre comillas, como frase exacta. `herramientas/blog.mjs` los copia todos, con sus portadas y miniaturas
(`datos/articulos.json` y `datos/blog.json`), y el texto de cada uno, con sus imágenes
reducidas (`recursos/blog/articulos/` y `recursos/blog/imagenes/`). La limpieza del texto, que
comparte con el Diario, está en `herramientas/limpiar.mjs`.

El quiosco del césped enseña el número del día del [Diario de IA
Educativa](https://diarioiaeducativa.github.io/), que se lee entero al abrirlo, con su viñeta:
lo copia `herramientas/diario.mjs` (`datos/diario.json` y `recursos/diario/`).

Una tarea de GitHub lo mira cinco veces al día (una, poco después de que salga el Diario), saca las capturas que faltan y publica los
cambios. Una aplicación nueva entra sola, con un tema asignado por reglas; se afina
después en el catálogo.

Los asistentes de IA (cuadernos públicos de Gemini Notebook) tienen su aula en el hueco central de la columna estrecha.
Se añaden a mano en el catálogo, con `"cuaderno": true`, y su imagen es un retrato que dibuja
`herramientas/retratos.mjs`, porque Gemini Notebook no deja hacer capturas sin cuenta.

Los textos de la Biblioteca se añaden a mano en el catálogo. La imagen de los libros y los documentos la hace
`herramientas/cubiertas.mjs`, con la cubierta de `dibujos/cubiertas/` o una dibujada.
Los que están en PDF o en EPUB se leen en el lector de la escuela (`recursos/lector/`, copia del proyecto `lector-documentos`, ADR 33); sus páginas, su índice y su texto, para
buscar dentro, los saca `herramientas/documentos.mjs`.

Cada ficha enseña su recurso en un objeto según su `tipo` (ADR 20): `app`, una tableta; `web`, una pantalla de ordenador;
`libro`, un lector; `apuntes`, una libreta; `documento`, un portapapeles; `prensa`, un periódico; `programa`, un portátil;
`bot`, un móvil, y `asistente`, una videollamada. Lo escrito en las libretas y las conversaciones de los bots está en
`dibujos/objetos.mjs`.

## Cambiar algo

| Para | Se edita |
|---|---|
| El nombre, la frase o los temas de una aplicación | `datos/catalogo.json` |
| Los temas y sus apartados | `datos/temas.json` |
| Los dibujos | `dibujos/` |
| Los retratos de los asistentes de IA | `herramientas/retratos.mjs` |
| Las libretas de los apuntes y las conversaciones de los bots | `dibujos/objetos.mjs` |
| La página | `herramientas/plantilla.html`, `recursos/estilos.css` y `recursos/web.js` |
| Las páginas de las aulas para los buscadores (ADR 26) | `herramientas/paginas.mjs` y `recursos/paginas.css` |
| Los textos de la página en cada idioma | `recursos/textos.js` |
| Los temas y las frases en catalán, gallego, euskera e inglés | `datos/idiomas/` |
| Los avisos de la valla (ADR 14) | `datos/valla.json` |
| Las reseñas de los libros propios (ADR 40) | `datos/resenas.json` |
| La instalación como aplicación (ADR 22) | `manifest.webmanifest`, `sw.js` y `recursos/iconos/` |
| El icono | `recursos/favicon.svg` (la pestaña y la cabecera) y `recursos/iconos/icono.svg` (la aplicación; los tamaños, con `node herramientas/iconos.mjs`) |
| El contador de visitas y su panel (ADR 13) | la cabecera de `herramientas/plantilla.html`, el final de `recursos/web.js` y `ionos/estadisticas/`, que se copia a mano al hosting |

Después, `node herramientas/construir.mjs` rehace `index.html`, que no se edita a
mano. Con `npm install`, `npx playwright install chromium firefox` y
`npm run comprobar` se pasan las pruebas.

En el catálogo, `tipo` dice en qué objeto se enseña el recurso; `vce` es la fecha con la que la aplicación figura en Vibe Coding
Educativo, de donde se toma su dirección; `temas`, uno o más, el primero el
principal (`"ciencias:genetica"` es el tema y su apartado); `buscar`, palabras corrientes que
no salen en la ficha y deben encontrarla; `recorte`, el trozo de dibujo que hace
de imagen cuando no se puede hacer una captura; `orden`, un número para que una
colección y sus aplicaciones salgan delante y seguidas; `coleccion`, en cada pieza de una colección, el `id` de
la colección, para que su ficha diga «Forma parte de»; `relacionados`, los `id` de los recursos relacionados
directamente, que salen en las dos fichas aunque se apunten en una; y `alta`, la fecha de las que
no están en Vibe Coding Educativo, para que salgan en las novedades (la valla, y su lista, «Últimos recursos», lleva además el
número del día del Diario y el último artículo del blog).

El porqué de cada decisión está en [docs/adr](docs/adr/README.md).

Las carpetas `aula/` y `blog/` tienen una página por aula y otra por artículo, que es lo que se comparte de ellos: llevan su
imagen para las redes y pasan a su sitio en la escuela (ADR 21). Las hace `construir.mjs`; la imagen de cada aula,
`recursos/aulas/ID.jpg` (y `ID-ca.jpg`, `ID-gl.jpg`, `ID-eu.jpg` e `ID-en.jpg`), la hace `node herramientas/imagen-aulas.mjs [ID…]`.

La carpeta `meteo-local` y `404.html` redirigen direcciones antiguas.

## Licencias

© 2026 [Juan José de Haro](https://bilateria.org). Código, AGPL v3 ([LICENSE](LICENSE));
textos, dibujos y capturas, CC BY-SA 4.0 ([LICENSE-CONTENIDOS](LICENSE-CONTENIDOS)),
salvo el material de otros.

El material de otros, con su autoría y su licencia, y el uso de IA están en los
[créditos](https://jjdeharo.github.io/#creditos) (en `herramientas/plantilla.html`).
Hecho con IA, en el [nivel 4 del MIAE](https://jjdeharo.github.io/miae/?nivel=4), con Claude.
