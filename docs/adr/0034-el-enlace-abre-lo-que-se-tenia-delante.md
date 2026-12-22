# 34. El enlace abre lo que se tenía delante y, al cerrarlo, sitúa en la escuela

Fecha: 2026-12-22 · Estado: aceptado

Cambia parte de los ADR 4, 12 y 19.

## Contexto

Desde la ficha ampliada se copiaba la dirección de la aplicación o del PDF, y al pulsar una ficha la barra del navegador seguía con la
dirección del aula. Quien llegaba por un enlace a una ficha la veía abierta sin saber en qué parte de la escuela estaba, y al cerrar un
libro abierto por enlace acababa en la fachada. Juanjo pidió que quien llega se sitúe en la escuela, recordó el énfasis con movimiento que
se quitó en la 1.33.0 y propuso que el enlace abra lo que se tenía delante al copiarlo. Preguntó también cómo irá un documento que
esté en PDF y en EPUB, y pidió contar con ello.

## Decisión

- **Cada cosa, su enlace.** Desde el aula, el aula; desde la ficha, la ficha; desde el libro, el libro (se copia en la información del
  lector). Una aplicación se abre fuera de la escuela, así que se comparte su ficha.
- **La barra dice lo mismo.** Pulsar una ficha pone su dirección sin tocar lo de debajo (`history.state.ficha`); cerrarla vuelve atrás, a lo
  que se veía, también si era una búsqueda. La dirección es la del aula en la que se está o, desde una lista, la primera de las suyas.
- **Al cerrar lo abierto por un enlace, se baja un escalón**: del libro a su ficha y de la ficha a su aula.
- **El énfasis vuelve** al cerrar una ficha abierta por enlace y al llegar por una etiqueta de aula: la ficha queda en el centro, late
  cuatro veces y lo demás se apaga unos tres segundos. No sale al cerrar una ficha que se había pulsado: ya se sabe dónde está. Con
  «reducir movimiento», se marca sin latir.
- **El enlace directo**, en el menú de la ficha, da lo que se copiaba antes: la aplicación o el recurso. Desde el 22-12-2026 cada
  enlace dice qué abre, con una línea debajo: «Enlace a esta ficha» (abre la escuela con esta ficha delante) y «Enlace a la
  aplicación» (la abre sola, sin la escuela). Juanjo: «el problema con copiar es que no se sabe lo que hace cada uno».
- **Un documento que se lee en el lector no tiene enlace directo en la ficha**: su menú solo copia el enlace a la ficha. El documento
  se comparte desde el lector («Copiar el enlace», que abre la escuela con el documento abierto), y allí se descarga y se imprime
  (lector 1.3.0). Juanjo, el mismo día: «para compartir el documento se puede hacer desde el propio lector, asi solo hay un botón
  compartir en la ficha. En el lector tambien se tiene que poder imprimir».
- **Un documento en los dos formatos es un solo recurso**: en el catálogo lleva `formatos: { pdf, epub }` (cada uno, una dirección o una
  por idioma) en vez de `archivo`. El PDF hace de principal: da las páginas y lo que se busca. Cada formato recuerda por dónde se va.
  La ficha tiene un solo «Leer» que ofrece los dos, cada uno con por dónde se va («PDF · Seguir en la página 8», «EPUB · Seguir por
  el 22 %»), y «Leer en PageKeeper» ofrece también los dos; allí el EPUB se guarda con «(EPUB)» en el nombre, porque PageKeeper no
  descarga dos libros que se llamen igual. Lo propuso Juanjo el 22-12-2026, al ver un botón para cada formato: «En lugar de poner
  cada vez más botones quizás mejor un botón leer y al pulsarlo salen las dos opciones».

## Alternativas

- **Que el enlace lleve siempre al aula con el recurso marcado**: sitúa, pero obliga a un toque más para ver lo que se compartió.
- **Dos fichas para los dos formatos**: el mismo libro saldría dos veces en su aula, en el buscador y en las cuentas.
- **Añadir el EPUB a `archivo`**: ya es una dirección por idioma; un formato entre los idiomas confundiría.

## Consecuencias

- Los enlaces ya compartidos funcionan igual, también los que llevan directamente al PDF.
- El primero en los dos formatos es «Sorpresa y curiosidad» (22-12-2026).

## Comprobación

En una copia de la escuela, en Chromium (1366 y 317 px), Firefox y WebKit (390 px): 84 comprobaciones de abrir, copiar, cerrar, volver atrás
y recargar desde el aula, la búsqueda, la ficha y el libro. `npm run comprobar` mira la dirección, los dos enlaces y la vuelta.
