# 18. El gato acompaña dentro de las aulas y sugiere un recurso

Fecha: 2026-12-18 · Estado: aceptado

## Contexto

Juanjo pidió que el gato del tejado acompañara a quien visita en todas las aulas y que se moviera como en la fachada, y
que, si se le daba alguna función, mejor.

## Decisión

- Al entrar en un aula, el gato sale por la puerta del aula (en tableta y móvil, donde no hay puerta, entra por la
  izquierda): la puerta se abre (la hoja gira sobre las bisagras y deja ver el hueco oscuro), el gato sale andando,
  despacio para que se vea, se sienta a su lado y la puerta se cierra (así lo pidió Juanjo: con la primera versión
  parecía que el gato ya estuviera sentado). Da unos pasos y se sienta a su lado (Juanjo lo vio tardar demasiado al cruzar pantallas anchas; como mucho
  se aleja 40 px del borde de la puerta). Al pulsarlo cambia de sitio por el suelo libre, entre la puerta y el dibujo,
  para no ponerse delante de los personajes ni de la puerta. Para que tenga sitio junto a la puerta, la puerta ya no
  lleva el letrero «Todas las aulas» a la vista: se entiende sin él, y lo conservan su texto para lectores de pantalla
  y su título al pasar el ratón. Al pulsarla, también se abre antes de salir a la escuela (si el equipo no pide menos
  animaciones). Es el mismo dibujo que el del tejado (`gato` en `dibujos/gato.mjs`),
  copiado de él, con las mismas posturas.
- **Su función: sugiere un recurso.** En cuanto se sienta al entrar, un bocadillo sugiere un recurso del aula. Juanjo
  pidió algo más útil que el azar; sugiere, entre lo que no se ha abierto y por este orden:
  1. lo que ha llegado al aula en el último mes (por su fecha de alta) y aún no ha sugerido, empezando por lo más nuevo:
     «Nuevo en esta aula:»;
  2. lo demás que aún no ha sugerido, al azar: «¿Has probado esto?»;
  3. cuando ya lo ha sugerido todo, lo que hace más tiempo que no dice.

  Si ya se ha abierto toda el aula, hace lo mismo con todos: «Ya has abierto toda el aula. ¿Repites?». Hasta la 1.34.0 solo
  recordaba lo último que había dicho mientras no se saliera del aula, y al volver a entrar repetía siempre la misma
  novedad (lo vio Juanjo). Para saber qué se ha abierto y qué ha sugerido, la página apunta cada recurso que se abre desde su
  ficha (`localStorage`, `bilateria-abiertos`, con el día) y cada uno que dice el gato (`bilateria-sugeridos`, con la hora): queda solo en ese navegador, no se envía a
  ningún sitio y cada uno se olvida a los 13 meses, como lo demás que se guarda (ADR 13). Lo dice el párrafo de
  privacidad de los créditos, en los cinco idiomas. El enlace lleva a su ficha, señalada como las
  etiquetas de aula (ADR 12), sin volver a pintar el aula, y deja la dirección de la ficha para compartirla. El bocadillo
  se queda hasta que se pulsa el enlace o el gato; al pulsar el gato, cambia de sitio y sugiere otro.
- Se llama **Schrödinger** (20-12-2026; el nombre es de Juanjo). Se presenta en el bocadillo la primera vez que habla en cada visita
  («Soy Schrödinger. ¿Has probado esto?»), y no se guarda que ya lo ha hecho. En el tejado, con el ratón encima, un rótulo da su
  nombre. La broma no se explica en ningún sitio.
- El bocadillo sale encima del gato, hacia la derecha para no tapar la puerta; en tableta y móvil, a su lado y a ras de
  suelo, porque encima tapaba la placa con el nombre del aula. En el vestíbulo sugiere entre todos los recursos (ADR 24), desde su caja (ADR 28).
- Sentado no se mueve: solo se levanta si se pulsa (Juanjo, 18-12-2026). Al principio cambiaba de sitio por su cuenta cada
  40 a 80 segundos, como el del tejado.
- Es un botón, con su nombre para los lectores de pantalla («Schrödinger, el gato de la escuela, te sugiere un recurso de esta aula»), y el bocadillo
  se anuncia (`aria-live`).
- Un halo claro lo separa de las paredes y los suelos oscuros (Participar en directo, de noche).
- **En la Biblioteca duerme bajo la mesa**, donde ya estaba dibujado (1.56.0). Hasta entonces era la única aula en que no hacía nada, y
  Juanjo lo echó en falta. Respira y de vez en cuando mueve el rabo o una oreja; al poco de entrar abre un ojo, susurra una
  sugerencia («¿Has leído esto?»; el «Chist…» con que empezaba lo quitó Juanjo) y sigue durmiendo. Al pulsarlo levanta la cabeza y da otra. No anda: la mesa le deja poco
  sitio. El bocadillo va a su izquierda, para no tapar a quienes leen. En la fachada es solo el dibujo: en el aula, una variable de
  CSS (`--gato-dibujado`) lo quita mientras está el que se mueve.
- Si el equipo pide menos animaciones, aparece ya sentado y cambia de sitio sin andar.
- En el aula no recuerda dónde se quedó: cada vez entra por la puerta. El del tejado sigue con su sitio guardado.

## Alternativas descartadas

- **Que se pusiera delante del dibujo**: tapaba a los personajes.
- **Sugerir lo más abierto por otras personas**: esas cifras están en el contador del hosting, protegido con
  contraseña; habría que sacarlas al construir la página, y es mucho montaje para poca mejora.
- **Que fuera a cualquier aula al azar**: el plano ya lleva a las demás; sugerir un recurso de la misma aula ayuda a
  descubrir lo que hay en ella.

## Evidencia

`npm run comprobar` entra dos veces en la misma aula y comprueba que el gato no repite; entra en Matemáticas, espera a que el gato se siente, lo pulsa, sigue la sugerencia y comprueba que
la ficha queda señalada, que la dirección acaba en su `id` y que sigue habiendo un solo gato; y que en la Biblioteca
susurra una sugerencia y cambia al pulsarlo. A mano, con Playwright: Chrome a 1366 px, Firefox a 1912 px de noche y Safari en un móvil de 390 px.
