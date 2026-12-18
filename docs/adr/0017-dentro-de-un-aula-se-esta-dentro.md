# 17. Dentro de un aula se está dentro: el dibujo a lo ancho, las aulas de al lado y el plano

Fecha: 2026-12-18 · Estado: aceptado

## Contexto

La fachada llama la atención, pero al entrar en un aula se perdía la sensación de estar en un edificio: un lateral con
el dibujo pequeño y la lista de los nombres de las aulas, un fondo liso y las fichas. Nada decía que se estaba dentro de
la escuela ni que había otras aulas al lado. En el móvil, además, no había forma de pasar a otra aula sin volver a la
portada.

## Decisión

Juanjo eligió entre dos maquetas aplicadas sobre la página publicada (la otra está en las alternativas):

- **El aula a lo ancho.** Arriba, una escena con el dibujo del aula pegado al borde derecho. La pared, el zócalo y el
  suelo siguen hasta el borde izquierdo: detrás hay una copia del mismo dibujo que estira su primera columna
  (`viewBox=".5 0 1 250"`, `preserveAspectRatio="none"`). Así vale para cualquier dibujo, también los que no usan
  `sala()`, y de noche cambia igual que el dibujo. En «Participar en directo» lo que se alarga es el telón, que encaja
  con el escenario.
- **La placa.** El nombre del aula va en una placa. Es decorativa (`aria-hidden`): el título sigue en la franja de
  debajo, que se queda fija al desplazarse. En tableta y móvil esa franja no está fija y el título solo sirve para los
  lectores de pantalla.
- **La pared, ocupada (1.30.0).** En pantallas anchas la escena quedaba vacía entre la placa y el dibujo; Juanjo lo vio
  «desolado». Desde más de 1000 px, la placa va sobre la puerta del aula, por donde se ha entrado, que lleva a la
  fachada («Todas las aulas»); el marco claro la separa de las paredes oscuras (la Biblioteca). Desde más de 1200 px,
  en medio hay un corcho con la frase del aula (la que en la fachada sale al pasar por encima) y cuántos recursos
  tiene. Por debajo, la placa cuelga del techo a media altura, como antes.
- **Desaparece el lateral** (`#lado`). Las fichas ocupan todo el ancho: cinco por fila en un portátil, en vez de tres.
- **Las aulas de al lado.** Al final, dos puertas llevan a la anterior y a la siguiente en el orden de la fachada (sin
  la puerta «Todo»). Cada una se ajusta a su contenido y va a un extremo; en el móvil, una debajo de la otra. Juanjo
  pidió que se ajustaran: en la maqueta ocupaban media fila cada una. Entre las dos, a propuesta suya, la puerta del
  aula para salir a la fachada, igual que la de arriba. No es el portalón de la entrada, porque en el plano ese lleva a
  «Todo».
- **El plano de la escuela.** Debajo, «Ir a otra aula»: la fachada en pequeño (tejado, plantas y césped) con el aula en
  la que se está encendida y las demás algo apagadas. Cada aula lleva a ella. Sale en todos los tamaños.
- La animación de entrar (`view-transition-name: aula`) lleva ahora el dibujo de la fachada a su sitio en la escena.

La escena mide entre 190 y 280 px de alto según el ancho, para que en un portátil las primeras fichas se vean sin
desplazarse.

## Alternativas descartadas

- **Una puerta en lugar del icono de la escuela en la cabecera**: el icono es la marca de la página (pestaña, imagen
  para redes) y está también en la portada; además, en la fachada la puerta quiere decir «Todo».
- **La vista dentro del edificio**: tejado encima, pilares de la fachada a los lados, césped debajo y el plano en el
  lateral. Daba la idea de edificio, pero no la de haber entrado. El plano sí se ha aprovechado.
- **Alargar también la última columna del dibujo** por la derecha, dejando un margen: donde algo toca el borde (la
  maceta de eXeLearning) salía una raya de color. El dibujo va pegado al borde.

## Consecuencias

- Un dibujo de aula nuevo tiene que tener en su primera columna (x = 0) la pared y el suelo, o lo que se quiera ver
  alargado.
- Los textos nuevos (`al_lado`, `aulas_al_lado`, `otra_aula` y `estas_en`) están en los cinco idiomas.
