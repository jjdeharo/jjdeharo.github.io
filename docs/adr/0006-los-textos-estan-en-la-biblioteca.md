# 6. Los textos están en la Biblioteca

Fecha: 2026-12-08 · Estado: aceptado

## Contexto

Las guías, los libros, los apuntes y los artículos de consulta de Juanjo estaban
repartidos entre el blog, Zenodo, TiddlyHost y las webs de otras instituciones. En el
índice solo había algunas guías y los boletines.

## Decisión

El aula «Boletines y guías» pasa a ser la Biblioteca, con siete apartados. Conserva su
`id`, `leer`, para que valgan los enlaces compartidos (ADR 4). Tiene el dibujo de las
estanterías, que era el de «Estudiar y practicar», y esta, uno nuevo.

Entra lo que sigue sirviendo de consulta. Quedan fuera lo que está sin actualizar o ya
tiene sustituto, los artículos que solo presentan una aplicación que ya tiene ficha, las
noticias y la opinión, que están en el blog.

Los textos se añaden a mano en `datos/catalogo.json`, sin `alta`, para que no llenen
«Nuevos». La imagen de los que no tienen página propia que capturar es su cubierta,
entera, en una estantería; si no tienen cubierta, una encuadernación dibujada. Las hace
`herramientas/cubiertas.mjs`.

Como ya no todo son aplicaciones, los rótulos comunes (el buscador, lo que se comparte,
la puerta) hablan de «recursos».

## Alternativas descartadas

- **Un edificio aparte**: pide otro dibujo y separa las guías de lo demás; el instituto
  ya tiene doce aulas y una era de lectura.
- **Copiar solos todos los artículos del blog**: son cientos y muchos ya no están al día.
  Los últimos salen en el tablón (ADR 5), y todos se encuentran con el buscador (ADR 7).

## Consecuencias

Cuando un texto deja de estar al día, hay que quitarlo del catálogo.
