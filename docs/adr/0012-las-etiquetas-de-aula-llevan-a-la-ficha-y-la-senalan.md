# 12. Las etiquetas de aula llevan a la ficha y la señalan

Fecha: 2026-12-17 · Estado: aceptado

> Qué dirección se comparte desde la ficha, qué pasa al cerrarla y el énfasis al llegar por un enlace: hoy, como dice el ADR 34.

## Contexto

En los resultados del buscador, Juanjo pidió una opción para «ver en su aula» un recurso: que lleve a la clase donde
está y lo resalte para que se vea enseguida. Las etiquetas de color de cada ficha («Asistentes de IA › Currículo y
normativa») ya eran enlaces a su aula y su apartado, pero no buscaban la ficha ni la marcaban, y no se notaba que
llevaran allí.

## Decisión

- **Son las etiquetas las que hacen de «Ver en su aula»**, sin un botón aparte: un recurso puede estar en dos aulas
  (Fèlix está en Asistentes de IA y en Ciencias) y un botón único no sabría a cuál llevar; las etiquetas ya traen una
  por aula. Al pasar por encima dicen «Ver en su aula».
- Cada etiqueta lleva a `#tema/apartado/id` (o `#tema/id` en un aula sin apartados; las fichas sin apartado de un aula
  que los tiene, a `otras`). La página abre el aula, baja hasta la ficha y la deja en el centro de la pantalla. Vale igual en los resultados, en las listas y, dentro de un aula, en las etiquetas de las otras aulas
  («También en»). El enlace se puede compartir.
- **Desde la 1.33.0 ya no hay señal** (ADR 19). La ficha se ve en el centro, con el foco puesto, sin latido ni resto
  apagado. Hasta entonces llevaba un filo de la tinta y un borde ancho del amarillo de la fachada, latía cuatro veces y
  el resto de la página se apagaba mientras tanto. Con la ficha ampliada, un enlace compartido a una ficha (y la
  sugerencia del gato, y un relacionado) la abre ampliada encima del aula, que es más claro que buscar la que late; las
  etiquetas, en cambio, solo llevan a ella, porque quien las pulsa quiere ver en qué aula está, no la misma ficha otra vez.
- El borde amarillo de pasar el ratón por una ficha queda solo para los equipos con ratón: en una pantalla táctil se
  quedaba en la ficha tocada y parecía que había dos señaladas.

## Consecuencias

- Las direcciones antiguas (`#tema/apartado`) siguen llevando al apartado, como antes.
- Una ficha que ya no está en esa aula deja el enlace en el aula o el apartado, sin error.

## Validación

`npm run comprobar` pulsa una etiqueta dentro de un aula y comprueba que la ficha queda a la vista y sin ampliar, en
Chromium, Firefox y WebKit, en escritorio, tableta y móvil, de día y de noche. Con `probar-web`, desde los resultados
de «hector» y de «felix» (sus dos etiquetas), en los tres navegadores, en escritorio y móvil y con los dos temas: la
ficha queda en el centro, señalada, y la señal se quita al pulsar otra cosa. La simulación de móvil de Firefox en
Playwright dice que hay ratón, así que allí aún sale el borde de pasar por encima; Firefox en un móvil de verdad no lo
dice.
