#!/usr/bin/env bash
# Aplica exclusivamente la ruta catalogo al .htaccess principal existente.
set -euo pipefail
usage() {
    echo "Uso: bash deploy/aplicar-rutas.sh DOCUMENT_ROOT [--apply]"
    echo "Sin --apply solo muestra el cambio. No reemplaza la configuración global."
}
if [[ $# -lt 1 || $# -gt 2 || (${2:-} != "" && ${2:-} != "--apply") ]]; then usage; exit 2; fi
docroot=$(cd -- "$1" && pwd -P)
target="$docroot/.htaccess"
legacy='RewriteCond %{REQUEST_URI} ^/(css|js|ico|ia|img|svg|fonts|videos|audios|plugins|letras|pdfs|plantillas|scripts|utilidades|soporte|errores|instrucciones)/ [NC]'
current="${legacy/|instrucciones)/|instrucciones|catalogo)}"
[[ -f "$target" && ! -L "$target" ]] || { echo "No existe un .htaccess regular: $target" >&2; exit 1; }
[[ -f "$docroot/cdnsicam/catalogo/index.html" && -f "$docroot/web/index.php" ]] || { echo "Falta catálogo o explorador; no se modifica Apache." >&2; exit 1; }
if grep -Fxq "$current" "$target"; then
    if grep -Fxq "$legacy" "$target" || [[ $(grep -Fxc "$current" "$target") != 1 ]]; then
        echo "Reglas duplicadas o ambiguas; no se modifica Apache." >&2; exit 1
    fi
    echo "Ruta catalogo ya configurada; sin cambios."
    exit 0
fi
[[ $(grep -Fxc "$legacy" "$target") == 1 ]] || { echo "Configuración distinta de la base conocida; revisar manualmente." >&2; exit 1; }
tmp=$(mktemp "$docroot/.htaccess-cdn.XXXXXXXX")
trap 'rm -f -- "$tmp"' EXIT
cp -p -- "$target" "$tmp"
awk -v old="$legacy" -v new="$current" '$0 == old {$0=new} {print}' "$target" > "$tmp"
diff -u -- "$target" "$tmp" || [[ $? == 1 ]]
if [[ ${2:-} != "--apply" ]]; then echo "Vista previa; sin cambios."; exit 0; fi
umask 077
backup_dir="$HOME/.cdnsicam-backups"
mkdir -p -- "$backup_dir"
backup=$(mktemp "$backup_dir/htaccess.XXXXXXXX")
cp -p -- "$target" "$backup"
cmp -s -- "$target" "$backup" || { echo "La configuración cambió durante el respaldo; abortando." >&2; exit 1; }
mv -f -- "$tmp" "$target"
echo "Ruta aplicada. Respaldo fuera del directorio público: $backup"
echo "Verifique la raíz, los activos históricos y /catalogo/; si falla restaure con cp -p -- \"$backup\" \"$target\"."
