# 4. Se comparte con un enlace que lleva dentro lo elegido

Fecha: 2026-12-08 · Estado: aceptado

> Qué dirección se comparte desde la ficha, qué pasa al cerrarla y el énfasis al llegar por un enlace: hoy, como dice el ADR 34.

## Contexto

Quien usa el índice quiere pasar a otras personas un aula, un apartado, una
aplicación o unas cuantas. La página es estática y no guarda datos de nadie.

## Decisión

Lo que se comparte va en la dirección: `#mates` (un aula), `#mates/funciones` (un
apartado), `#mates/funciones/id` (una ficha en su aula, señalada; ADR 12), `#blog/artículo` (un artículo del blog, abierto en el tablón), `#buscar=palabras` y `#apps=una,otra` (varias elegidas, por su `id` del
catálogo). De una sola aplicación se da su propia dirección, que la abre, y de una noticia
del Diario, la suya en el Diario, porque aquí solo está el número del día y el enlace dejaría de
servir al siguiente.

Hay un botón de compartir en cada apartado, en la ficha ampliada, en las hojas y la lista del tablón y, al leer un
artículo o una noticia, en la barra de arriba. Está siempre a la vista, también con ratón. Desde la 1.33.0 las fichas y
las tarjetas de artículo ya no lo llevan cada una (eran más de doscientos iconos iguales): la ficha se comparte desde su
ficha ampliada, y el aula, una lista o una búsqueda, desde el botón «Acciones» (ADR 19). Todos abren el mismo menú: enviar (donde el dispositivo lo permite), copiar
el enlace y, en las aplicaciones, elegir varias. El menú se coloca dentro de la ventana abierta
(el tablón o el Diario), porque mientras hay una solo responde lo que está en ella. Las
etiquetas de las fichas usan esas mismas direcciones, con la ficha al final (ADR 12).

## Alternativas

- **Guardar las selecciones en un servidor, con un enlace corto**: exige un servicio
  que mantener y datos de quien comparte.
- **Un botón de compartir general en la cabecera**: obliga a explicar después qué se
  quiere compartir.
- **Para los artículos, su dirección en el blog**: al pegarla saldría la tarjeta del artículo, con su
  título y su imagen, pero sacaría del instituto a quien la recibe. Juanjo prefiere que se lean aquí.

## Consecuencias

- Los `id` del catálogo y de los apartados forman parte de enlaces que otros ya tienen:
  no se cambian. Una aplicación retirada deja de salir en las selecciones que la
  incluían, sin dar error.
- Lo que va detrás de `#` no llega al servidor, así que las redes enseñan con estas direcciones la tarjeta general de la
  página. Por eso, desde la 1.40.0, un aula, un apartado o un artículo se comparten con su página propia (`aula/ID/`,
  `aula/ID/#apartado`, `blog/SLUG/`), que lleva su imagen y pasa a la dirección de aquí (ADR 21).
