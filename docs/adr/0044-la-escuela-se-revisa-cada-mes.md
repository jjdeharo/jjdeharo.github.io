# 44. La escuela se revisa cada mes, y el contador suma lo que no se encuentra

Fecha: 2027-01-01 · Estado: aceptado

## Contexto

Juanjo quería mejorar la escuela a partir de sus visitas, «no una vez sino de forma continua o regular». El contador (ADR 13) decía qué
se abre, pero no lo que alguien buscó sin encontrarlo ni cuántas visitas se van sin abrir nada.

## Decisión

- **Una revisión al mes**, hecha por un agente de IA, que junta las cifras con otras pistas: lo que se pide en las comunidades docentes y ya
  está aquí, el buzón, los buscadores y el recorrido de un agente que hace de docente que no conoce la escuela.
- **Lo pequeño se cambia y se le cuenta a Juanjo** (las palabras del buscador, el orden dentro de un aula, una frase que no se entiende, un
  enlace que ha cambiado). **Lo que se nota al entrar se le propone antes.**
- **Cada cambio dice de antemano qué debería mejorar**, y al mes siguiente se mira si ha pasado.
- **Nada se retira solo porque se abra poco**: la escuela sirve también para encontrar lo que se usa una vez al año.
- **El contador suma dos cosas más, una vez por visita**:
  - `a`, si la visita abre algo: un recurso, un artículo, el Diario o un enlace que sale de la escuela (el blog, un grupo, Amazon).
  - `s`, si una búsqueda no da nada: ni resultados, ni nada parecido, ni nada en los sitios sin marcar. Cuenta a los dos segundos de dejar
    de escribir y desde tres letras. **Las palabras no se envían.**
- **El panel** enseña las dos sumas del periodo elegido, desde el 2-1-2027, el primer día entero que las tiene.
- **La privacidad de los créditos** lo dice en los cinco idiomas, y también que lo escrito en el buzón sirve para mejorar la página.
- Las cifras y los informes no se guardan en este repositorio, que es público.

## Alternativas descartadas

- Guardar las palabras buscadas: sería lo más útil, pero lo que se escribe podría ser personal (ADR 13).
- Contar también si se entra desde un móvil o un ordenador: no hace falta para lo que se quiere saber ahora.
- Revisarla cada semana: con las visitas actuales se confundiría el azar con una mejora.

## Consecuencias

- Se sabrá cuántas veces no se encuentra nada, pero no qué se buscaba; eso hay que deducirlo de las otras pistas.
- Quien se va antes de dos segundos tras una búsqueda vacía no cuenta, y una búsqueda con resultados que no sirven tampoco.

## Validación

- El 1-1-2027, con la página servida en local como jjdeharo.github.io, en Chromium, Firefox y WebKit: cada suma se envía una sola vez por
  visita; una búsqueda con resultados o abandonada enseguida no suma; tras 31 minutos, visita nueva. Un artículo y un recurso cuentan como
  abiertos; el tablón, que se abre dentro, no. El enlace a un grupo, en Chromium.
- Servidor, en local: un valor que no sea `1` no suma. Panel: escritorio en Chromium y móvil en Firefox, sin desbordamiento.
