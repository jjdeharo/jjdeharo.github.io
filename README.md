# IES Bilateria

Índice de todas las aplicaciones de Juan José de Haro, educativas o no, con buscador
y ordenadas por temas. Cada tema es un aula de un instituto dibujado en corte; lo que
no es de clase está en la casa de al lado.

**Abrir el índice:** https://jjdeharo.github.io/

No guarda nada, no pide datos y no se comunica con ningún otro servidor.

## De dónde salen las aplicaciones

- **Del repositorio de [Vibe Coding Educativo](https://vibe-coding-educativo.github.io/app_edu/)**:
  las que firma Juanjo de Haro.
- **De GitHub**: los repositorios nuevos con página propia, de su cuenta y de sus
  organizaciones.
- **De `datos/catalogo.json`**: el nombre, la frase y los temas de cada una, y las
  que no están en los otros dos sitios.

Una tarea diaria de GitHub lo mira, saca las capturas que faltan y publica los
cambios. Una aplicación nueva entra sola, con un tema asignado por reglas; se afina
después en el catálogo.

## Cambiar algo

| Para | Se edita |
|---|---|
| El nombre, la frase o los temas de una aplicación | `datos/catalogo.json` |
| Los temas y sus apartados | `datos/temas.json` |
| Los dibujos | `dibujos/` |
| La página | `herramientas/plantilla.html`, `recursos/estilos.css` y `recursos/web.js` |

Después, `node herramientas/construir.mjs` rehace `index.html`, que no se edita a
mano. Con `npm install`, `npx playwright install chromium firefox` y
`npm run comprobar` se pasan las pruebas.

En el catálogo, `vce` es la fecha con la que la aplicación figura en Vibe Coding
Educativo, de donde se toma su dirección; `temas`, uno o más, el primero el
principal (`"ciencias:genetica"` es el tema y su apartado); `buscar`, palabras que
no salen en la ficha y deben encontrarla; `recorte`, el trozo de dibujo que hace
de imagen cuando no se puede hacer una captura; y `orden`, un número para que una
colección y sus aplicaciones salgan delante y seguidas.

El porqué de cada decisión está en [docs/adr](docs/adr/README.md).

La carpeta `meteo-local` y `404.html` redirigen direcciones antiguas.

## Licencias

© 2026 [Juan José de Haro](https://bilateria.org). Código, AGPL v3 ([LICENSE](LICENSE));
textos, dibujos y capturas, CC BY-SA 4.0 ([LICENSE-CONTENIDOS](LICENSE-CONTENIDOS)),
salvo el material de otros.

### Material de otros

| Qué | De quién | Licencia |
|---|---|---|
| Tipografía [Lexend](https://github.com/googlefonts/lexend) | The Lexend Project Authors | [OFL 1.1](recursos/fuentes/OFL.txt) |
| Iconos de los botones | [Lucide](https://lucide.dev) | ISC |
| Icono de Telegram | [Simple Icons](https://simpleicons.org) | CC0; la marca es de Telegram |
| Logotipo de [eXeLearning](https://github.com/exelearning/exelearning) | Proyecto eXeLearning | AGPL v3, como el programa |
| Mapas en las capturas del Planificador de rutas y de El viaje del Beagle | [OpenStreetMap](https://www.openstreetmap.org/copyright) y quienes colaboran en él | ODbL |
| Emojis en las capturas | [Noto Emoji](https://github.com/googlefonts/noto-emoji), de Google | OFL 1.1 |

La imagen del grupo ChatGPT-IA-edu y la foto de la captura del Visor 360° están
generadas con IA.

## Uso de IA

Hecho con IA, en el [nivel 4 del MIAE](https://jjdeharo.github.io/miae/?nivel=4)
(cocreación), con Claude: el autor ha decidido la organización y el diseño, y ha probado
la página para detectar errores y aspectos que mejorar. La accesibilidad y el
funcionamiento se comprueban además con pruebas automáticas en cada cambio.
