# 36. Nieve en Navidad y fuegos artificiales en Fin de Año

Fecha: 2026-12-24 · Estado: aceptado

## Contexto

Juanjo pidió que el 24 y el 25 de diciembre nevara sobre la escuela y que la nieve se acumulara en las superficies, y que la tarde de Fin de
Año y la mañana de Año Nuevo hubiera fuegos artificiales con un «Feliz 2027».

## Decisión

- **Se encienden y se apagan solas**, con el reloj de quien visita la escuela: nieve, el 24 y el 25 de diciembre enteros; fuegos, desde las
  16:00 del 31 hasta las 14:00 del 1, también durante la noche. Las horas las eligió el agente. El año del saludo se calcula, así que
  **se repiten cada año** si no se quitan; también es una elección del agente.
- `recursos/fiestas.js` solo se descarga esos días. `?fiesta=nieve` y `?fiesta=ano` las enseñan cualquier otro.
- **La nieve se posa donde caen los copos**: el tejado, los carteles, la valla, la prensa, el buzón, los árboles, la torre y el suelo. En los dibujos, el
  perfil se saca del propio dibujo; en lo empinado cuaja menos. Al abrir ya hay un poco y crece hasta un tope que no tapa ningún texto.
- **Mientras nieva no sopla el viento** (ADR 29): lo posado se quedaría en el aire.
- Los fuegos van por detrás de la escuela. El saludo es texto, en los cinco idiomas, y va en la cabecera, entre el título y el buscador, para no
  bajar la escuela; en tabletas y móviles, donde no cabe, en su propia línea (25-12-2026, lo pidió Juanjo).
- **Los fuegos suenan** (25-12-2026, lo pidió Juanjo) con grabaciones reales de Freesound, todas CC0, seguidas en `recursos/sonidos/fuegos.mp3`; dónde
  empieza cada una está en `fiestas.js`. El estallido llega algo después que la luz y, cuanto más lejos, más flojo y más sordo.
- **El sonido se pone con un botón**, y hasta entonces no se descarga: los navegadores no dejan sonar sin una pulsación, y en una clase sería un
  sobresalto. Se calla al entrar en un aula o cambiar de pestaña. Con menos movimiento no hay botón, porque los fuegos están quietos.
- Nada de esto recibe clics ni lo leen los lectores de pantalla, salvo el saludo y su botón. Dentro de las aulas no sale.
- **Con menos movimiento** (ADR 35), la nieve ya está posada y no caen copos, y los fuegos están quietos.
- Las pruebas automáticas ven la página de siempre si no piden la fiesta, para que no fallen solo esos días.

## Alternativas descartadas

- **Copos con CSS**: no pueden acumularse.
- **Sonido sintetizado**: menos creíble que una grabación.
- **Publicar y retirar a mano**: dependería de que alguien estuviera pendiente en Navidad.
