# 32. Los documentos se leen en la escuela, en un lector propio

Fecha: 2026-12-20 · Estado: aceptado; el lector ya no es propio, sino común, y abre también EPUB (ADR 33)

## Contexto

Los documentos de la Biblioteca se abrían en otra pestaña, con el visor de cada navegador (en algunos móviles se
descargan), y cuatro llevaban a Zenodo. La Sala de lectura de ChatGPT-IA-edu, también de Juanjo, tiene un lector propio con
índice, búsqueda y página oscura. Juanjo preguntó si se podía hacer lo mismo aquí con todo lo que fueran documentos y qué más
convenía imitar, y aprobó el lector completo (20-12-2026).

## Decisión

- **Las fichas con PDF se leen en el lector**: los capítulos de ODITE, los de 2010 y 2022, el MIAE y «Vibe coding
  responsable». En la ficha, «Leer» ocupa el sitio de «Abrir»; en las dos últimas, que son además una web, «Abrir» sigue
  llevando a ella y «Leer» va al lado. «Leer en PageKeeper» se conserva (ADR 19). La novela, que es un EPUB, sigue solo en
  PageKeeper, y los apuntes, que son webs, se abren como siempre.
- **Es el de la Sala, adaptado** (`recursos/lector.js` y `recursos/lector.css`): índice y páginas en miniatura, búsqueda dentro del
  documento, página clara u oscura con las imágenes en su color, dos páginas como en un libro o una debajo de otra, ampliar la
  zona de lectura y descargar el PDF. Además, funcionan los enlaces del PDF, el texto de la página llega a los lectores de
  pantalla y se limita la memoria de los dibujos. Los botones tienen el color de la escuela.
- **Cada documento tiene dirección**: `#documento/ID` y `#documento/ID/PÁGINA`. Se abre encima de donde se esté y al cerrarlo, o
  con el botón de atrás, se vuelve allí.
- **Recuerda la página por la que se va**, solo en el navegador (`bilateria-lecturas`), y lo olvida a los 13 meses, como lo
  demás (ADR 13). La ficha dice entonces «Seguir en la página N».
- **La ficha de un documento** dice cuántas páginas tiene, su licencia y cómo citarlo, con el DOI y un botón para copiar la cita.
- **El buscador de la escuela mira también dentro de los documentos**, como en los artículos del blog: salen con un fragmento y las
  páginas donde están todas las palabras, y cada página se abre con lo buscado señalado. Las del sumario
  solo salen si no hay otras. Cuentan en la casilla de la
  Biblioteca; el documento que ya sale por su ficha no se cuenta dos veces.
- **El PDF, en esta misma web**, en `recursos/documentos/` (los del MIAE y «Vibe coding responsable», en sus proyectos, también
  en GitHub Pages, que deja leerlos desde aquí). El DOI sigue siendo el de Zenodo.
- **El índice y el texto se sacan antes**, con `node herramientas/documentos.mjs`, y se guardan en `recursos/documentos/datos/`: así
  el buscador no descarga los PDF. El índice sale de los marcadores del PDF o, si no los trae, de
  `datos/indices.json`, escrito a mano. `construir.mjs` avisa si faltan o si el PDF ha cambiado de tamaño.
- **pdf.js va copiado en `recursos/pdfjs/`** (Mozilla, Apache 2.0) y solo se descarga al abrir un documento; los textos, al buscar por
  primera vez.

## Alternativas descartadas

- **Enlazar a la Sala de lectura**: tiene otros libros, otra dirección y otro aspecto, y sacaría al visitante de la escuela.
- **El visor del navegador dentro de una ventana**: cada uno es distinto, los de Android e iOS no lo enseñan bien y no deja abrir
  en una página desde el buscador con lo buscado señalado.
- **Copiar también la estantería, la mesa de lectura, los favoritos y los filtros de la Sala**: sirven para centenares de
  libros; aquí son nueve documentos y las aulas ya los ordenan.
- **Sustituir con el lector el botón de PageKeeper**: lo pidió Juanjo y sirve a quien guarda allí su biblioteca.

## Consecuencias

- Un documento nuevo necesita más datos en el catálogo (`doi`, `licencia` y `cita`) y ejecutar `documentos.mjs` (en
  `AGENTS.md`).
- El repositorio guarda cuatro PDF más y los textos. El de «Redes sociales para la educación» pesa 6,5 MB, pero el lector pide
  solo las partes que se miran.
- Un arreglo del lector de la Sala no llega solo aquí, ni al revés.

## Riesgos y limitaciones

- En el lector no se puede seleccionar ni copiar texto: arrastrar mueve la página. En el PDF descargado, sí.
- La página oscura invierte los colores; los fondos de color del PDF cambian de tono.
- Instalada como aplicación, los documentos ya abiertos se leen sin conexión (ADR 22), menos el MIAE y «Vibe coding responsable», que
  están fuera de su ámbito.
- En los PDF a dos columnas el orden del texto es el que trae el archivo: una frase entre comillas que salta de columna puede
  no encontrarse.

## Validación

Con Playwright, los nueve documentos en Chromium, y uno entero (abrir, pasar, índice, miniaturas, buscar, continua, ampliar,
cerrar, seguir por donde se iba y volver atrás) en Chromium, Firefox y WebKit, a 317, 390, 820, 1100 y 1600 px, con tema claro y
oscuro; arrastre, pellizco y desplazamiento con el dedo, en Chromium. `npm run comprobar` repite lo principal, con la
revisión de accesibilidad, en cada navegador y tamaño.
