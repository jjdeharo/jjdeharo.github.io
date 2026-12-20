# 11. Los recursos relacionados directamente se enlazan en su ficha

Fecha: 2026-12-17 · Estado: aceptado

## Contexto

Al ver la ficha del asistente Gabriel Vega, Juanjo pidió un enlace a la novela de la que sale, y que se buscaran
más recursos relacionados así entre sí, asistentes o no. Las aulas y los apartados ya agrupan por tema, pero no
dicen que un recurso está hecho a partir de otro, ni que dos son versiones de la misma herramienta.

## Decisión

- **Una línea «Relacionado:» (o «Relacionados:») bajo la frase de la ficha**, con el nombre de cada recurso
  relacionado; cada nombre lleva a la ficha de ese recurso dentro de Escuela Bilateria, en su aula y señalada (ADR 12),
  no al recurso directamente: así se ve qué es antes de abrirlo (lo pidió Juanjo el 17-12-2026; hasta entonces abría el
  recurso). Se apunta en una sola ficha del catálogo
  (`relacionados`, con sus `id`) y `construir.mjs` la pone en las dos. En un grupo en que todos se relacionan con
  todos, cada ficha apunta a las que vienen después.
- **Las piezas de una colección dicen «Forma parte de:»** y el nombre de la colección (`coleccion`, con su `id`).
  La colección no repite la lista de sus piezas, que ya salen seguidas en su aula.
- **Solo relaciones directas**: uno hecho a partir del otro (un asistente y su fuente), otra versión de la misma
  herramienta (una calculadora y su versión por bootstrap) o una guía y sus ejemplos. Compartir tema no basta,
  porque eso ya lo dicen el aula y el apartado. Juanjo descartó también unir dos recursos solo por trabajar con la
  misma plataforma (el navegador de repositorios y GitSwap, los dos de GitHub, hacen cosas distintas) y enlazar lo
  que ya no está activo (la web METEC, fuente del cuaderno de María).
- Si dos recursos relacionados se llaman igual, se cambia el nombre de uno: el asistente de los recursos
  adaptativos pasó a llamarse «Asistente de recursos adaptativos».
- En el móvil, la línea sale solo en la ficha ampliada ([ADR 31](0031-en-el-movil-las-fichas-van-una-por-fila.md)).

## Alternativas descartadas

- **Enlazar a la ficha del recurso dentro del instituto** en vez de abrirlo: un paso más para llegar a lo que se
  busca, que es el recurso.
- **Relacionar por tema o por palabras clave de forma automática**: saldrían muchas relaciones débiles, que ya da el
  aula, y la línea dejaría de decir nada.

## Consecuencias

- Una relación nueva se apunta a mano en el catálogo. `construir.mjs` avisa si un `id` de `relacionados` no existe.
- Al retirar un recurso, su `id` se quita de los `relacionados` de los demás (si no, el aviso lo recuerda).

## Validación

`npm run comprobar` pasa. Con `probar-web`, en Chromium y Firefox, en escritorio y móvil, con el tema claro y el
oscuro: la línea se ve en las fichas, sale en las dos (la novela dice «Relacionado: Gabriel Vega») y sus enlaces
se pueden pulsar sin que se abra el recurso de la ficha.
