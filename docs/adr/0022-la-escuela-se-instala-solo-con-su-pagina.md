# 22. La escuela se instala como aplicación, limitada a su página

Fecha: 2026-12-19 · Estado: aceptado

## Contexto

Juanjo pidió que la escuela se pudiera instalar. Su dirección es la raíz de `jjdeharo.github.io`, y por debajo de ella
GitHub Pages sirve otras muchas webs de la misma cuenta (`/app/`, `/miae/`, `/eclipse-sonoro/`…), algunas también
instalables. Para el navegador todas son el mismo origen.

## Decisión

- `manifest.webmanifest` declara `/index.html` como inicio, identidad y ámbito (`scope`). Es la misma página que `/`, pero
  un ámbito `/` abarcaría todas las webs de la cuenta. Las aplicaciones se abren así en el navegador, fuera de la ventana
  de la escuela.
- `sw.js` guarda una copia para abrirla sin conexión, con el mismo ámbito. Va antes a la red, así que instalada se ve
  siempre lo último; la copia solo se usa si la red falla. Guarda la página, sus estilos, su programa y su letra al
  instalarse, y las capturas y los artículos según se ven.
- Solo se registra si la página se abre ya instalada. A quien la visita en el navegador no se le guarda ninguna copia.
- No hay botón propio de instalar: lo ofrece el navegador.
- Al compartir desde la aplicación, el enlace se da sin `index.html`.

## Alternativas descartadas

- **Ámbito `/`**: las otras webs se abrirían dentro de la ventana de la escuela y su copia sin conexión pasaría por `sw.js`.
- **Mudar la escuela a una dirección propia**: la aislaría del todo, pero cambiaría las direcciones compartidas (ADR 4), y no
  hace falta para instalarla.

## Consecuencias

- La copia ocupa espacio en el aparato; el párrafo de privacidad lo dice, en los cinco idiomas.
- Los iconos (`recursos/iconos/`) salen del dibujo de `recursos/favicon.svg`: si cambia, se rehacen.

## Riesgos y limitaciones

- El almacén de copias es común a todo el origen. Una web de la cuenta que borre las copias ajenas borra también
  la de la escuela, que se rehace al volver a ver las cosas con conexión. Lo hacía el `sw.js` de Eclipse sonoro, corregido el 19-12-2026.
- Firefox de escritorio en Linux no instala aplicaciones web.

## Validación

`comprobar.mjs` comprueba que Chromium la da por instalable, que el ámbito es solo `/index.html`, que sin instalar no guarda
nada y que, simulada como instalada, un aula se abre sin conexión en Chromium y en Firefox.
