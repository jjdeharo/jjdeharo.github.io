# 2. Las aplicaciones se exploran por temas en un instituto dibujado

Fecha: 2026-12-07 · Estado: aceptado

## Contexto

El índice tiene que servir a dos personas: la que sabe lo que busca y la que quiere
ver qué hay. Son más de 150 aplicaciones, y una lista alfabética no ayuda a la
segunda.

## Decisión

Un buscador para la primera y, para la segunda, un instituto en corte con un aula
por tema. Los dibujos son SVG propios y siguen el tema claro u oscuro: de noche, las
aulas se iluminan. Dentro de un tema, su nombre va arriba y en grande, en una franja
baja que queda fija al desplazarse. Los temas con unas 15 aplicaciones o más se
parten en apartados. Una aplicación puede estar en dos temas, y cada una lleva
etiquetas con los temas y apartados en que está; dentro de un aula solo salen las de
las otras aulas («También en»), porque la propia ya la dicen el título y el apartado.
Dentro, el fondo toma en suave el color de la pared del aula, cada apartado empieza
con un rótulo de ese color y cada aplicación va en una tarjeta blanca, para que se
distinga dónde acaba una cosa y empieza otra.
Desde el 18-12-2026, al entrar se está dentro del aula: su dibujo a lo ancho, con la pared alargada hasta el
borde, la puerta con el nombre en una placa y un corcho, y al final el plano de la escuela; ya no hay lateral con la
lista de aulas ([ADR 17](0017-dentro-de-un-aula-se-esta-dentro.md)).
Lo que no es de clase (el tiempo, el barrio, la cocina) está en «Otros proyectos», el
hueco estrecho de arriba; hasta el 17-12-2026 era una casa junto al instituto, «Fuera de
clase», y ahora en su sitio hay una valla con las novedades ([ADR 14](0014-otros-proyectos-entra-en-el-instituto-y-su-sitio-lo-ocupa-una-valla.md)). El blog y los
grupos de Telegram son letreros del tejado (en el móvil, el de los grupos está en el
césped, porque arriba no caben los nombres). El nombre del autor no forma parte del
título: va en la línea pequeña de debajo.
- **La letra de los letreros secundarios es pequeña a propósito** (los nombres de los grupos de Telegram y la prensa, entre 8 y
  11 px): así no compiten con las aulas. Lo confirmó Juanjo el 20-12-2026, cuando se le propuso agrandarla.

El tema claro u oscuro es el del sistema al abrir la página. Lo cambian, solo para esa
visita, el sol y la luna, que forman parte del paisaje: de día está el sol y de noche la
luna. Una nube dice adonde llevan («Ver de noche», «Ver de día»), para que se vea que se
pueden pulsar. Dentro de un aula, donde no hay paisaje, son más pequeños y la nube lleva un
icono.

## Alternativas descartadas

- **Índice alfabético**: solo sirve a quien ya conoce el nombre. Queda como vista
  secundaria, tras la puerta del edificio.
- **Tarjetas con un icono por tema**: funcionan, pero no invitan a explorar.
- **Imágenes de bancos de fotos**: pesan más y no cambian con el tema.

## Consecuencias

Un tema nuevo pide un dibujo nuevo y un hueco en el edificio, y ya no queda ninguno: desde el 17-12-2026 la columna
estrecha del centro tiene, de arriba abajo, «Otros proyectos» (donde estaba «Nuevos»; [ADR 14](0014-otros-proyectos-entra-en-el-instituto-y-su-sitio-lo-ocupa-una-valla.md)), los asistentes de IA (donde
estaba «Al azar»; [ADR 10](0010-los-asistentes-de-ia-tienen-su-aula-en-el-hueco-de-la-escalera.md)) y la puerta, «Todo».
Las aplicaciones de Gemini no dejan hacer una captura sin cuenta, así que llevan un
recorte del dibujo de su aula.
