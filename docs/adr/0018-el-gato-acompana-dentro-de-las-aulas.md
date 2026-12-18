# 18. El gato acompaña dentro de las aulas y sugiere un recurso

Fecha: 2026-12-18 · Estado: aceptado

## Contexto

Juanjo pidió que el gato del tejado acompañara a quien visita en todas las aulas y que se moviera como en la fachada, y
que, si se le daba alguna función, mejor.

## Decisión

- Al entrar en un aula, el gato sale por la puerta del aula (en tableta y móvil, donde no hay puerta, entra por la
  izquierda) y anda por el suelo de la escena, en 2,2 segundos como mucho (Juanjo lo vio tardar demasiado al cruzar
  pantallas anchas), hasta un sitio libre, entre la puerta y el dibujo, para no ponerse
  delante de los personajes ni de la puerta. Es el mismo dibujo que el del tejado (`gato` en `dibujos/exterior.mjs`),
  copiado de él, con las mismas posturas.
- **Su función: sugiere un recurso.** En cuanto se sienta al entrar, un bocadillo sugiere un recurso del aula. Juanjo
  pidió algo más útil que el azar; sugiere, por este orden:
  1. lo que ha llegado al aula en el último mes (por su fecha de alta) y no se ha abierto, empezando por lo más nuevo:
     «Nuevo en esta aula:»;
  2. si no hay nada nuevo, un recurso del aula que no se haya abierto nunca, al azar: «¿Has probado esto?»;
  3. si ya se ha abierto toda el aula, cualquiera: «Ya has abierto toda el aula. ¿Repites?».

  Nunca repite el mismo dos veces seguidas si hay otro. Para saber qué se ha abierto, la página apunta cada recurso que se
  abre desde su ficha (`localStorage`, `bilateria-abiertos`, con el día): queda solo en ese navegador, no se envía a
  ningún sitio y cada uno se olvida a los 13 meses, como lo demás que se guarda (ADR 13). Lo dice el párrafo de
  privacidad de los créditos, en los cinco idiomas. El enlace lleva a su ficha, señalada como las
  etiquetas de aula (ADR 12), sin volver a pintar el aula, y deja la dirección de la ficha para compartirla. El bocadillo
  se queda hasta que se pulsa el enlace o el gato; al pulsar el gato, cambia de sitio y sugiere otro.
- De vez en cuando (cada 40 a 80 segundos, si la pestaña está a la vista) cambia de sitio por su cuenta; el bocadillo se
  esconde mientras anda y vuelve con la misma sugerencia.
- Es un botón, con su nombre para los lectores de pantalla («El gato te sugiere un recurso de esta aula»), y el bocadillo
  se anuncia (`aria-live`).
- Un halo claro lo separa de las paredes y los suelos oscuros (Participar en directo, de noche).
- **En la Biblioteca no entra**: el dibujo ya tiene un gato durmiendo bajo la mesa.
- Si el equipo pide menos animaciones, aparece ya sentado y cambia de sitio sin andar.
- En el aula no recuerda dónde se quedó: cada vez entra por la puerta. El del tejado sigue con su sitio guardado.

## Alternativas descartadas

- **Que se pusiera delante del dibujo**: tapaba a los personajes.
- **Sugerir lo más abierto por otras personas**: esas cifras están en el contador del hosting, protegido con
  contraseña; habría que sacarlas al construir la página, y es mucho montaje para poca mejora.
- **Que fuera a cualquier aula al azar**: el plano ya lleva a las demás; sugerir un recurso de la misma aula ayuda a
  descubrir lo que hay en ella.

## Evidencia

`npm run comprobar` entra en Matemáticas, espera a que el gato se siente, lo pulsa, sigue la sugerencia y comprueba que
la ficha queda señalada, que la dirección acaba en su `id` y que sigue habiendo un solo gato; y que en la Biblioteca no
hay gato. A mano, con Playwright: Chrome a 1366 px, Firefox a 1912 px de noche y Safari en un móvil de 390 px.
