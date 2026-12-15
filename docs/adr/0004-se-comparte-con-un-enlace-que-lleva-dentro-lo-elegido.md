# 4. Se comparte con un enlace que lleva dentro lo elegido

Fecha: 2026-12-08 · Estado: aceptado

## Contexto

Quien usa el índice quiere pasar a otras personas un aula, un apartado, una
aplicación o unas cuantas. La página es estática y no guarda datos de nadie.

## Decisión

Lo que se comparte va en la dirección: `#mates` (un aula), `#mates/funciones` (un
apartado), `#buscar=palabras` y `#apps=una,otra` (varias elegidas, por su `id` del
catálogo). De una sola aplicación se da su propia dirección, que la abre, y de un artículo
del blog o una noticia del Diario, la suya en el blog o en el Diario: así, al pegarla en un
chat o en una red, sale la tarjeta con su título y su imagen, y no la general de esta página.

Hay un botón de compartir en el aula, en cada apartado, en cada ficha, en la tarjeta de cada
artículo y, al leer un artículo o una noticia, en la barra de arriba. Está siempre a la vista,
también con ratón. Todos abren el mismo menú: enviar (donde el dispositivo lo permite), copiar
el enlace y, en las aplicaciones, elegir varias. El menú se coloca dentro de la ventana abierta
(el tablón o el Diario), porque mientras hay una solo responde lo que está en ella. Las
etiquetas de las fichas usan esas mismas direcciones.

## Alternativas

- **Guardar las selecciones en un servidor, con un enlace corto**: exige un servicio
  que mantener y datos de quien comparte.
- **Un botón de compartir general en la cabecera**: obliga a explicar después qué se
  quiere compartir.
- **Para los artículos y las noticias, la dirección de esta página que los abre** (`#blog/artículo`):
  quien la recibe los lee aquí, pero todas se verían con la misma tarjeta, la de la portada.

## Consecuencias

- Los `id` del catálogo y de los apartados forman parte de enlaces que otros ya tienen:
  no se cambian. Una aplicación retirada deja de salir en las selecciones que la
  incluían, sin dar error.
