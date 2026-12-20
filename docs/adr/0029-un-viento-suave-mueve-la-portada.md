# 29. Un viento suave mueve el cartel, la bandera y los árboles

Fecha: 2026-12-20 · Estado: aceptado

## Contexto

Juanjo pidió que el cartel «Sobre el autor» se balanceara suavemente con el viento, y dejó abierto que el viento moviera algo más.

## Decisión

- **Un solo viento para todo.** Sopla en dos rachas cada 15 segundos, la segunda más floja, de izquierda a derecha: primero se inclina
  el ciprés, después ondea la bandera de la torre, luego se balancea el cartel y al final se mueven los árboles de la derecha. Entre
  racha y racha hay calma. Que cada cosa se moviera por su cuenta no parecería viento.
- **Suave, pero que se vea**: el cartel se desplaza unos 10 píxeles y se ladea unos 4 grados. Las cadenas se inclinan sin soltarse del
  brazo y la tabla va con ellas. Con el ratón o el foco encima se para, para pulsarlo o leerlo. El ciprés, que es alto y está pegado a
  la pared, se mueve la mitad que los demás árboles, para no echarse encima de las aulas.
- **Solo con CSS** (`@keyframes viento-…` en `estilos.css`). Los pasos salen de una oscilación que se apaga: uno en cada extremo, con
  aceleración suave entre ellos.
- Si el equipo pide menos movimiento, no hay viento.
- **No se añade más movimiento a la portada**: ya se mueven el gato, el cartel luminoso del blog y los ojos de la valla.

## Alternativas descartadas

- **Nubes, hojas o pájaros**: más cosas que miran por la atención de quien viene a buscar un recurso.
- **Un viento más flojo** (1.57.0: el cartel se movía 3 o 4 píxeles y había una racha cada 12 segundos): Juanjo avisó de que casi no se
  veía, solo poniendo mucha atención.
- **Un vaivén continuo**: cansa, y no parece viento sino un péndulo.

## Validación

`npm run comprobar` mira que el cartel tenga su animación y que se quite con el movimiento reducido. A mano, con Playwright: Chromium,
Firefox y WebKit, a 1600, 1280, 820 y 390 px, recorriendo el ciclo entero; nada se sale de la pantalla. En Chromium sin ventana, en la 1.57.0, el trabajo
del hilo principal durante 12 segundos era el mismo con viento y sin él (alrededor del 1 %); el de la tarjeta gráfica no se midió.
