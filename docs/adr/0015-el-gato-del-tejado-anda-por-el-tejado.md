# 15. El gato del tejado anda por el tejado

Fecha: 2026-12-17 · Estado: aceptado

## Contexto

El gato estaba dibujado sentado junto a la antena, dentro del mismo dibujo. Juanjo pidió que, al pulsarlo, caminara
hasta otro punto, como el mochuelo de Vilamussol, que vuela a otra percha y recuerda dónde se quedó; que lo hiciera
solo por el tejado, y que de vez en cuando caminara también por su cuenta.

## Decisión

- El gato es una pieza aparte (`gato` en `dibujos/gato.mjs`), un SVG con dos posturas: sentado, de frente y con la
  cola aparte, y andando, de perfil, con las cuatro patas por separado. La antena se queda sin él.
- Al pulsarlo, y por su cuenta cada 50 a 100 segundos si la pestaña está a la vista, anda a 70 px por segundo hasta otro
  sitio del tejado, al menos a 40 px del anterior (si el hueco libre es más estrecho, como a 820 px, a cualquier otro sitio
  libre); al llegar se sienta y mueve la cola tres veces. Mira hacia donde va.
- Solo se para donde no tiene encima un cartel (el del blog, el de los grupos) ni el campanario. Se calcula en el
  navegador, en cada pantalla, con la posición real de esos elementos y en pasos del 1 % del tejado, porque su sitio
  cambia con el ancho (con pasos del 2 %, a 1001 px el único hueco caía entre dos). Si pasa por debajo de un cartel
  mientras anda, queda detrás de él. La antena va por delante del gato: si se sienta junto a ella, el mástil pasa por
  delante y no la tapa (impedirle sentarse allí le dejaba a 1366 px solo unos 30 px para moverse). Si al cambiar el
  ancho de la ventana algo le queda encima, pasa al sitio libre más cercano.
- La primera vez, sin sitio guardado, se sienta a la izquierda de la antena, donde lo pone la hoja de estilos, y no se
  ve hasta que `web.js` lo coloca, para que no aparezca un momento en un sitio y salte a otro. En los móviles de menos de
  381 px es algo más pequeño, y por debajo de 360 px no cabe entre los carteles y no sale.
- Al volver a la escuela desde dentro, sale de dentro de la torre de la campana y se sienta a su lado, a la izquierda o a la
  derecha al azar (18-12-2026, pedido por Juanjo, que descartó que saliera de detrás). Sale ya andando, por detrás de la
  campana y por delante de la pared. Para eso la torre son dos piezas, y entre ellas va el gato: detrás, la torre; delante,
  la campana y la jamba del lado contrario, que lo tapa mientras sale de dentro. El fondo del hueco es claro: sobre el azul
  oscuro que tenía, el gato no se distinguía. Si un cartel tapa uno de los lados, como a 1100 px, va al otro. Vale
  para la puerta del aula, para «Todas las aulas» y para el nombre de la escuela en la cabecera (20-12-2026; antes, solo para la
  puerta, y a Juanjo le extrañó). Con el botón de atrás del navegador, el gato sigue donde estaba.
- Con el ratón encima, mientras está sentado, mueve la cola y un rótulo dice su nombre, Schrödinger (ADR 18). El rótulo queda por
  encima de los carteles, para que se lea entero.
- Se sienta y se levanta poco a poco (19-12-2026; a Juanjo el cambio le parecía muy brusco). Al llegar afloja el paso, baja la
  parte de atrás de perfil y después se vuelve hacia quien mira, en unas ocho décimas; al levantarse, lo mismo al revés y más
  deprisa, y si va hacia el otro lado, antes vuelve la cabeza y pasa la cola. Cada pieza del dibujo de perfil lleva en `data-p`
  sus cuatro posturas, con los mismos puntos (`dibujos/gato.mjs`), y `web.js` calcula las intermedias (`cambiaPostura`). No se
  hace con la propiedad `d` de CSS porque no está en todos los navegadores. La última postura es igual que el dibujo sentado,
  que se refleja para mirar hacia donde iba, y así no se nota el cambio de uno a otro. Vale también para el de las aulas.
- De perfil tiene hocico, cuello y nariz: antes la cabeza era un círculo y a Juanjo la cara le parecía muy chata.
- Sentado, parpadea de vez en cuando (19-12-2026, pedido por Juanjo): cinco veces en 23 segundos, a intervalos desiguales de
  4 a 7 segundos y una de ellas doble, para que no parezca un intermitente. Es solo CSS (`parpadeo`) y vale también para el de las aulas.
- Se recuerda dónde se quedó (`localStorage`, `bilateria-gato`, solo en el navegador de quien visita; no sale de él). Si
  ese sitio no está libre en la pantalla de ahora, se sienta en el libre más cercano.
- Si el equipo pide menos animaciones, aparece directamente en el sitio nuevo, sin andar, mover la cola ni parpadear.
- No salta fuera del tejado (a la valla o al quiosco): la altura es demasiada para que resulte creíble.
- Dentro de las aulas acompaña un gato igual, que entra por la puerta del aula y sugiere recursos ([ADR 18](0018-el-gato-acompana-dentro-de-las-aulas.md)).

## Alternativas descartadas

- **Sitios fijos en %**: con el ancho de la pantalla cambian los carteles y el gato acababa delante del de los grupos.
- **Dejarlo delante de los carteles al pasar**: los tapaba.

## Consecuencias

Si se añade algo encima del tejado, hay que sumarlo a lo que el gato evita (`libres()` en `web.js`).

## Evidencia

`npm run comprobar` pulsa el gato y comprueba que anda, que se sienta al llegar y que se guarda su sitio. A mano, con
Playwright, a 320, 340, 360, 390, 412, 820, 1001, 1050, 1100, 1366 y 1920 px: a 1100 px solo queda libre el hueco entre el cartel del blog y el campanario, y
el gato se mueve dentro de él.
