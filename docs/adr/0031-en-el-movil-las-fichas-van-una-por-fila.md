# 31. En el móvil, las fichas van una por fila

Fecha: 2026-12-20 · Estado: aceptado

## Contexto

En un móvil de 390 px, el aula de Matemáticas, con 47 recursos en dos columnas, medía doce pantallas. Cada ficha llevaba la imagen, la
frase partida en muchas líneas, los relacionados y las otras aulas donde está. Dentro de un aula, además, el buscador medía 126 px y no se
leía lo que se escribía.

## Decisión

- **Una ficha por fila** hasta 640 px, con el objeto a la izquierda y el nombre y la frase a la derecha.
- **Los relacionados (ADR 11) y «También en» no salen en la ficha pequeña del móvil**: están en la ampliada (ADR 19), a un toque. En los
  resultados de una búsqueda sí se dice en qué aula está cada recurso, porque ahí no se sabe.
- **La Biblioteca sigue en dos columnas**: en los libros y las guías importa la portada.
- **Al buscar desde dentro de la escuela, el buscador ocupa toda la fila**: se esconden el nombre, el idioma y el sol mientras se escribe y
  mientras están los resultados. Queda el icono, que lleva a la portada.

## Alternativas descartadas

- **Dos columnas sin los extras**: Matemáticas bajaba solo a diez pantallas. Juanjo eligió una por fila al ver las dos.

## Validación

Playwright, Chromium y WebKit, 390 × 844: Matemáticas, de 12,1 pantallas a 7,6; Inteligencia artificial, de 6,9 a 4,2; Organizar y
evaluar, de 5,1 a 3,3. El buscador, de 126 a 314 px. Nada se sale de la pantalla. `npm run comprobar` mira las filas, la Biblioteca y el buscador.
