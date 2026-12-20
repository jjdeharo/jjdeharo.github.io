#!/usr/bin/env bash
# SPDX-License-Identifier: AGPL-3.0-or-later
# Copia el Diario de IA Educativa y los artículos del blog, comprueba que la página funciona y la publica (ADR 27). Es para la
# tarea de GitHub: empieza cada intento desde lo publicado y borra lo que haya sin guardar, por eso no se ejecuta en otro sitio.
# Deja en $AVISO lo que haya que contarle a Juanjo y, en la salida de la tarea, publicado=si si ha cambiado algo.
set -uo pipefail
[ "${GITHUB_ACTIONS:-}" = true ] || { echo "Solo en GitHub: borraría los cambios sin guardar de esta carpeta"; exit 2; }
cd "$(dirname "$0")/.."
AVISO=${AVISO:-/tmp/aviso.txt}; : > "$AVISO"
ESPERA=${ESPERA:-60}
git config user.name 'github-actions[bot]'
git config user.email '41898282+github-actions[bot]@users.noreply.github.com'

# copiar PROGRAMA RUTAS…: tres intentos; si no puede, deja esas rutas como estaban
copiar() {
  local programa=$1 n; shift
  for n in 1 2 3; do
    node "herramientas/$programa" && return 0
    git checkout -q HEAD -- "$@"; git clean -fdq -- "$@"
    [ "$n" = 3 ] || sleep "$ESPERA"
  done
  return 1
}

for intento in 1 2 3; do
  : > "$AVISO"
  git fetch -q origin main && git reset -q --hard origin/main && git clean -fdq
  copiar diario.mjs datos/diario.json recursos/diario \
    || grep -q "\"fecha\": \"$(TZ=Europe/Madrid date +%F)\"" datos/diario.json \
    || echo "No he podido leer el Diario de IA Educativa, así que la prensa sigue con el número que tenía. Se vuelve a intentar en la próxima pasada." >> "$AVISO"
  copiar blog.mjs datos/blog.json datos/articulos.json datos/blog-imagenes.json recursos/blog || echo "No he podido leer el blog, así que el tablón sigue con los artículos que tenía. Se vuelve a intentar en la próxima pasada." >> "$AVISO"
  if ! node herramientas/construir.mjs --sin-red 2>&1 | tee /tmp/montar.txt; then
    { echo "No he publicado el Diario ni el blog de hoy: la página no se monta. Sigue en la web la versión anterior."; echo; tail -5 /tmp/montar.txt; } > "$AVISO"; exit 1
  fi
  [ -n "$(git status --porcelain)" ] || { echo "Nada nuevo en el Diario ni en el blog"; exit 0; }
  if ! { node herramientas/funciona.mjs || node herramientas/funciona.mjs; } > /tmp/funciona.txt 2>&1; then
    cat /tmp/funciona.txt
    { echo "No he publicado el Diario ni el blog de hoy, porque con ellos la página no funciona. Sigue en la web la versión anterior."; echo; head -6 /tmp/funciona.txt; } > "$AVISO"; exit 1
  fi
  cat /tmp/funciona.txt
  git add -A && git commit -qm 'El Diario y el blog, al día'
  git push -q origin HEAD:main && { echo "publicado=si" >> "${GITHUB_OUTPUT:-/dev/null}"; exit 0; }
  echo "Alguien ha publicado mientras tanto: se empieza otra vez"
done
echo "No he podido subir el Diario ni el blog de hoy a GitHub. Se vuelve a intentar en la próxima pasada." > "$AVISO"
exit 1
