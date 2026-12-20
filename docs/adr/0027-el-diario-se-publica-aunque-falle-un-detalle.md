# 27. El Diario y el blog se publican aunque falle un detalle de aspecto, y se avisa

Fecha: 2026-12-20 · Estado: aceptado

## Contexto

La tarea diaria (ADR 3, 5 y 8) copiaba el Diario, el blog y las aplicaciones nuevas, pasaba `comprobar.mjs` y, si algo
fallaba, no publicaba nada ni lo decía. El 20-12-2026, un titular largo hizo que el rótulo de la prensa tocara el cartel del
autor en una ventana de 1280×720 (ADR 16), y la prensa siguió con el número del día anterior hasta que Juanjo lo vio.
Aprobó ese día que el contenido se publique igualmente, con un aviso por Telegram, y que solo lo pare que la página no
funcione.

## Decisión

- **En dos partes** (`.github/workflows/actualizar.yml`). Primero, el Diario y el blog (`publicar-contenido.sh`); después, las
  aplicaciones nuevas, que se siguen publicando solo si pasa la comprobación entera.
- **Antes de publicar el contenido, una comprobación corta** (`funciona.mjs`), en escritorio y móvil: la página se abre sin
  errores, se entra en un aula, el buscador encuentra, y se leen el número del día y el último artículo. Si falla dos veces,
  no se publica.
- **La comprobación entera va después** de publicar el contenido. Así el número sale además unos ocho minutos antes.
- **Si alguien publica a la vez**, la primera parte empieza de nuevo desde lo publicado, hasta tres veces.
- **Se avisa a Juanjo por Telegram** (`avisar.mjs`), con el bot de sus avisos, si la página no funciona, si la comprobación entera falla, si no
  se puede leer el blog, o el Diario y falta el número del día. Lo mismo se avisa una vez al día. Las claves son los secretos
  `TELEGRAM_TOKEN` y `TELEGRAM_CHAT` del repositorio, y solo las recibe el paso que avisa.

## Alternativas descartadas

- Quitar de la comprobación lo que es de aspecto: hace falta al cambiar el diseño.
- Avisar sin publicar: el número seguiría sin salir hasta que alguien lo arreglara.
- Separar los fallos en graves y leves dentro de `comprobar.mjs`: son unas doscientas pruebas, y habría que clasificar cada una nueva.

## Consecuencias

- Puede haber un rato algo mal colocado en la web. Es preferible a no tener el número del día.
- La ejecución queda en rojo en GitHub si falla la comprobación entera, aunque el contenido esté publicado.
- `publicar-contenido.sh` borra lo que no esté guardado, y por eso se niega a ejecutarse fuera de GitHub.
- Para probar el aviso: `gh workflow run actualizar.yml -f probar_aviso=true`.

## Validación

El 20-12-2026, en una copia con un GitHub simulado: con un número nuevo, se publica; sin novedades, no hace nada; con el Diario
sin responder, avisa solo si falta el número del día; con un error en `web.js`, no publica y avisa; y con la primera subida rechazada,
la repite y publica.
