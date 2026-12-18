# 6. Los textos están en la Biblioteca

Fecha: 2026-12-08 · Actualizado: 2026-12-16 · Estado: aceptado

## Contexto

Las guías, los libros, los apuntes y los artículos de consulta de Juanjo estaban
repartidos entre el blog, Zenodo, TiddlyHost y las webs de otras instituciones. En el
índice solo había algunas guías y los boletines.

## Decisión

El aula «Boletines y guías» pasa a ser la Biblioteca, con siete apartados. Conserva su
`id`, `leer`, para que valgan los enlaces compartidos (ADR 4). Tiene el dibujo de las
estanterías, que era el de «Estudiar y practicar», y esta, uno nuevo.

Entra lo que sigue sirviendo de consulta: guías, libros, apuntes y páginas dedicadas. Quedan
fuera lo que está sin actualizar o ya tiene sustituto, y los artículos del blog, de cualquier
tipo, que se leen en el tablón (ADR 5) y se encuentran con el buscador (ADR 7). Una página
fija del blog dedicada a un tema (Exámenes con LaTeX, las programaciones) o una obra que el
blog solo presenta (la novela *El profesor que no existía*) sí entran: no son artículos.

Al principio entraron también trece artículos de consulta del blog, con un apartado propio,
«Usar la IA y crear con ella». El 16-12-2026 Juanjo pidió quitarlos: en una estantería, con
su cubierta, parecían obras más extensas, un libro o una web dedicada, y no lo son. El
apartado se quedó vacío y se quitó.

Los libros que vende en Amazon entran también, el mismo día y a petición suya, pero en su
propio apartado, «Libros de pago», porque son de pago: el cuaderno de la PAU de MACS, la
2.ª edición de *Programación y estadística con R* y *Python 3 en la Escuela*. Llevan
`"pago": true` en el catálogo: su ficha dice «De pago · Amazon», también fuera de su aula
(en el buscador, en «Todo»), y no cuentan en el total de la descripción de la página, que habla de recursos
libres (hasta el 17-12-2026 el total iba en el subtítulo). El total que se ve, en la puerta «Todo» como el número de cada aula, cuenta todo lo que hay, también los libros de pago (desde la 1.28.4, a petición suya). Su imagen es la cubierta de Amazon. Solo entra la edición que está a la venta: la
1.ª edición de R y el libro de Julia, sustituidos o retirados, no.

Los textos se añaden a mano en `datos/catalogo.json`, sin `alta`, para que no llenen
«Nuevos». La imagen de los libros y los documentos es su cubierta o su primera hoja,
entera; si no tienen, una encuadernación dibujada. Las hace `herramientas/cubiertas.mjs`.
Cada uno sale en el objeto de su tipo (ADR 20), que desde la 1.33.0 sustituye a la estantería
donde estaban dibujados; los apuntes, en una libreta.

Como ya no todo son aplicaciones, los rótulos comunes (el buscador, lo que se comparte,
la puerta) hablan de «recursos».

## Alternativas descartadas

- **Un edificio aparte**: pide otro dibujo y separa las guías de lo demás; el instituto
  ya tiene doce aulas y una era de lectura.
- **Copiar solos todos los artículos del blog**: son cientos y muchos ya no están al día.
  Los últimos salen en el tablón (ADR 5), y todos se encuentran con el buscador (ADR 7).

## Consecuencias

Cuando un texto deja de estar al día, hay que quitarlo del catálogo.
