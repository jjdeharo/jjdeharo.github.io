# 5. Los artículos del blog se copian en la página

Fecha: 2026-12-08 · Estado: aceptado

## Contexto

El letrero del blog enseña los últimos artículos antes de ir a él. La página no se
conecta con ningún otro servidor (ADR 1).

## Decisión

`herramientas/blog.mjs` lee los artículos en la API pública de WordPress y guarda en el
repositorio los datos y las portadas de los seis últimos. Desde el 10-12-2026 copia también
todos, con sus etiquetas y miniaturas, para el buscador (ADR 7), y su texto, para leerlos en el
tablón (ADR 8). La tarea de `actualizar.yml` lo
ejecuta cinco veces al día; si el blog no responde, se sigue con los que hay.

Se muestran en un tablón de anuncios de corcho, con cada portada entera en una hoja
clavada con una chincheta, que se abre sobre la portada y tiene su dirección, `#blog`.

Desde el 10-12-2026, el letrero lleva debajo un cartel luminoso con letras ámbar sobre fondo
oscuro. Pasaban los títulos de los tres últimos; desde el 24-12-2026, solo el del último, por
decisión de Juanjo: la vuelta es más corta y los demás están en el tablón. Desde ese mismo día, si el artículo lleva
subtítulo (el campo `bilateria_subtitulo` del blog), pasa detrás del título, tras dos puntos. No ensancha el letrero; al pulsar
se abre el tablón, como con el resto del letrero (un texto que se mueve es difícil de acertar,
y el título no lleva a su artículo). Se para al pasar el ratón o al llegar con el teclado, y
queda quieto, con el último título, si el sistema pide menos animaciones (criterio 2.2.2 de
las WCAG). Los lectores de pantalla no lo leen: repite lo que dice el tablón. En la imagen
para redes, el cartel dice «Últimos artículos», para que no se quede atrasada.

## Alternativas

- **Pedirlos al blog al abrir la página**: estarían siempre al momento, pero cada visita
  se conectaría con otro servidor, y sin él el tablón quedaría vacío.
- **Incrustar el blog en un marco**: carga la página entera, con otro aspecto.

## Consecuencias

- GitHub se salta o retrasa horas las ejecuciones programadas: el 24-12-2026 un artículo de las 9:30
  no había salido a las 12:40. Desde ese día, un programa del servidor de casa de Juanjo mira cada cinco
  minutos el último artículo y, si es nuevo o cambian su título, su subtítulo o su dirección, lanza la tarea, como ya
  hacía el Diario con su número. Las ejecuciones programadas siguen como red, y recogen los cambios
  del texto y de los artículos anteriores. A mano: `gh workflow run actualizar.yml`.
