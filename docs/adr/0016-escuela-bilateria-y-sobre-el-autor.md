# 16. El índice se llama Escuela Bilateria y tiene una vista «Sobre el autor»

Fecha: 2026-12-17 · Estado: aceptado

## Contexto

La página es la principal de Juanjo, con todo lo que hace, pero no decía quién es él: el subtítulo daba su nombre
y nada más. Además, «IES» (instituto de educación secundaria) no encajaba con lo que reúne: hay recursos de
primaria, de bachillerato, de universidad y para el profesorado.

## Decisión

- El nombre pasa a ser **Escuela Bilateria**, igual en los cinco idiomas, como nombre propio. «Escuela» no ata a un
  nivel: se usa también en la universidad (Escuela Técnica Superior, Escuela de Doctorado) y en la formación de
  adultos. La puerta dice «Toda la escuela». La dirección y los `id` no cambian (ADR 4). La evaluación VCER conserva
  en su enlace el nombre con que se hizo.
- A **«Sobre el autor»** se llega por el nombre del autor, en el pie de la página. Hasta el 30-12-2026 llevaba allí un cartel colgado de la pared derecha,
  que Juanjo quitó porque en la portada había demasiados elementos (ADR 40).
- La vista es `#autor`: un dibujo propio de un despacho (`dibujos/autor.mjs`: caja de insectos,
  estantería, mesa con portátil y la silla vacía, para no dibujar a nadie que se tome por él), su presentación y los
  enlaces a su blog, GitHub, Google Scholar, ORCID, Zenodo (la búsqueda por su ORCID), iNaturalist, LinkedIn, Bluesky, X y sus libros de pago. El texto
  dice «docente», sin correo ni más datos personales. Los enlaces de fuera se abren en otra pestaña. Cuenta en el
  contador como la vista «Sobre el autor» (ADR 13).
- Desde la 1.34.0 esa vista es una sala como las aulas (ADR 17): el despacho a lo ancho, con la puerta, la placa y la barra;
  la presentación en una hoja, los perfiles como notas en un corcho y, al final, el plano. Con más de 1000 px, donde ya está la puerta, ese corcho ocupa en la pared
  el sitio del que en las aulas cuenta los recursos, para que no quede vacía; en pantallas menores va junto a la hoja o debajo. El gato entra (ADR 18), pero no sugiere nada, porque allí no hay recursos. La caja de
  insectos pasó encima de la estantería para que la placa no la tape en el móvil.
- En el móvil no sale el subtítulo: con «Escuela Bilateria» en dos líneas, la cabecera ocupaba demasiado.

## Alternativas descartadas

- Centro, Ateneo o Instituto Bilateria: «centro» suena administrativo, «ateneo» no lo entiende todo el mundo e
  «instituto» sigue sonando a secundaria.
- Una placa «Dirección» junto a la puerta o en una planta: Juanjo no le vio sentido, y una placa en la fachada tapaba
  las aulas vecinas.
- Un retrato suyo en el despacho: un dibujo de una persona se toma por él sin parecérsele.

## Consecuencias

- Quien conocía «IES Bilateria» verá otro nombre en la misma dirección. Los textos ya publicados fuera (el blog,
  mensajes) siguen con el anterior hasta que se cambien.
- La presentación vive en `recursos/textos.js` (`autor`), en los cinco idiomas; si cambia algo de él, se cambia allí.
- Las pruebas comprueban que el nombre del pie lleva a la vista y que está traducida.
