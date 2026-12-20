# 24. «Todo» es el vestíbulo, con los recursos en grupos de letras

Fecha: 2026-12-19 · Estado: aceptado

## Contexto

La puerta «Todo» de la fachada llevaba a una página distinta del resto de la escuela: fondo gris y los 202 recursos
seguidos por orden alfabético, unas 20 pantallas en el ordenador y 45 en el móvil, sin nada para saltar. Juanjo preguntó qué
se podía hacer con ella, después de que la búsqueda pasara a la conserjería (ADR 23).

## Decisión

- **Es una sala más, el vestíbulo**, adonde se entra por la puerta principal de un colegio. Su dibujo está en
  `dibujos/vestibulo.mjs`. Se sale por la puerta verde de la fachada, vista desde dentro, no por la de madera de las aulas.
- **Los recursos van en grupos de letras**, con su rótulo y su número, y un botón para cada grupo en la franja, que se queda
  fija, como los apartados de un aula. Los grupos los calcula la página (`porLetras`): junta letras seguidas hasta llegar a
  13 recursos, y el último, si se queda corto, se une al anterior. Con una letra por botón serían 22, algunos con 2 recursos.
- **Los signos del principio no cuentan** al ordenar: «¿Con tilde o sin tilde?» está en la C. Antes salían los primeros.
- **El gato está allí, en su caja** (ADR 28; hasta la 1.54.1 entraba por la puerta), y sugiere un recurso de toda la escuela: quien abre «Todo» suele venir a ver qué hay. La dirección de la
  sugerencia es `#todas/ID`, que abre su ficha sin salir del vestíbulo.
- **En el plano del final, la puerta está encendida**, porque es donde se está; en las demás salas sigue llevando a la fachada.
- En el móvil, el dibujo se ve entero y la cabecera va en dos filas.

La dirección `#todas` no cambia (ADR 4).

## Alternativas descartadas

- **Ordenarlos por tipo** (aplicaciones, libros, asistentes): 126 de los 202 son aplicaciones, y ese grupo seguiría siendo
  larguísimo.
- **Grupos de letras fijos**: quedarían descompensados al entrar recursos nuevos.

## Consecuencias

- Los nombres no se traducen, así que los grupos son los mismos en los cinco idiomas.
- El bocadillo del gato va a su lado también en tableta, en todas las salas: encima, tapaba la placa.
- Los últimos recursos, los recursos al azar, las selecciones compartidas y los créditos siguen con el fondo neutro.

## Evidencia

`npm run comprobar` entra por la puerta y comprueba que están todos los recursos una sola vez, que las cifras de los grupos
suman el total, que una letra lleva a su grupo, que la sugerencia del gato abre su ficha y que la puerta del plano está
encendida. A mano, con Playwright: Chromium, Firefox y WebKit, a 1366, 820, 390 y 317 px, y que el bocadillo no tape la placa en
ocho salas a tres anchos de tableta.
