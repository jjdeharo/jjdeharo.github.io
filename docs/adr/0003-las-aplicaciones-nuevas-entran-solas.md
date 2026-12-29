# 3. Las aplicaciones nuevas entran solas

Fecha: 2026-12-07 · Estado: aceptado

## Contexto

El índice solo es útil si está al día. Las aplicaciones nuevas aparecen en tres
sitios: el repositorio de Vibe Coding Educativo, la cuenta jjdeharo y organizaciones
creadas para una sola aplicación.

## Decisión

Una tarea de GitHub, cinco veces al día (`.github/workflows/actualizar.yml`), que antes copia el Diario y el blog (ADR 27):

1. Toma de Vibe Coding Educativo las aplicaciones que firma Juanjo de Haro. La fecha
   de alta hace de identificador, porque la dirección y el título pueden cambiar.
2. Busca los cambios subidos por jjdeharo en los últimos días a cualquier
   repositorio público. Entran los creados desde el 7 de diciembre de 2026 que
   tienen página, descripción y a jjdeharo como principal autor. Entran todas,
   educativas o no; una se deja fuera con el tema `fuera-del-indice` en su repositorio. Si ya había entrado, `descubrir.mjs` mira el
   tema de todas las que tiene apuntadas y la quita también de `datos/descubiertas.json` (así salió «Mis recetas»
   el 17-12-2026; volvió el 29-12-2026, sin ese tema y con su ficha en `datos/catalogo.json`).
3. Asigna un tema por reglas, saca la captura, comprueba la página y la publica.

## Alternativas descartadas

- **Pedir a GitHub la lista de organizaciones**: la pertenencia no es pública y haría
  falta guardar una credencial personal en el repositorio.
- **Hacerlo desde el NAS o el portátil**: depende de que estén encendidos, y lo que
  hace falta es público.
- **Que una IA redacte la ficha**: añade un servicio de pago. El agente que crea la
  aplicación escribe su ficha, y las reglas cubren el resto.

## Consecuencias

Nada depende de acordarse. La ficha automática es más tosca: usa la descripción del
repositorio, a veces en inglés, y puede caer en un tema discutible.

## Validación

El 7 de diciembre de 2026, buscando desde octubre, encontró aplicaciones de la cuenta
y de organizaciones (Cronografía y Diario de IA Educativa).

## Riesgos y limitaciones

GitHub limita las búsquedas por minuto: si falla, se sigue con lo que hay y se vuelve
a mirar al día siguiente, porque cada vez se miran ocho días. La búsqueda da como
mucho mil resultados; en una semana con más, alguno puede quedar fuera hasta que
vuelva a cambiar.
