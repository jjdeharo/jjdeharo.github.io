# 4. Se comparte con un enlace que lleva dentro lo elegido

Fecha: 2026-12-08 · Estado: aceptado

## Contexto

Quien usa el índice quiere pasar a otras personas un aula, un apartado, una
aplicación o unas cuantas. La página es estática y no guarda datos de nadie.

## Decisión

Lo que se comparte va en la dirección: `#mates` (un aula), `#mates/funciones` (un
apartado), `#buscar=palabras` y `#apps=una,otra` (varias elegidas, por su `id` del
catálogo). De una sola aplicación se da su propia dirección, que la abre. Hay un botón
de compartir en el aula, en cada apartado y en cada ficha, con el mismo menú: enviar
(donde el dispositivo lo permite), copiar el enlace y elegir varias aplicaciones. Las
etiquetas de las fichas usan esas mismas direcciones.

## Alternativas

- **Guardar las selecciones en un servidor, con un enlace corto**: exige un servicio
  que mantener y datos de quien comparte.
- **Un botón de compartir general en la cabecera**: obliga a explicar después qué se
  quiere compartir.

## Consecuencias

- Los `id` del catálogo y de los apartados forman parte de enlaces que otros ya tienen:
  no se cambian. Una aplicación retirada deja de salir en las selecciones que la
  incluían, sin dar error.
