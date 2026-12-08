# Evaluación VCER

Rúbrica VCER: Recomendable (100 %)

Versión evaluada: 1.10.1 (commit 7daa169), publicada en https://jjdeharo.github.io/, el 8 de diciembre de 2026.

Cumple lo esencial de la [guía](https://vibe-coding-educativo.github.io/vibe-responsable/) y puede utilizarse o publicarse; las mejoras propuestas lo completan. Se ha evaluado el índice, no cada aplicación que enlaza. La evaluación la ha hecho Claude (Opus 5.5), que también ha programado la página.

| Punto | Nota | Justificación |
|---|---|---|
| 1. Contenido | 2 | No se detectan errores en los textos de las 174 fichas. Conviene que una persona compruebe que cada frase sigue describiendo bien su aplicación. |
| 2. Datos personales | 2 | No pide ni guarda datos (ni cookies ni almacenamiento del navegador) y no lleva analítica. |
| 3. Entender qué hace | 2 | Muestra las aplicaciones por temas, con buscador, y da enlaces para compartirlas; el tablón enseña los últimos artículos del blog. No guarda nada ni se comunica con ningún otro servidor, como declaran los créditos. |
| 4. Dependencias | 2 | No carga nada de fuera; las direcciones externas se detallan abajo. |
| 5. Accesibilidad | 2 | Comprobado con axe-core, sin avisos, en catorce vistas, con tema claro y oscuro, a 1366, 390 y 320 píxeles de ancho. Con el tabulador se llega a todos los controles, también en el tablón y en los menús, y el foco no queda tapado. Las imágenes son decorativas y acompañan a un texto que dice lo mismo. |
| 6. Material ajeno | 2 | Cada elemento ajeno figura en los [créditos](https://jjdeharo.github.io/#creditos) con su procedencia y su licencia: la tipografía Lexend, los iconos de Lucide, el de Telegram (Simple Icons), el logotipo de eXeLearning, los mapas de OpenStreetMap y los emojis de Noto. |
| 7. Rastro | 2 | Cinco decisiones con su motivo, en [docs/adr](docs/adr/README.md). |
| 8. Uso de IA | 2 | Los créditos indican que está hecho con IA, en el nivel 4 del MIAE, y qué ha decidido y probado el autor. |
| 9. Licencia | 2 | Autoría y licencias libres en el pie, con enlace, y los archivos [LICENSE](LICENSE) y [LICENSE-CONTENIDOS](LICENSE-CONTENIDOS). |
| 10. Reutilización | 2 | Código completo, sin comprimir y con comentarios; el [README](README.md) dice qué archivo se cambia para cada cosa. |

## Direcciones externas

Todas son enlaces que se abren al pulsarlos:

- las aplicaciones, casi todas en `bilateria.org` y `github.io`;
- el blog, `educacion.bilateria.org`;
- los grupos y bots de Telegram, `t.me`;
- el código, en GitHub, y las licencias y los créditos.

La tarea automática que pone al día la página consulta además GitHub, el repositorio de Vibe Coding Educativo y el blog, pero no lo hace quien la visita.

Descargada y abierta sin internet, la página funciona entera; solo dejan de abrirse esos enlaces.

## Mejoras posibles

Ninguna cambia la puntuación:

1. Que los lectores de pantalla anuncien cuántas aplicaciones encuentra el buscador mientras se escribe.
2. Un enlace para saltar la cabecera con el teclado.
3. Revisar cada cierto tiempo que las frases de las fichas siguen al día.
