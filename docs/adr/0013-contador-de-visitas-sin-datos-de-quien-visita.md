# 13. Contador de visitas y de recursos abiertos, sin datos de quien visita

Fecha: 2026-12-17 · Estado: aceptado

## Contexto

IES Bilateria pasa a ser la página principal de Juanjo, y él quiso saber cuántas visitas recibe y qué se
lee, con un contador «similar al del diario» (el del Diario de IA Educativa, su ADR 0033), sin el reparto
por idiomas y con las veces que se abre cada recurso. Preguntó si se podía poner sin avisar en la
privacidad: no. La guía de la AEPD [*Uso de cookies para herramientas de medición de
audiencia*](https://www.aepd.es/guias/guia-cookies-analiticas-externas.pdf) (enero de 2024) exime de
consentimiento la medición que hace el propio editor (anónima, agregada, sin ceder datos a terceros),
pero informando de ello; y el apartado de privacidad decía que la página no se comunicaba con ningún
otro servidor. Se cambió ese párrafo, en los cinco idiomas; no hace falta aviso de cookies.

## Decisión

- **El mismo contador del Diario** (su ADR 0033 explica cada pieza): el navegador lleva la cuenta en
  `localStorage` y a bilateria.org solo llega la suma. Una visita vuelve a contar tras 30 minutos sin
  abrir nada; cada página y cada recurso suman una vez por visita. La cuenta del navegador caduca a los
  13 meses de guardarse y las visitas no la alargan (garantía 2 de la guía); las cifras se guardan 25
  meses, y después queda el total de visitas y páginas de cada año (garantía 3). Sin cookies, IP ni
  identificador.
- **En la página**: la cuenta, en un script de la cabecera de `herramientas/plantilla.html` (claves
  `iesb.visita`, `iesb.desde` e `iesb.nocontar`; el prefijo, porque las otras webs de jjdeharo.github.io
  comparten la memoria del navegador). Solo cuenta en la escuela (la portada y las 70 direcciones de las aulas), ni robots ni
  navegadores automatizados (las pruebas no cuentan). `web.js` dice qué se ve (`contarVista()`, llamada
  desde `cambiar()`, porque el tablón y el Diario cambian la dirección sin `hashchange`) y qué recurso se
  abre: un clic en «Abrir» de la ficha ampliada, en la ficha con Ctrl o la rueda, o al abrir un documento en el lector; no cuando se eligen
  varias. Entre la 1.33.0 (18-12-2026) y la 1.58.1 lo abierto desde la ficha ampliada no se contó, por un error. Un «Relacionado» lleva a la ficha del otro, dentro de la
  página, y cuenta como vista de esa aula (desde el 17-12-2026; antes abría el recurso y contaba como tal).
- **Qué es una página**: su dirección sin el `#` (`/`, `/mates`, `/blog/artículo`), con un título en
  castellano. Desde el 20-12-2026, las aulas llevan también el idioma (`/es/mates`), como su dirección (ADR 26). El tablón, el Diario, «Todo el instituto», los últimos, al azar y los créditos, cada uno la
  suya; el Diario, una sola, sin cada noticia. **Las búsquedas suman todas juntas, sin las palabras**,
  porque lo que se escribe podría ser personal; las selecciones (`#apps=`), igual. Desde la 1.87.0 se suman además las visitas que
  abren algo y las que tienen alguna búsqueda sin resultado ([ADR 44](0044-la-escuela-se-revisa-cada-mes.md)).
- **El servidor** es el hosting de IONOS, como el del Diario: `ionos/estadisticas/` se copia a mano a
  `app/ies-bilateria/` (`https://bilateria.org/app/ies-bilateria/`). `config.php` solo está allí, con el
  usuario de Juanjo (el mismo hash que en el panel del Diario, para que entre con la contraseña que ya
  conoce; se cambia desde el panel). Los días guardan además, por recurso, las aperturas por hora (`r`) y
  su nombre (`n`).
- **El panel**, solo para Juanjo: las cifras y la gráfica del Diario, sin idiomas, y dos tablas del
  periodo elegido, páginas y recursos abiertos (cada recurso lleva a su ficha, `#apps=id`). La primera vez
  que se abre en un navegador, salta a `?nocontar=1&volver=1` de Escuela Bilateria y vuelve, para que ese
  navegador no cuente.

## Consecuencias

- Son visitas, no personas: quien vuelve por la tarde o borra los datos del navegador cuenta otra vez.
- Las cifras empiezan el 17-12-2026.
- Abrir un recurso con el teclado o con el botón central cuenta; con «Abrir en otra pestaña» del menú
  contextual, no (no hay forma de saberlo sin rastrear más).
- Un cambio del panel que dependa de la página se publica después de ella: el salto para no contar
  necesita la página nueva.

## Validación

- Servidor, en el hosting (PHP 8.4): `config.php` sale vacío, `data/` da 403, sin el origen de IES
  Bilateria no se guarda nada y una ruta o un id con caracteres raros se descartan.
- Página servida en local como jjdeharo.github.io, con envíos reales al hosting, en Chromium, Firefox y
  WebKit: la primera vista suma visita y página; la misma aula otra vez, o la portada, nada; un recurso,
  una vez aunque se pulse dos; un «Relacionado», el suyo; el tablón, un artículo y una búsqueda (sin las
  palabras); elegir varias no cuenta; tras 31 minutos, visita nueva; pasados 13 meses se borra la cuenta y
  la visita en curso no vuelve a contar; `?nocontar=1&volver=1` vuelve al panel y deja de contar, y
  `?nocontar=0` lo deshace. Chromium en modo de pruebas se identifica como «HeadlessChrome» y no cuenta,
  como debe: se probó con la identificación de un Chrome normal.
- Panel, con un usuario de prueba que se borró después, en los tres navegadores, en escritorio y móvil,
  con tema claro y oscuro: cifras, gráfica y tablas correctas, sin errores ni desbordamiento. Los datos
  de prueba se borraron.

Desde la 1.32.0, el navegador guarda también la lista de recursos abiertos, solo para que el gato de las aulas no sugiera
los ya conocidos ([ADR 18](0018-el-gato-acompana-dentro-de-las-aulas.md)): no se envía al contador ni a ningún otro sitio.

Desde la 1.59.0 guarda además la página por la que se va en cada documento (`bilateria-lecturas`, [ADR 32](0032-los-documentos-se-leen-en-la-escuela.md)), también
solo en el navegador y con la misma caducidad de 13 meses.
