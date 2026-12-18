# 10. Los asistentes de IA tienen su propia aula, en el hueco de la escalera

Fecha: 2026-12-17 · Estado: aceptado

## Contexto

Juanjo tenía unos cuarenta asistentes educativos como GPT de ChatGPT, algunos también como Gems de Gemini, y
varios cuadernos de Gemini Notebook (antes NotebookLM). OpenAI retiró los GPT el 11-12-2026 y Google retira los
Gems de las cuentas personales el 17-12-2026. Los que se usaban de verdad pasaron a cuadernos públicos de Gemini
Notebook. Hasta ahora solo se encontraban en su catálogo propio (edugpt.tiddlyhost.com), y Juanjo pidió una
sección de IES Bilateria con todos esos cuadernos: los que antes eran GPT y los que siempre han sido cuadernos.

Son 27, una cifra parecida a la del aula entera de Inteligencia artificial. El edificio tenía las doce aulas
llenas, en tres plantas calculadas para caber justas en la pantalla. En la columna central, más estrecha, había
tres huecos de la escalera: «Nuevos», «Al azar» y la puerta, «Todo».

## Decisión

- **Un aula propia, «Asistentes de IA»**, en el hueco de «Al azar». Juanjo indicó que los huecos centrales de
  la escalera eran de relleno. Se elige el de en medio porque está en la misma planta que el aula de Inteligencia
  artificial, y porque «Nuevos» lleva a «Últimos recursos», que sí se usa. «Al azar» deja de estar en la
  portada; su dirección (`#azar`) sigue funcionando.
- **La columna central pasa de 0,375 a 0,5 veces el ancho de un aula**, para que quepa el rótulo. En escritorio
  el rótulo va en dos o tres líneas («Asistentes / de IA / 27») y el dibujo ocupa lo que queda. El dibujo mide
  400 × 250, como las demás aulas, y en el hueco se recorta por los lados: lo principal (la asistente, su
  cuaderno y la conversación) va entre x = 110 y x = 290. En tableta y móvil, y dentro del aula, se ve entero y
  es un aula como las demás.
- **Qué entra**: los cuadernos públicos de Juanjo que funcionan como asistente. Quedan fuera los cuadernos de
  conversaciones de los grupos de Telegram (ChatGPT-IA-edu, Vibe Coding Educativo y EduMedia-IAG), que se
  eliminarán y a los que sustituye el Bot de IA Educativa; los GPT sin cuaderno propio (Hèrcules, Iván, Júlia y
  Laura, que remiten a Olívia y a Nicolau), y los cuadernos privados o de prueba.
- **Cuatro apartados**: Preparar y dar clase, Currículo y normativa, Materias y Consulta. Los de una materia
  salen también en su aula (Nicolau y Pau en Matemáticas, Olívia y Fèlix en Ciencias).
- **Cada ficha abre el cuaderno** y lleva la marca «Gemini Notebook · cuenta de Google» (`"cuaderno": true` en el
  catálogo), para que se sepa antes de abrirla que hay que entrar con una cuenta. Si el asistente trabaja en
  catalán, la frase lo dice, como en los apuntes.
- **La imagen es un retrato dibujado**, porque Gemini Notebook no deja hacer una captura sin cuenta:
  `herramientas/retratos.mjs` dibuja a cada asistente con las piezas de las personas de las aulas, señalando una
  pizarra con lo suyo; los que no tienen nombre de persona son un portátil con cara. La persona va a la izquierda,
  porque arriba a la derecha está el recuadro de quien llama: el retrato sale en una videollamada (ADR 20).
- **Sin fecha de alta**: no salen en «Nuevos», para que 27 de golpe no echen de la lista a lo demás.

## Alternativas descartadas

- **Un apartado dentro del aula de Inteligencia artificial**: no pide dibujo ni toca el edificio, pero esa aula
  pasaba de 31 a 58 recursos y los asistentes no se verían desde la portada.
- **Una planta más o un anexo**: las aulas se verían más pequeñas, o el anexo quitaría sitio a la casa o al
  quiosco, y había que rehacer el edificio en todos los tamaños de pantalla.
- **El hueco de «Nuevos»**: está en otra planta que el aula de Inteligencia artificial, y su lista sí se usa.
- **Un trozo del dibujo del aula como imagen de cada ficha**, como las aplicaciones de Gemini: saldría igual en
  las 27 y no distinguiría ninguna.

## Consecuencias

- Un tema nuevo sigue pidiendo un dibujo y un hueco. El último, el de «Nuevos», lo ocupa desde el 17-12-2026 «Otros
  proyectos» ([ADR 14](0014-otros-proyectos-entra-en-el-instituto-y-su-sitio-lo-ocupa-una-valla.md)), y a «Últimos recursos» se llega desde la valla.
- Un asistente nuevo es una ficha con `"cuaderno": true` y un tema `asistentes:…`; su retrato se añade en
  `herramientas/retratos.mjs` (su icono y sus rasgos) y se hace con `node herramientas/retratos.mjs ID`.
- Si un cuaderno se borra o deja de ser público, su ficha se quita a mano: la tarea automática no lo detecta.

## Evidencia

El 17-12-2026, con la herramienta `notebooklm` y la sesión de Juanjo: los 27 cuadernos existen, son suyos y son
públicos (`notebooklm share status`).

## Validación

`npm run comprobar` pasa (Chromium y Firefox, cinco idiomas, claro y oscuro, cortes en ventanas de 360 a 1920
de ancho). Con `probar-web` en Chromium, Firefox y WebKit, en escritorio, tableta y móvil: la portada cabe en
pantalla como antes, el rótulo del aula estrecha se lee en los cinco idiomas, el aula por dentro muestra los
cuatro apartados y el buscador encuentra los asistentes con «gpt».
