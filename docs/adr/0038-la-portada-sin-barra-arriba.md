# 38. La portada, sin barra arriba en pantallas anchas

Fecha: 2026-12-25 · Estado: aceptado

## Contexto

Con el salón de actos en el sótano (ADR 37), la portada ya no cabía en la pantalla de un ordenador: el salón quedaba cortado. Arriba había una barra
con el título y el buscador, y a los lados de la escuela, cielo vacío. Juanjo pidió que la escuela llegara casi hasta arriba y que los textos se
repartieran por los huecos.

## Decisión

- Desde 1001 px de ancho, la portada no tiene barra: los carteles del tejado quedan junto al borde de arriba.
- El título y el subtítulo van en el cielo de la izquierda; el buscador, el idioma, la accesibilidad y el sol, en el de la derecha.
- El alto de las aulas (`--alto`, en `body`) cuenta también el sótano y el pie, para que quepa todo. `--izq` y `--der` son los anchos libres a cada lado.
- El sol se ciñe al hueco que queda junto a los botones; el quiosco y la valla se estrechan en ventanas bajas (`--casa`).
- Hasta 1300 px, el sol va sin letras, como dentro de un aula; su nombre sigue para los lectores de pantalla.
- El saludo de Fin de Año ocupa el sitio del subtítulo, y los fuegos estallan sobre todo a los lados.
- Dentro de las aulas, en tabletas y en móviles, la cabecera sigue como estaba. El orden del HTML no cambia.

## Límites

En ventanas de menos de 720 px de alto, las aulas no se encogen más, porque dejarían de leerse, y hay que bajar un poco para ver el pie.
