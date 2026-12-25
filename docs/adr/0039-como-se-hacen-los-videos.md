# 39. Cómo se hacen los vídeos, con una página para cada uno

Fecha: 2026-12-25 · Estado: aceptado

## Contexto

Los créditos de cinco vídeos dicen «Referencias completas, con sus enlaces, en la descripción del vídeo», pero en la descripción de YouTube solo caben
el primer autor y un enlace: admite 5000 bytes y casi todas están al tope. Lo vio Juanjo el 25-12-2026. Un vídeo publicado no se puede cambiar sin
perder su dirección. El mismo día preguntó si toda la bibliografía se había consultado de verdad, y pidió una página que explicara cómo se hacen los vídeos,
con los modelos, lo destacable de cada uno y su bibliografía.

## Decisión

- **`videos/`** explica el proceso: qué hace cada modelo, los pasos, quién responde del resultado, las fuentes, el equipo y el coste. Parte de un texto que
  Juanjo preparó para contestar a una pregunta en Telegram.
- **`videos/ID/`**, una por vídeo: lo destacable, qué hizo cada modelo y todas las fuentes. La enlazan la descripción de YouTube y, en los vídeos nuevos,
  también los créditos, con la dirección a la vista (lo pidió Juanjo). En los otros idiomas, `videos/ca/` y `videos/ID/ca/`, y lo mismo con `gl`, `eu` y `en`.
- **En el salón de actos**, dos enlaces (los aprobó Juanjo): al pie de la cartelera, la página general; al pie del programa de mano, la del vídeo que está en la pantalla.
  Van a la página en el idioma de la web y se abren aparte, para no cortar el vídeo.
- **Cada artículo dice qué se consultó**: el texto completo, solo el resumen o solo la referencia (`leido` en `datos/fuentes.json`). Una lista larga sin esa
  indicación daría a entender que se han leído todos enteros, y no es así.
- **Son parte de la escuela y se ven como ella** (Juanjo, el 25-12-2026, al ver que tenían otra cabecera: «ha de ser coherente con la escuela, no es una cosa aparte»): llevan
  su cabecera, la franja del salón con «Acciones», su menú de accesibilidad y su pie, con `estilos.css`. La cabecera se saca de `plantilla.html` al construir, para que no se separen. Lo que
  hace cada botón está en `recursos/videos.js`, porque `web.js` necesita la página entera; si cambia allí un menú, se cambia también aquí. `videos.css` tiene solo lo propio.
- Las páginas son estáticas y no abren la escuela: quien llega busca una fuente. Las hace `herramientas/videos-paginas.mjs` desde `construir.mjs`.
- `herramientas/citas.mjs ID` saca las citas de Crossref a partir de los DOI de la ficha de YouTube y no toca las que ya están, para conservar lo corregido a mano.
- **En los cinco idiomas de la escuela**, aunque los vídeos solo estén en castellano y en catalán: al principio se hicieron solo en esos dos y Juanjo lo corrigió («tiene que
  estar como el resto de la web, en todos los idiomas»). Los nombres de los vídeos no se traducen (ADR 9): en gallego, euskera e inglés salen en castellano, con su `lang`.
  `construir.mjs` avisa de lo que falte por traducir. Las traducciones son de Claude Opus 5.6, revisadas por GPT-6.2 Sol; conviene que las mire una persona de cada idioma.

## Evidencia y validación

- Citas de Crossref contrastadas con PubMed el 25-12-2026: había títulos cortados o en mayúsculas y autores que faltaban, corregidos a mano.
- Qué se consultó se comprobó en las sesiones guardadas de los agentes: «texto completo» si en lo que recibieron hay texto del cuerpo del artículo, fuera
  del resumen, o una respuesta sacada de él; «resumen» si recibieron el resumen o lo citan. No bastaba con ver que pidieran el artículo: varias descargas habían
  fallado. «Texto completo» quiere decir que se abrió para buscar en él, no que se leyera de principio a fin. Resultado: 62, 207 y 56, de 325 artículos.
- El de Meselson y Stahl se da como texto completo por la documentación de su vídeo, que da los datos del original.

## Riesgos

- La clasificación se hizo con un programa y puede fallar en algún artículo. Ante la duda se puso el nivel más bajo.
- Las direcciones están en YouTube y en los vídeos: no se pueden cambiar ni borrar.

## Alternativas descartadas

- **Volver a subir los vídeos con otro rótulo**: perderían la dirección y las visitas.
- **Quitar de la lista lo que no se leyó entero**: los créditos en pantalla ya lo citan, y es más claro decirlo.
- **Una sola página con todo**: más de 300 artículos seguidos.
