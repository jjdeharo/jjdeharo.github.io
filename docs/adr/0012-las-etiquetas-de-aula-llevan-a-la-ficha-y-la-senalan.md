# 12. Las etiquetas de aula llevan a la ficha y la señalan

Fecha: 2026-12-17 · Estado: aceptado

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
  que los tiene, a `otras`). La página abre el aula, baja hasta la ficha, la deja en el centro de la pantalla y la
  señala. Vale igual en los resultados, en las listas y, dentro de un aula, en las etiquetas de las otras aulas
  («También en»). El enlace se puede compartir.
- **La señal**: un filo de la tinta y un borde ancho del amarillo de la fachada, el mismo color que marca un apartado
  al saltar a él. Late cuatro veces, creciendo un poco, y mientras late el resto de la página se apaga, para que la vista vaya a
  ella entre tanto como hay en pantalla (con dos latidos no se veía, dijo Juanjo el 17-12-2026); después se queda marcada hasta que se pulsa otra cosa o se cambia de vista; sin latido si el equipo
  pide menos animaciones. Se descartó el color del aula, que se había propuesto, porque es el del fondo de la vista y
  no destaca.
- El borde amarillo de pasar el ratón por una ficha queda solo para los equipos con ratón: en una pantalla táctil se
  quedaba en la ficha tocada y parecía que había dos señaladas.

## Consecuencias

- Las direcciones antiguas (`#tema/apartado`) siguen llevando al apartado, como antes.
- Una ficha que ya no está en esa aula deja el enlace en el aula o el apartado, sin error.

## Validación

`npm run comprobar` pulsa una etiqueta dentro de un aula y comprueba que la ficha queda señalada y a la vista, en
Chromium, Firefox y WebKit, en escritorio, tableta y móvil, de día y de noche. Con `probar-web`, desde los resultados
de «hector» y de «felix» (sus dos etiquetas), en los tres navegadores, en escritorio y móvil y con los dos temas: la
ficha queda en el centro, señalada, y la señal se quita al pulsar otra cosa. La simulación de móvil de Firefox en
Playwright dice que hay ratón, así que allí aún sale el borde de pasar por encima; Firefox en un móvil de verdad no lo
dice.
