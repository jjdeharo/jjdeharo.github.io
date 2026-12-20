# 28. El gato, Schrödinger, vive en una caja en el vestíbulo

Fecha: 2026-12-20 · Estado: aceptado

## Contexto

Juanjo dijo que el gato de la escuela se llama Schrödinger y preguntó si se debía poner en algún sitio. Se puso en el bocadillo de las
aulas y en un rótulo del tejado (ADR 18 y 15), y pidió también la caja de cartón que se le propuso para el vestíbulo.

## Decisión

- **En el vestíbulo hay una caja de cartón abierta con su nombre escrito a mano**, junto a la puerta verde, o a la izquierda donde no hay
  puerta (tableta y móvil). Está en `dibujos/caja.mjs`. Las letras son trazos, no texto, para que se vean igual en todos los aparatos.
- **El gato vive en ella y allí no entra por la puerta**, porque serían dos gatos. Primero se le ven solo las orejas; después se asoma y
  sugiere un recurso de toda la escuela, como antes (ADR 24). Al pulsarlo se esconde y vuelve a asomarse con otro.
- **La broma no se explica** en ningún texto: quien no conozca al gato de Schrödinger ve un gato en su caja.
- Con el movimiento reducido, sale ya asomado. Para los lectores de pantalla es el mismo botón que en las aulas.

## Alternativas descartadas

- **Una caja con orejas, de adorno, y el gato entrando como siempre**: dos gatos en la misma sala.
- **Que salga de la caja y ande por el vestíbulo**: en el móvil no cabe, y a 317 px de ancho ni siquiera salía.

## Validación

`npm run comprobar` mira que en el vestíbulo esté en la caja, se asome, sugiera y cambie de sugerencia al pulsarlo. A mano, con
Playwright: Chromium, Firefox y WebKit, a 1366, 820, 390 y 317 px, con los dos temas y en los cinco idiomas.
