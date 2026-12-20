# 7. El buscador también busca en el blog, con casillas para elegir dónde

Fecha: 2026-12-10 · Estado: aceptado

## Contexto

El blog tiene unos 130 artículos, ordenados con 34 categorías y más de cien etiquetas. En el
índice solo salían los seis últimos, en el tablón (ADR 5), y quien buscaba un tema no
encontraba lo escrito sobre él. Juanjo pidió buscar también en el blog y poder marcar o
desmarcar dónde se busca, con todo marcado de entrada.

## Decisión

- `herramientas/blog.mjs` copia todos los artículos en `datos/blog.json`, con su título, su
  fecha, su resumen y sus categorías y etiquetas (sin «Uncategorized»), y la miniatura
  cuadrada de su portada en `recursos/blog/miniaturas/`. Lo hace la tarea de
  `actualizar.yml`, cinco veces al día, como con el tablón. `construir.mjs` mete la lista en
  la página y `web.js` hace las tarjetas al buscar.
- En la franja de la conserjería, donde salen los resultados (ADR 23), hay tres casillas, Aplicaciones, Biblioteca (lo que tiene
  `leer` como tema principal) y Blog, cada una con cuántos resultados hay en ella. Al abrir la
  página están todas marcadas; lo que se desmarca vale mientras la página sigue abierta y no
  va en la dirección.
- Primero salen las aplicaciones y la Biblioteca, como antes, y después los artículos; si hay
  de las dos cosas, cada una con su rótulo.
- En el blog, cada palabra buscada tiene que ser el comienzo de una palabra del título, de las
  categorías y etiquetas, del resumen o, desde el 17-12-2026, del texto del artículo. Primero salen
  los que la llevan en el título, después en las etiquetas, después en el resumen y al final los que
  solo la llevan en el texto; a igualdad, los más recientes. Vale igual en el buscador general y en
  el del tablón.
- El texto de cada artículo lo saca `construir.mjs` de los artículos ya copiados y lo guarda en
  `recursos/blog/textos.json`, sin tildes, en minúsculas y con todo lo que no es letra o número
  cambiado por un espacio (1,1 MB, unos 370 KB comprimidos). `web.js` lo pide la primera vez que se
  busca, no al abrir la página; mientras llega, busca sin él y, al llegar, repite la búsqueda que
  está a la vista. Hasta el 17-12-2026 se guardaban solo sus palabras, sin repetir (130 KB
  comprimidos), pero así no se podía buscar una frase.
- **Frases exactas entre comillas**, en los dos buscadores, desde el 17-12-2026, a petición de Juanjo:
  lo que va entre comillas rectas, “curvas” o «angulares» tiene que estar tal cual, con las palabras
  enteras y en ese orden, sin distinguir tildes, mayúsculas ni signos de puntuación. En las
  aplicaciones, en su nombre, su frase y sus palabras de búsqueda; en el blog, también en el texto.
  Lo demás se busca como siempre, así que `"situación de aprendizaje" latex` pide las dos cosas. Una
  comilla sin cerrar no cuenta: mientras se escribe, se busca por palabras.
- La tarjeta de un artículo lleva su miniatura a la izquierda, el título, la fecha, el resumen
  en tres líneas y sus categorías y etiquetas. Toda la tarjeta abre el artículo, que desde el 10-12-2026 se lee en el tablón (ADR 8); cada
  etiqueta busca los artículos que la llevan. Los que no tienen portada llevan una «B».
- Desde el 20-12-2026, en las aplicaciones y la Biblioteca se encuentra también lo dicho con otras palabras ([ADR 30](0030-el-buscador-entiende-otras-palabras.md)).

## Alternativas descartadas

- **Pedir los artículos al blog al buscar**: cada búsqueda se conectaría con otro servidor
  (ADR 1), y sin el blog no habría resultados.
- **Buscar solo en el título, las etiquetas y el resumen** (como hasta el 17-12-2026): Juanjo
  buscaba términos que estaban en los artículos y no salían. Se había descartado el texto entero
  porque pesaría varias veces más y llenaría los resultados de artículos que lo mencionan de
  pasada; se resuelve pidiendo las palabras solo al buscar y poniendo esos artículos al final.
- **Buscar por trozos de palabra, como en las aplicaciones**: los resúmenes son largos y «ia»
  saldría en casi todos («historia», «diferencia»).
- **Tarjetas con la imagen arriba, como las aplicaciones**: muchas portadas son cuadradas y
  llevan texto, que quedaría cortado; además, la tarjeta distinta deja ver qué es un artículo.

## Consecuencias

- La página pesa unos 95 KB más (unos 25 KB comprimida) y el repositorio, unos 2 MB de
  miniaturas, que solo se descargan cuando salen en los resultados.
- Un artículo nuevo o una etiqueta cambiada tardan unas horas en salir, como en el tablón.
- Si el blog no responde o llegan menos artículos de los que dice que hay, se sigue con la
  copia anterior.

## Validación

`npm run comprobar` busca «latex» y comprueba que salen aplicaciones y artículos, que las
casillas los quitan y que una etiqueta de un artículo busca los que la llevan; lo hace en
Chromium, Firefox y WebKit, en escritorio, tableta y móvil, de día y de noche, con la
revisión de accesibilidad.
