# 14. «Otros proyectos» entra en el instituto y su sitio lo ocupa una valla con las novedades

Fecha: 2026-12-17 · Estado: aceptado

## Contexto

Lo que no es de clase (la estación del tiempo, el barrio, las recetas y el pueblo de agentes de IA) estaba en una casa
junto al instituto, «Fuera de clase». Juanjo pidió pasarla dentro del instituto con otro nombre y poner en su sitio
una valla publicitaria, al estilo de la de *El gran Gatsby* «si queda bien y no desentona», que muestre lo que él diga
durante un tiempo y, si no dice nada, las últimas novedades.

## Decisión

- **El aula**, en el hueco estrecho de arriba de la columna central, donde estaba «Nuevos»: con cuatro recursos cabe
  bien, y la columna queda con «Otros proyectos», los asistentes y la puerta. El nombre lo eligió Juanjo entre varios;
  descartó «Recreo» («suena a juegos») y «Azotea». El `id` sigue siendo `casa`, porque está en los enlaces compartidos
  (ADR 4). El dibujo, nuevo y pensado para el hueco estrecho (lo principal entre x = 110 y 290): la ventana con el
  termómetro, el plano del barrio, quien cocina con el recetario y un robot del pueblo de agentes.
- **La valla**, donde estaba la casa, sobre dos postes: arriba, unos ojos azules tras unas gafas amarillas redondas
  sobre fondo oscuro, que recuerdan el cartel del doctor Eckleburg de la novela, dibujados con el trazo plano del resto
  de la página; debajo, el aviso. Encima, dos focos: de día, apagados; de noche (tema oscuro), encendidos, y el cartel
  se ve iluminado, claro y con la luz cayendo desde arriba, como una valla de verdad (pedido por Juanjo el mismo día). El rótulo «Novedades» lleva a «Últimos
  recursos», que se quedaba sin entrada.
- Entre la valla y la pared, un ciprés, por detrás del borde de la valla. Llega casi hasta el tejado y tiene cuerpo, como
  uno de verdad junto a un edificio de tres plantas, con el contorno irregular del follaje, la luz por la derecha y unas
  vetas oscuras (Juanjo lo pidió el mismo día, primero más alto que la valla y después «el doble de alto… que quede
  realista»). En pantallas estrechas, donde la valla sube encima del instituto, no sale.
- **Qué muestra**: los avisos de Juanjo de `datos/valla.json`, cada uno con su texto en los cinco idiomas (los traduce
  el agente), su enlace y su fecha final (inclusive; si no la dice, una semana). Mientras haya avisos vigentes, se alternan con las
  novedades, uno y una, de modo que sus avisos ocupan la mitad del tiempo (si hay varios, se reparten esa mitad; lo pidió
  Juanjo el mismo día, al poner el primero, para que la valla no se quedara una semana con un solo cartel). Sin avisos,
  solo pasan las novedades: el último artículo del blog, el primero desde el 18-12-2026 (iba el último, y en una visita corta
  no llegaba a verse), y los cinco últimos recursos con fecha de alta, que llevan a su ficha en su aula y la señalan (ADR 12). La tarea diaria rehace la página, así que las novedades se ponen al día solas.
- **Caducan en el navegador**: web.js compara la fecha con la del día, así que un aviso deja de salir sin publicar nada.
- **Cómo cambia**: un aviso cada 6 a 9 segundos, con un fundido corto; se para con el ratón encima o el foco dentro, con la
  pestaña oculta y si el sistema pide menos animaciones. Sin JavaScript se ve el primero.
- **Los ojos parpadean** (18-12-2026, pedido por Juanjo, «de vez en cuando de forma realista»), y el aviso cambia mientras
  están cerrados: hacerlos coincidir también es idea suya. Para que no se note un ritmo de reloj, entre aviso y aviso pasan
  de 6 a 9 segundos, al azar; en la mitad de ellos hay además un parpadeo suelto, y uno de cada ocho es doble. Los dos ojos
  a la vez: 90 ms para cerrarse, 45 cerrados y 190 para abrirse. Baja el párpado de arriba, siguiendo la curva del ojo, y
  el de abajo sube apenas; cerrado queda la línea de las pestañas. Son de un azul más claro que el fondo, porque del mismo
  color parecía que el ojo desaparecía. Con el ratón encima, el aviso se queda quieto y los ojos siguen. Quietos del todo
  si la valla no está a la vista, con la pestaña oculta o con menos animaciones. El trazado se calcula en `web.js`, porque
  Safari no anima el de un SVG con CSS.
- **En tableta y móvil**, a lo ancho y encima del edificio, con los ojos a un lado y el aviso al otro, sin postes, para
  que se vea sin bajar.

## Alternativas descartadas

- **Mantener «Nuevos» en la escalera y meter el aula en otro sitio**: no queda ningún otro hueco.
- **Mencionar la novela en la propia valla**: Juanjo no quiere textos de derechos en ella. El dibujo es propio y solo
  se inspira en cómo describe la novela el cartel (de dominio público).

## Consecuencias

- El edificio ya no tiene huecos libres: un tema nuevo pediría rehacer la distribución.
- Al poner un aviso en la valla hay que traducirlo; si falta un idioma, sale en castellano.

## Validación

Chromium, Firefox y WebKit, en escritorio, tableta y móvil, con tema claro y oscuro (capturas revisadas). Con dos avisos
de prueba y el reloj simulado: el día 17 salen los dos y no las novedades; a los 6 segundos, el intervalo que tenía entonces, cambia; con el ratón encima
no; en catalán sale la traducción y el que no la tiene, en castellano; el día 19 queda solo el segundo, y el 21 vuelven
las novedades. Pulsar la de un recurso lleva a su aula y lo señala. Los avisos de prueba se quitaron.
