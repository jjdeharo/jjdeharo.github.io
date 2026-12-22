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
- **«Copiar el enlace directo»**, en el menú de la ficha, da lo que se copiaba antes: la aplicación o el PDF.
- **Un documento en los dos formatos es un solo recurso**: en el catálogo lleva `formatos: { pdf, epub }` (cada uno, una dirección o una
  por idioma) en vez de `archivo`. El PDF hace de principal: da las páginas y lo que se busca. La ficha tiene un botón para leer cada uno,
  y cada formato recuerda por dónde se va.

## Alternativas

- **Que el enlace lleve siempre al aula con el recurso marcado**: sitúa, pero obliga a un toque más para ver lo que se compartió.
- **Dos fichas para los dos formatos**: el mismo libro saldría dos veces en su aula, en el buscador y en las cuentas.
- **Añadir el EPUB a `archivo`**: ya es una dirección por idioma; un formato entre los idiomas confundiría.

## Consecuencias

- Los enlaces ya compartidos funcionan igual, también los que llevan directamente al PDF.
- Hoy ningún documento está en los dos formatos: se ha probado en una copia, con un EPUB de prueba.

## Comprobación

En una copia de la escuela, en Chromium (1366 y 317 px), Firefox y WebKit (390 px): 84 comprobaciones de abrir, copiar, cerrar, volver atrás
y recargar desde el aula, la búsqueda, la ficha y el libro. `npm run comprobar` mira la dirección, los dos enlaces y la vuelta.
