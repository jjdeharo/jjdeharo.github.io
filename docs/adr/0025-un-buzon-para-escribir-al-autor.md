# 25. Un buzón para escribir al autor, que llega a Telegram

Fecha: 2026-12-19 · Estado: aceptado

## Contexto

Desde la escuela no había forma de escribir a Juanjo: «Sobre el autor» va sin correo a propósito (ADR 16). Preguntó
si haría falta «un libro de visitas o buzón de sugerencias» y cómo llamarlo.

## Decisión

- **Se llama «Buzón»**, sin más: sirve también para avisar de un fallo, preguntar o saludar. En gallego, «Correo» en
  el rótulo y «caixa do correo» en el texto, porque el diccionario de la RAG no recoge «buzón»; en euskera, «postontzia».
- **Es privado**: lo escrito le llega a Juanjo y no se publica.
- **En el dibujo** (`dibujos/buzon.mjs`), un buzón amarillo de pie, con una carta que asoma. En escritorio está en el
  césped, por delante del borde de la escuela y del quiosco: es el único sitio a ras de suelo donde cabe sin tapar un
  aula ni el periódico, porque la pared de la puerta mide unos 90 px. En tableta está junto a la puerta, y en el móvil,
  en el hueco de al lado, bajo el cartel del autor.
- **Tiene aspecto de carta** (desde la 1.47.0; Juanjo pidió «más el aspecto de carta», quizás con sobre o sello, y dejó la
  forma al agente): una hoja pautada con el membrete de la escuela y la fecha, metida en un sobre de correo aéreo. El
  contacto es el remite del sobre, que lleva un sello con la escuela y el gato. Al enviarla, la hoja entra en el sobre, que
  recibe el matasellos del día, y debajo sale el acuse. Con menos animaciones, se pasa directamente al final.
- **La hoja** (`#buzon`) es una ventana como el tablón y el Diario (ADR 8): el mensaje y, si se quiere, un contacto para la
  respuesta. Lo que no se ha enviado sigue ahí mientras la página está abierta; no se guarda en el navegador.
- **«Avisar de un fallo»**, en la ficha ampliada, abre el buzón con el recurso ya puesto (`#buzon/id`), y al cerrarlo
  se vuelve a la ficha.
- **El envío** va a `ionos/buzon/enviar.php`, en el hosting del contador (ADR 13), que se lo pasa a Juanjo por
  Telegram con el bot de sus avisos. Si Telegram no contesta, el mensaje se guarda en `data/pendientes/` y se borra al
  entregarlo; lo reintenta el siguiente envío o la siguiente visita que cuente `contar.php`, cada cinco minutos como mucho.
- **Contra el correo basura**: solo se aceptan envíos desde la página, hay un campo que no se ve y que solo rellenan los
  programas, y un tope de 15 mensajes por hora y 60 al día entre todos. El tope no es por persona para no guardar la IP.
- **La privacidad** de los créditos lo cuenta en los cinco idiomas.

## Alternativas descartadas

- Libro de visitas: es público, así que habría que moderarlo, y suele llenarse de saludos.
- «Buzón de sugerencias»: se queda corto para lo que se quiere recibir.
- Un formulario de un tercero, o los comentarios de GitHub: datos a un tercero, o una cuenta que mucha gente no tiene.
- Enviar un correo: los que salen de un hosting compartido acaban a menudo en el correo no deseado.
- Un buzón en la pared de la puerta, también en escritorio: no se vería.

## Consecuencias

- La página pide datos por primera vez, aunque solo a quien escribe.
- `config.php`, con la clave del bot, está solo en el hosting. Si cambia la clave, se cambia también allí.
- Con el tope alcanzado, nadie puede escribir durante un rato; la hoja lo dice y conserva el texto.

## Validación

- Servidor, en el hosting (PHP 8.4), en una carpeta temporal con un Telegram simulado: sin Telegram, el mensaje se
  guarda; al volver, lo entrega `contar.php` y se borra. Vacío o con el campo oculto relleno, 422; sin el origen de la
  página, 403; pasado el tope, 429. `config.php` sale vacío y `data/` da 403. Un texto de emojis se recorta a lo que
  admite Telegram. Después, un envío real.
- El buzón no tapa nada en doce anchos, de 320 a 2560 px, en los cinco idiomas, en Chromium, Firefox y WebKit.
- `comprobar.mjs` abre el buzón, escribe desde una ficha, prueba el fallo y el envío, y vuelve a la ficha.
