# 43. Un animal en cada aula

Fecha: 2026-12-31 · Estado: aceptado

## Contexto

Tras las fichas del hormiguero, el ciprés y el pino (ADR 41 y 42), Juanjo quería una planta o un animal en cada aula. Aprobó una lista de quince
especies, una por aula y otra para el salón de actos, que se pulsan dentro del aula y no en la fachada.

Son para gente aficionada a la naturaleza y, sobre todo, una firma: «como una firma de mi forma de ser y lo que me interesa a mí particularmente» (31-12-2026).
Por eso las especies y las fotos son suyas, y no una colección general.

## Decisión

- **Cada animal está por algo que tiene que ver con el aula**, y su ficha empieza por ahí: la procesionaria va en fila (Organizar), la chinche roja vive
  en grupos (Grupos), la mosca del vinagre sirve para la genética (Ciencias). Las macetas se quedan como están, y «Todo» ya tiene a Schrödinger.
- **Todas son especies fotografiadas por Juanjo** y subidas a iNaturalist.
- **El dibujo está en el del aula** (`dibujos/seres.mjs`), pero solo se ve en las imágenes para redes (`--ser-dibujado`). Dentro del aula, `web.js`
  pone encima el mismo, en un enlace, cuando le toca salir: se resalta, se mueve a su manera (no con las animaciones paradas) y se toca con el dedo.
- **Los sitios se eligieron mirando el móvil**, donde la placa y el bocadillo del gato tapan parte del dibujo.
- **En el salón de actos**, donde la sala no es un dibujo, la salamanquesa va debajo de un aplique, junto al escenario; en tabletas y móviles, al final.
- **Una sola ventana para todas** (`#ser/abeja`), con la hoja del hormiguero. Al cerrarla se sigue en el aula, también si se entró con el enlace.
- **Los textos no van en `textos.js`**, que se carga siempre: están en `datos/seres/`, `construir.mjs` hace `recursos/seres/LL.json` (unos 31 KB por
  idioma) y la página lo pide al abrir la primera ficha. En la página van solo los nombres. Si a un animal le falta el dibujo, los datos o el texto en
  algún idioma, `construir.mjs` se para.

## Evidencia

- Las fuentes de cada ficha están en `datos/seres/seres.json` y se enlazan en ella. **De la mayoría de los artículos se leyó el resumen**; enteros,
  los de la mosca (Giansanti y otros, 2025), los dialectos de la cotorra (Smeele y otros, 2024) y la salamanquesa (Fulgione y otros, 2019).
- Lo discutido se cuenta como tal: la urraca y el espejo (Prior y otros, 2008, frente a Soler y otros, 2020) y los «loros estocásticos» (Bender y otros, 2021).
- Sin estudio que lo respalde: que la golondrina vuele bajo antes de llover. La ficha lo presenta como un dicho, con la explicación habitual.
- El salón se apoya en los geckos: la adhesión se midió en *Gekko gecko* (Autumn y otros, 2002), no en la salamanquesa, y la ficha habla de sus parientes.
- La identificación de la mosca y la de la cigarra no las había confirmado nadie más en iNaturalist; Juanjo las dio por buenas. La ninfa se rotula solo
  como ninfa de cigarra.

## Alternativas descartadas

- Que se pulsaran en la fachada: allí cada aula ya es un enlace, y son muy pequeños.
- Una ventana por animal, como las tres anteriores: quince copias de lo mismo en la página.

## El movimiento (1.84.0)

Al principio los quince se balanceaban un poco, todos igual, y no se notaba. Juanjo pidió que se movieran para que se vieran. Cada uno hace ahora lo
suyo (la procesionaria avanza en fila, la cigarra canta a ráfagas, la abeja baila en ocho), con pausas, para que no distraigan de los recursos. Se
quedan quietos con las animaciones paradas y con el salón a oscuras.

Las piezas que se mueven llevan su clase en `dibujos/seres.mjs` (`vive`, `eje` y `oculto`), y sus movimientos, solo CSS, están en `estilos.css`.
Para revisarlos sin esperar, se paran con `getAnimations({ subtree: true })` y se les pone el `currentTime` que se quiera mirar.

## No están siempre (1.85.0)

Juanjo pidió el 01-01-2027 que los animales no aparecieran siempre. Propuso una probabilidad de 1/5 y, tras comparar las cifras, eligió 1/3: quien entra en
tres aulas ve alguno el 70 % de las veces, frente al 49 % con 1/5. Son cálculos, no medidas de lo que hace la gente.

- Se sortea al entrar en el aula (`estaElSer`, en `web.js`) y vale hasta que se sale: no cambia al abrir una ficha o cambiar de idioma. No se guarda nada.
- Con el enlace a su ficha (`#ser/abeja`), el animal está siempre en el aula al cerrarla.
- En la fachada no se dibujan: se vería uno desde fuera que dentro podría no estar. Las imágenes para redes los conservan.
- En el salón de actos, el aplique se queda aunque no esté la salamanquesa. Schrödinger no entra en el sorteo.
- `comprobar.mjs` fija el resultado del sorteo cambiando `Math.random`, para probar los dos casos.
