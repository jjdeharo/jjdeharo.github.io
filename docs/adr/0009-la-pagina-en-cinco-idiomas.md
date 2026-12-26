# 9. La página en cinco idiomas, con los datos traducidos junto al catálogo

Fecha: 2026-12-12 · Estado: aceptado

## Contexto

Juanjo pidió traducir IES Bilateria a los idiomas habituales de sus sitios: castellano, català,
galego, euskara e inglés, los mismos de la portada de ChatGPT-IA-edu, el campus y la Sala de
lectura. La página es estática y se genera (ADR 1), no guarda nada en el navegador y no se
comunica con otros servidores. Una tarea automática la rehace cinco veces al día.

## Decisión

- **Una sola página, que cambia de idioma sin recargar**, como la Sala y el campus. El HTML
  generado sigue en castellano (lo que ve quien no tiene JavaScript y lo que leen los
  buscadores); `recursos/web.js` pone el idioma elegido al abrir y al cambiarlo.
- **Qué idioma**: el de la dirección (`?lang=ca`) o, si no, el primero de los del navegador que
  esté entre los cinco; si ninguno, castellano. Lo decide un guion en la cabecera, antes de pintar,
  que oculta la página mientras se ponen los textos (como mucho 3 s, por si fallara).
  El selector de la cabecera (el globo) cambia el idioma y lo pone en la dirección, para que se
  mantenga al recargar. Desde el 26-12-2026 abre el menú de la página, el mismo de la accesibilidad (ADR 35), y no el
  desplegable del sistema, que cada navegador pinta a su manera: Juanjo vio que «no sigue el aspecto del resto de la web».
  **No se guarda en el navegador**: la página sigue sin guardar nada.
- **Los enlaces que se comparten no llevan el idioma**: quien los recibe ve la página en el suyo.
- **Los textos de la interfaz**, en `recursos/textos.js` (`TEXTOS.es`, `.ca`, `.gl`, `.eu`,
  `.en`), con cadenas o funciones para los plurales. Los textos fijos del HTML llevan su clave:
  `data-k` (texto), `data-kh` (HTML, como los créditos y el pie) y `data-ka`
  (`atributo:clave;…`). Al abrir, web.js guarda los originales y vuelve a ellos en castellano;
  si a un idioma le falta una clave, sale en castellano. Los dos textos que pone la hoja de estilos
  («También en», «Compartir») van en variables CSS que pone web.js.
- **Los temas y las frases de las aplicaciones**, en `datos/idiomas/LL.json`
  (`{"temas": {id: {nombre, frase, apartados}}, "apps": {id: frase}}`). `construir.mjs` los mete
  en la página (`<script id="idiomas">`, unos 60 KB) y avisa de los que faltan. Una aplicación que
  entra sola (ADR 3) o sin traducir sale con su frase en castellano hasta que se traduzca.
- **Lo que no se traduce**: los nombres de las aplicaciones, que son los de cada una; los
  artículos del blog y las noticias del Diario, que se escriben en castellano; y los dibujos,
  salvo el letrero luminoso de la radio. Todo eso lleva `lang="es"`, para que los lectores de
  pantalla lo lean con la voz del castellano.
- **El buscador encuentra también por lo traducido**: con otro idioma, a lo que se busca de cada
  ficha se añaden su frase y sus temas en ese idioma («group» encuentra las de grupos en inglés).
- **Las fechas** del blog y del Diario se escriben con `toLocaleDateString` en el idioma elegido.

## Alternativas descartadas

- Una página por idioma (`/ca/`, `/en/`…): cada una pesaría lo mismo (más de 600 KB, con el
  blog y el Diario dentro) y la tarea automática rehace la página cinco veces al día; el
  repositorio crecería cinco veces más deprisa. Las aulas sí tienen una página ligera por idioma, para los buscadores (ADR 26).
- Guardar el idioma elegido en el navegador: la página dice que no guarda nada, y el idioma del
  navegador ya acierta casi siempre.
- Traducir los nombres de las aplicaciones: llevarían a una aplicación que se llama de otra
  forma.
- Una biblioteca de traducción: para unas 90 cadenas basta un objeto, como en los demás sitios.

## Consecuencias

- Al añadir o cambiar una aplicación en el catálogo hay que poner su frase en los cuatro
  `datos/idiomas/LL.json`; `construir.mjs` avisa de las que faltan.
- Un texto nuevo de la interfaz necesita su clave en los cinco idiomas de `textos.js`.
- Las traducciones las hizo la IA (Codex, GPT-6.2-Sol) y conviene que las revise una persona de
  cada idioma.

## Validación

`npm run comprobar` prueba, además de todo lo de antes en castellano (con el navegador en
castellano), los otros cuatro idiomas en Chromium y Firefox, en escritorio y móvil: que la
página abre en el idioma de la dirección, que el subtítulo y el aula salen traducidos, que se
encuentra con una palabra del idioma, que nada se sale de la pantalla, que axe no encuentra
fallos (portada, aula, búsqueda y tablón; gallego y euskera con el tema oscuro) y que el
selector vuelve al castellano sin salir del aula. A mano, con probar-web, los cinco idiomas en
WebKit (móvil y tableta, claro y oscuro), y el tablón, un artículo, el Diario, una noticia, los
créditos y «Últimos recursos» en inglés y euskera, sin textos en castellano fuera del contenido.
