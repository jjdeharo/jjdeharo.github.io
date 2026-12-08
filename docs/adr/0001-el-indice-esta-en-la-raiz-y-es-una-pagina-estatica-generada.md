# 1. El índice está en la raíz de jjdeharo.github.io y es una página estática generada

Fecha: 2026-12-07 · Estado: aceptado

## Contexto

Las aplicaciones están repartidas entre bilateria.org, la cuenta jjdeharo y más de
veinte organizaciones de GitHub. No había ningún sitio donde verlas todas.

## Decisión

El índice es la portada de `https://jjdeharo.github.io/`. Un programa
(`herramientas/construir.mjs`) monta `index.html` con todas las fichas ya escritas;
en el navegador solo se filtran y se ordenan. La vista va en la dirección (`#mates`,
`#buscar=grupos`), para poder compartirla.

## Alternativas descartadas

- **bilateria.org**: las aplicaciones se están pasando de allí a GitHub.
- **Enlazar el repositorio de Vibe Coding Educativo filtrado por autor**: reúne las
  de toda la comunidad, sus temas no se ajustan a estas y faltan unas cuarenta.
- **Pedir los datos a Vibe Coding Educativo al abrir la página**: dependería de otro
  sitio en cada visita, y sin JavaScript no se vería nada.

## Consecuencias

La página funciona sin servidor y sin terceros. A cambio, hay que montarla cada vez
que cambia algo, de lo que se ocupa una tarea de GitHub (ADR 3). Las redirecciones
antiguas de `meteo-local` siguen en este repositorio.
