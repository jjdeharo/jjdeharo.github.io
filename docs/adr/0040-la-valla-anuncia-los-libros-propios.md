# 40. La valla anuncia los libros propios, y su ficha dice lo que son y lo que cuestan

Fecha: 2026-12-30 · Estado: aceptado

## Contexto

Los libros de Juanjo a la venta en Amazon solo se encontraban entrando en la Biblioteca. Quería que se vieran nada más llegar a la escuela, pero en la
portada había ya «demasiados elementos». Se hicieron tres pruebas: un cartel aparte sobre la valla, los libros en el sitio del cartel «Sobre el autor»
y los libros dentro de la valla. Eligió la tercera.

## Decisión

- **En la valla**: arriba, donde estaban los ojos, las cubiertas con un rótulo corto; debajo siguen los avisos y las novedades (ADR 14). Se conservan los
  focos. Se quitan el rótulo «Novedades» y el cartel «Sobre el autor», al que se llega por el nombre del pie (ADR 16).
- **Según el idioma**: en castellano, el cuaderno de las PAU y el de R; en catalán, el cuaderno; en gallego, euskera e inglés, el de R. En castellano salen
  los dos porque mucha gente de Cataluña navega en castellano sin haber cambiado el idioma del navegador. El rótulo del cuaderno va siempre en catalán y
  lleva el año del examen.
- **Llevan a su ficha, no a Amazon**: quien pulsa ve primero qué es. La ficha lleva una reseña de dos párrafos (`datos/resenas.json`), los precios y el
  botón «Ver en Amazon». En la valla no va el precio.
- **El precio de cada formato** (tapa blanda, tapa dura y Kindle), en `precios` del catálogo, con el IVA de Amazon.es. Va bajo el título para que en el
  móvil se vea sin bajar.

## Alternativas descartadas

- Un cartel más en la portada: demasiados elementos.
- Un rótulo de publicidad: son sus propios libros y llevan a una ficha de la escuela.
- Leer el precio de Amazon al montar la página: Amazon no deja leer su tienda a los programas, y su servicio para afiliados pide una cuenta.

## Consecuencias

- Los precios se cambian a mano: si cambia uno en KDP, se cambia en el catálogo el mismo día. Está apuntado también en los repositorios de los libros.
- El cuaderno lleva «2027» en su rótulo y en su reseña: hay que cambiarlos con la edición del curso siguiente.

## Validación

Los precios se miraron en KDP el 30-12-2026. `comprobar.mjs` mira que los libros caben en la valla en ocho tamaños de ventana, que cada idioma enseña el
suyo y que la ficha lleva reseña, precios y botón.
