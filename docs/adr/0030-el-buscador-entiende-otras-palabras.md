# 30. El buscador entiende lo dicho con otras palabras

Fecha: 2026-12-20 · Estado: aceptado

## Contexto

El buscador pedía que todas las palabras estuvieran en la ficha tal cual. «Sorteo» encontraba cuatro aplicaciones y «sortear alumnos»,
ninguna; «unir pdf» tampoco encontraba la extensión que «une y divide archivos PDF». Juanjo aprobó la propuesta el 20-12-2026.

## Decisión

- **Primero, lo de siempre**: las fichas que llevan todas las palabras tal cual. Después, las que lo dicen de otra forma.
- **Las palabras de relleno no cuentan** («hacer», «un», «programa para») si hay alguna más. Van por idioma.
- **Vale la misma raíz** («sorteo», «sortear») **y otra palabra que aquí dice lo mismo** («equipo» y «grupo»). Los sinónimos son una sola
  lista con los cinco idiomas juntos, porque las palabras de búsqueda de las fichas están en castellano: así «sortejar alumnes» las encuentra.
- **Si no hay ninguna, lo más parecido**: hasta seis fichas que cumplen una buena parte de lo buscado, contando más las palabras raras. Van
  aparte, con su rótulo, y no suman en las cifras ni encienden aulas en el plano: no son lo que se pidió.
- **Una palabra de una o dos letras tiene que empezar palabra.** Antes «ia» encontraba «historia» y «biología».
- **Lo que va entre comillas sigue siendo literal** (ADR 7), y en el blog se busca como antes.
- Las palabras están en `recursos/busqueda.js`; las de cada ficha, en `buscar`, en el catálogo, con las que usaría quien no conoce el recurso.

## Alternativas descartadas

- **Buscar por significado con un modelo de lenguaje**: habría que descargar muchos megas o mandar a un servidor lo que se busca (ADR 1).
- **Enseñar siempre lo parecido**: con resultados buenos, estorba.

## Consecuencias

- Al añadir un recurso, se le ponen en `buscar` las palabras corrientes con que se pediría.
- Un sinónimo dudoso hace más daño que uno que falta: solo entran los que un docente usaría igual. Los que tienen otro sentido en las fichas
  («tema», «salida», «sistema») se quitaron.

## Validación

`node herramientas/busquedas.mjs --todo` mide las búsquedas de `herramientas/busquedas.json`: cuántas enseñan un recurso adecuado entre los
cinco primeros. Cien las escribió otro modelo de IA, que solo vio el nombre y la descripción de los recursos, no el buscador ni sus palabras; 94
tienen respuesta en la escuela. La web anterior acertaba 54; esta, a la primera, 89 (84 exactas y 5 entre lo más parecido), y 93 después
de corregir lo que enseñaron los fallos, así que la última cifra ya no es independiente. En gallego, euskera e inglés hay solo ocho búsquedas de cada uno: es una muestra
pequeña. Siguen siendo búsquedas inventadas: la página no guarda lo que se busca, y no se sabe qué escribe la gente de verdad.
`npm run comprobar` falla si se acierta menos del 90 %.
