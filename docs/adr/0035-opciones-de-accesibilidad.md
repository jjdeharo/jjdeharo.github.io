# 35. Opciones de accesibilidad: tamaño del texto, espacio y movimiento

Fecha: 2026-12-23 · Estado: aceptado

## Contexto

Juanjo pidió «opciones de accesibilidad como el tamaño del texto de la web, algo parecido a lo del diario». El Diario de IA Educativa tiene
un botón «AA» con cuatro tamaños, que agrandan el contenido y no la cabecera. La escuela ya se ampliaba con el zoom del navegador, pero mucha
gente no lo conoce, y su movimiento (viento, letrero luminoso, ojos de la valla, gato) solo se paraba desde los ajustes del sistema. La
WCAG 2.2.2 pide poder parar en la página lo que se mueve solo más de cinco segundos.

## Decisión

- **Un botón en la cabecera**, junto al del idioma, con la figura de accesibilidad de Lucide (`person-standing`) y no «AA», porque abre algo más que
  el tamaño. Está también en la barra de los artículos y de las noticias, que tapan la cabecera. Usa el menú de la página, que no se
  cierra al elegir, para ver el efecto y combinar opciones.
- **Tamaño del texto**: normal, grande, más grande y muy grande (×1, ×1,15, ×1,3 y ×1,5), como en el Diario. Los títulos de 1,4 rem o más crecen un
  tercio. Las cabeceras no cambian. Lo dibujado (la portada y la escena de cada aula) crece como mucho un 15 %, que es lo que cabe en
  los rótulos; si no creciera nada, el botón parecería no funcionar en la portada.
- **Más espacio en el texto**: entre líneas, palabras y letras, en lo que se lee.
- **Sin movimiento**: lo mismo que si lo pide el sistema. Si el sistema ya lo pide, la opción no sale.
- Se guarda en el navegador (`bilateria-accesible`), solo lo que no es lo normal, y se aplica antes de pintar. No caduca a los 13 meses, como lo
  demás: es un ajuste de quien lee. El párrafo de privacidad lo dice.

El agente eligió añadir el espacio y el movimiento a lo pedido, y la figura en vez de «AA».

## Alternativas

- **Agrandar la raíz (`html`)**: al 150 %, los letreros y los nombres de las aulas se cortan en la portada (probado a 1366, 390 y 317 px).
- **`zoom`**: agranda también las imágenes y los botones, y no cambia los puntos de corte del móvil.
- **Más opciones** (otra letra, contraste): la letra ya es Lexend, pensada para leer mejor, y el contraste cumple lo que mira axe en los dos temas.

## Consecuencias

- Un `font-size` nuevo en `rem` va multiplicado por `var(--tam)` o `var(--tam-t)`; si no, no crece.
- El programa mira `CALMA.matches`, que une lo del sistema y lo elegido aquí.
- Los móviles de menos de 370 px muestran dentro de las aulas solo el dibujo de la escuela, sin el nombre, y la flecha de volver sin rótulo.
- Un EPUB se abre en el lector (ADR 33) con el tamaño elegido aquí. Dentro se puede cambiar con sus botones, y ese es el que se recuerda para
  ese libro mientras no se elija otro tamaño en la escuela: manda lo último que se eligió. Un PDF se abre siempre entero, porque ampliarlo obliga a
  moverse por la página. Lo pidió Juanjo el mismo día, a propuesta del agente. Se hace desde `web.js`, con el `estado` que ya admite el lector.

## Comprobación

Catorce vistas a 1366, 820, 390, 360 y 317 px, con el texto normal y muy grande, y `npm run comprobar`, que mira el tamaño, que se recuerde, que nada se
salga, que el movimiento se pare y que al volver a lo normal no quede nada guardado.
