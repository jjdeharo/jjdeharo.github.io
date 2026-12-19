# 23. Lo buscado sale en la conserjería

Fecha: 2026-12-19 · Estado: aceptado

## Contexto

Dentro de un aula se está dentro de la escuela (ADR 17), pero al buscar se salía de ella: fondo gris, un titular grande y
tres casillas amarillas, sin pared, puerta ni placa. Juanjo pidió que la búsqueda tuviera un aire parecido al resto.

## Decisión

- **Una sala más, la conserjería**, que es donde se pregunta en un colegio dónde está algo. Su dibujo está en
  `dibujos/conserjeria.mjs`: el tablero con las llaves de las aulas, el casillero, el fichero y el conserje en su mostrador.
  No tiene puerta en la fachada: solo se llega buscando.
- **El corcho lleva el resultado**: lo buscado y cuántos hay; si no hay ninguno, la nota dice qué probar. Donde no cabe el
  corcho (1200 px o menos), el título de la franja dice lo mismo; donde cabe, el título queda para los lectores de pantalla.
- **Las casillas** (ADR 7) van en la franja, con el aspecto de los botones de los apartados. En tableta y móvil se quedan
  fijas al desplazarse, y en los móviles van siempre en una fila, con la cifra debajo del nombre.
- **Mientras se escribe, la sala no se rehace**: cambian el corcho, las cifras, las fichas y el plano.
- **El plano del final enseña dónde hay resultados**: las aulas que los tienen, encendidas y con su cifra; las demás,
  apagadas. Un recurso que está en varias aulas cuenta en cada una.
- **El blog, en el letrero del tejado**, como en la fachada, porque los artículos no están en ningún aula: sin él, una
  búsqueda que solo encontraba artículos dejaba el plano entero apagado. Al pulsarlo se abre el tablón con esa búsqueda
  puesta. A petición de Juanjo, el letrero está en el plano de todas las salas; fuera de la búsqueda, sin cifra, abre el tablón.
- **En el móvil, la escena es más baja que en las aulas** (112 px, y 92 px en los más estrechos), para que los resultados
  se vean sin desplazarse.
- **El gato no entra**: sugerir otro recurso a quien busca algo concreto distrae.

## Alternativas descartadas

- **Encoger la escena mientras se escribe en el móvil**: al tocar un resultado se cierra el teclado, la escena crecería y
  el toque caería en otro sitio.
- **Dejar el título también en la franja en pantallas anchas**: repetía lo que dice el corcho.

## Consecuencias

- Los textos nuevos (`conserjeria`, `lo_buscado`, `donde_hay`) están en los cinco idiomas.
- «Todo» tiene también su sala, el vestíbulo (ADR 24). Los últimos recursos, los recursos al azar, las selecciones compartidas y los créditos siguen con el fondo neutro.

## Evidencia

`npm run comprobar` busca «latex» y comprueba que se está en la conserjería, que la escena no se rehace al seguir
escribiendo, que las cifras del corcho y del letrero son las de las fichas y los artículos a la vista, que el letrero abre el
tablón con lo buscado y que al cerrarlo se vuelve a los resultados. A mano, con Playwright: Chromium, Firefox y WebKit, a
1366, 390 y 317 px, con tema claro y oscuro, también en euskera, que tiene los rótulos más largos.
