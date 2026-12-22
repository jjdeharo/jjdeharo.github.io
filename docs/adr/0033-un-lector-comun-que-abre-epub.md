# 33. Un lector común con la Sala de lectura, que abre también EPUB

Fecha: 2026-12-22 · Estado: aceptado

## Contexto

Juanjo pidió que el lector de la escuela y el de la Sala de lectura abriesen también EPUB, y preguntó si no convenía hacer uno solo para no
arreglar dos. Habían salido del mismo, pero ya casi no compartían líneas.

## Decisión

- **El lector es un proyecto propio, `lector-documentos`**, y la escuela lleva una copia exacta en `recursos/lector/`. Sustituye a `recursos/lector.js`,
  `recursos/lector.css` y `recursos/pdfjs/`. Lo de la escuela se pone desde fuera: opciones en `web.js` y variables en `estilos.css`.
- **La novela, el único EPUB, se lee aquí**: «Leer» va al lado de «Abrir», que sigue llevando a su página, y de PageKeeper. La ficha dice «EPUB» en vez de las páginas y, al volver, «Seguir por el N %».
- **`doi` y `licencia` no son obligatorios en un EPUB.** El archivo de la novela no dice su licencia y no se le supone ninguna; la cita lleva a su página.
- **El buscador de la escuela no mira dentro de los EPUB.** El único es una novela: «profesor» o «inteligencia artificial» la sacarían siempre, con trozos de la trama. Dentro del lector sí se busca. Si llega un EPUB de consulta, se vuelve a pensar.
- **Se conserva `bilateria-lecturas`**, así que nadie pierde la página. Se guardan además el tamaño y el punto de la página.

## Alternativas descartadas

- **Añadir EPUB a cada lector por separado**: el doble de trabajo ahora y en cada arreglo.
- **Cargar el lector de una dirección común**: un fallo dejaría sin leer a las dos webs, y no funcionaría sin conexión.

## Consecuencias

- Un arreglo se hace una vez y se trae con una orden. La orden avisa si alguien ha tocado la copia.
- La novela está en bilateria.org, fuera del ámbito de la aplicación instalada: no se lee sin conexión.

## Validación

La ficha, el lector, la búsqueda, la vuelta atrás y las lecturas de antes del cambio, en Chromium, Firefox y WebKit, a 317, 390 y 1366 px, en claro y en oscuro. `npm run comprobar` abre también la novela.
