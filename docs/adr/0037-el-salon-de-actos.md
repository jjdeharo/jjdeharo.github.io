# 37. El salón de actos, para ver los vídeos en la escuela

Fecha: 2026-12-25 · Estado: aceptado

## Contexto

Juanjo pidió «una sala de vídeo» en la escuela, «como en un salón de actos», donde elegir sus vídeos de biología publicados en YouTube y
verlos allí mismo. Después añadió que irán aumentando y que se tienen que poder elegir por temas. Al decidirlo eran siete, cada uno en
castellano y en catalán, cuadrados (1080 × 1080) y de entre 4 y 13 minutos.

## Decisión

- El salón es **un aula más** (`salon`), y cada vídeo, un recurso del catálogo con `tipo: "video"`: sale en el buscador, en «Todo», en el
  plano y en las páginas para buscadores. Su ficha no se amplía: lleva al salón.
- En la fachada está en el **sótano, bajo tierra**: la hierba pasa por delante de la escuela, que se apoya en ella con un zócalo, y debajo se ve la tierra
  cortada, con el salón, más estrecho que el edificio, y la escalera por la que se baja, con su cartel fuera, bajo la valla de novedades. Las aulas no encogen. En tableta y en móvil, donde el quiosco va debajo del
  edificio, es la planta de abajo.
- Por dentro no lleva la escena de las demás aulas: la sala **es** el reproductor. En el centro, la pantalla con su telón; a un lado, la
  cartelera; al otro, el programa de mano, con los capítulos. Al empezar un vídeo se apagan las luces, y al parar se encienden.
- La **voz** (castellano o catalán) se elige en la cortina del escenario, encima de la pantalla. Estaba en el programa de mano, donde no se veía, y en el móvil quedaba
  debajo del vídeo; lo pidió Juanjo (27-12-2026). Los dos idiomas son dos ondas más anchas de la propia cortina, con la elegida en dorado, para que el vídeo conserve su tamaño y su sitio (idea de Juanjo, el mismo día); la pantalla solo baja con la letra ampliada. En la cartelera no la vería, en el móvil,
  quien llega con el enlace de un vídeo. Con las luces apagadas se atenúa, pero se puede pulsar.
  No lleva rótulo («Voz del vídeo»): con el nombre de los idiomas ya se entiende (Juanjo, 27-12-2026).
- Hasta 1000 px de ancho todo va en una columna: cartelera, pantalla y programa de mano. La cartelera va delante porque lo primero es elegir; lo pidió
  Juanjo para el móvil (26-12-2026; antes empezaba por la pantalla). Con el enlace de un vídeo, la página baja sola hasta la pantalla.
- La **cartelera va por temas**, que son los apartados de `datos/temas.json`, y se abre uno cada vez. El que no tiene vídeos no sale. Cada vídeo
  lleva el suyo en `temas` (`salon:genetica`).
- **Los temas son los bloques del libro de Biología para la PAU** (`llibre-pau-biologia/docs/index.md`), con sus nombres, y los vídeos de cada tema van en el orden del libro, no por fecha: lo pidió Juanjo (2-1-2027; antes los temas eran otros, con uno de «La célula», y los vídeos iban de lo último a lo primero, salvo en Genética).
  El orden de los temas es el de `apartados` en `datos/temas.json`, y el de los vídeos, su `"lugar": 1, 2, 3…`; sin él, `construir.mjs` se para. Si el índice del libro cambia, se cambia aquí. La membrana no tiene tema propio en el libro: va la primera de
  «Biomoléculas y metabolismo», porque está hecha de lípidos y proteínas. Los enlaces antiguos (`#salon/celula/ciclo-celular`), que están en las redes, siguen abriendo su vídeo, porque se busca por su ID; el de una sección que ya no existe lleva al salón. En la pantalla, al entrar sin elegir vídeo, está el último publicado.
- Al final de la cartelera, **«Próximamente»** anuncia los vídeos que se están haciendo (`datos/proximos.json`), sin enlace. Al publicar uno y darle su
  ficha, `construir.mjs` lo quita de ahí y sale en su tema.
- Direcciones: `#salon`, `#salon/genetica` y `#salon/genetica/adn-proteina`. La de un vídeo lo deja listo, sin empezar solo si se llega de fuera.
- **Los reproduce YouTube**, con su reproductor en la pantalla. Lo decidió Juanjo: así, quien quiere pulsa el logotipo y lo sigue viendo allí. La primera
  versión, que no se publicó, usaba archivos propios.
- **No se pide nada a YouTube hasta que se elige un vídeo**: antes, la pantalla enseña su portada, que está en la escuela. Se usa
  `youtube-nocookie.com`, y la privacidad lo dice en los créditos, en los cinco idiomas.
- La sala habla con el reproductor por mensajes (`postMessage`), sin cargar en la página el programa de YouTube. Sirve para marcar el capítulo, saltar a
  otro y apagar las luces.
- Al salir de la sala, el reproductor se quita. Si solo se escondiera, seguiría sonando.
- `herramientas/videos.mjs` saca del proyecto `videos-ciencia` los datos y las portadas.
- Sobre la puerta hay un letrero verde de «Salida», como en los cines, que sigue encendido cuando se apagan las luces. Lo pidió Juanjo (25-12-2026). También pidió que los ojos del gato no se oscurezcan (30-12-2026): se apaga solo su cuerpo.
- La cabecera es el techo de la sala, de un granate más oscuro que la pared, y no el cielo: el salón está en un sótano y la franja clara se llevaba la vista. El sol y la luna son allí un botón como los del idioma y la accesibilidad. En las demás aulas sigue el cielo.

## Alternativas descartadas

- **Archivos propios en otro repositorio**: Google no recibiría nada, pero no se podría seguir viendo en YouTube, y habría que comprimir y alojar cada vídeo.
- **Cargar YouTube al entrar en la sala**: mandaría datos de quien solo mira la cartelera.
- **La librería `iframe_api`**: ejecuta código de Google dentro de la página.
- **El sótano a todo lo ancho, con el marco de la fachada**: parecía una planta más, y que la escuela salía de debajo de la pantalla.
- **Un aula más en una de las plantas**: descuadraba las filas o hacía más pequeñas las demás.

## Riesgos

- Los mensajes del reproductor son los que usa la librería oficial ([documentación](https://developers.google.com/youtube/iframe_api_reference)), pero su formato no
  está documentado. Si cambiara, el vídeo se vería igual, sin apagar las luces ni marcar el capítulo, y el salto a un capítulo volvería a cargarlo en ese punto.
- Safari no deja que el primer vídeo empiece solo: hay que pulsar el botón de YouTube. Los siguientes sí, porque se ponen en el mismo reproductor.

## Consecuencias

- Un vídeo nuevo necesita tres cosas: `node herramientas/videos.mjs ID`, su ficha en `datos/catalogo.json` (con su tema) y su frase en los otros cuatro
  idiomas. `construir.mjs` avisa si hay un vídeo sin ficha.
- Las pruebas automáticas cambian YouTube por una página que contesta como él: comprueban qué se pide y qué hace la sala.
