# 20. Cada recurso se enseña en un objeto según su tipo

Fecha: 2026-12-18 · Estado: aceptado

## Contexto

Las fichas eran tarjetas iguales con una captura arriba: nada decía si detrás había una aplicación, una guía, un libro o
un asistente, y no parecían parte de una clase. Juanjo pidió que fueran objetos de un aula, con los tipos mezclados
dentro de la misma aula, y un banco de tipos con su imagen, hecho tras repasar todos los recursos.

## Decisión

- **El objeto depende del tipo del recurso, no del aula.** El tipo se apunta en `datos/catalogo.json` (`tipo`):

  | `tipo` | Qué es | Objeto |
  |---|---|---|
  | `app` | se usa en el navegador | tableta |
  | `web` | se lee o se consulta (guías, sitios) | pantalla de ordenador |
  | `recopilacion` | reúne muchos recursos, documentos o fichas entre los que se busca | cajón de fichero |
  | `libro` | libro o capítulo, gratis o de pago | lector de libros electrónicos |
  | `apuntes` | apuntes y cursos | libreta de espiral |
  | `documento` | un documento suelto: lista de comprobación, rúbrica | portapapeles |
  | `prensa` | periódico o boletín | periódico |
  | `programa` | se instala, o se monta en el ordenador | ordenador portátil |
  | `bot` | se le escribe en Telegram | móvil con una conversación |
  | `asistente` | cuaderno de Gemini Notebook | videollamada |

  Una colección de piezas que tienen aquí su ficha (Conexión en Directo) lleva el tipo de lo que son. La recopilación se añadió
  en la 1.35.0, al entrar la Sala de lectura y el campus virtual: con ellas ya eran seis.
  Cuando haya vídeos, pódcast o presentaciones se añadirán con su objeto (televisor, micrófono, proyector).
- **Lo que entra solo** (ADR 3) recibe un tipo supuesto por su aula y su dirección, y `construir.mjs` avisa de que falta
  apuntarlo. Un tipo que no existe detiene la construcción.
- **El marco lo ponen los estilos** (`.objeto`), alrededor de la captura de siempre. Las medidas van en centésimas del
  ancho del hueco (`cqw`), así que en la ficha ampliada crece el objeto entero. Todos los huecos miden lo mismo y el objeto se
  apoya abajo, para que los nombres de una fila queden a la misma altura.
- **La libreta y la conversación se dibujan** en `dibujos/objetos.mjs`: cada libreta tiene en su hoja algo de lo que trata, en su
  idioma, y cada bot, una pregunta y su respuesta, con el icono que lleva en Telegram (`recursos/bots/ID.webp`, sin los
  adornos de temporada). Si falta la de un recurso, sale su nombre y `construir.mjs` avisa.
- **Los libros y los documentos enseñan su cubierta o su primera hoja**, sola y en vertical (`herramientas/cubiertas.mjs`). Antes
  estaba dibujada en una estantería (ADR 6), y dentro del objeto se veían dos marcos, uno dentro del otro.

## Alternativas descartadas

- **Una balda o una estantería para todas las fichas**: no se reconocía, y solo tenía sentido en la Biblioteca.
- **Un monitor con solo el borde oscuro**: parecía un recuadro negro; hacen falta el pie, la cámara o el teclado.
- **Un cuadro para los asistentes**: un cuadro se mira, y a un asistente se le habla. La primera videollamada, con los
  botones vacíos, tampoco se entendía: llevan sus iconos y el recuadro de quien llama.
- **Una carpeta para las recopilaciones**: hacía pensar en un documento suelto más que en muchas cosas ordenadas.
- **Que el aula decidiera el objeto**: en la Biblioteca hay libros, pero también webs, documentos y boletines.

## Evidencia

`npm run comprobar` mira en cada aula que todas las fichas lleven su objeto, que quepa en su hueco y que la ficha ampliada
lo enseñe. A mano, con Playwright: Chromium, Firefox y WebKit, a 1425, 1366, 390 y 317 px, con tema claro y oscuro.
