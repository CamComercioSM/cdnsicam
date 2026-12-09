# Despliegue y migración de CDNSICAM

## Topología de referencia (servidor3, 2026-12-09)
El DocumentRoot contiene tres áreas independientes: `cdnsicam/` (este repositorio), `web/` (explorador existente, fuera de Git en esta fecha) y `nextcloud/` (instalación independiente). No mover ni sobrescribir estas últimas. La raíz y sus reglas de Apache están fuera del checkout.

- `.htaccess_global`: referencia versionada de las reglas efectivas compartidas por el administrador, incluida la ruta catalogo validada con HTTP 200. Conserva CORS, caché, SSI, errores, ALLOWALL y el handler cPanel PHP 8.3 existentes por compatibilidad. No supone que sean las políticas de seguridad ideales ni que sean compatibles con otro hosting.
- `deploy/aplicar-rutas.sh`: modifica únicamente la condición de rutas del .htaccess principal existente. Verifica el layout, muestra diff, es idempotente y guarda respaldo fuera del DocumentRoot. No instala Apache, no toca Nextcloud, web ni credenciales.

## Actualización de una instalación existente
Desde el checkout:
```sh
git pull --ff-only origin main
bash deploy/aplicar-rutas.sh "$(dirname "$(pwd -P)")"
bash deploy/aplicar-rutas.sh "$(dirname "$(pwd -P)")" --apply
```
En servidor3 la segunda ejecución no debe cambiar nada, porque la ruta ya está instalada. No copiar automáticamente .htaccess_global encima de una configuración existente. No reiniciar Apache.

## Migración a otra máquina
1. Preparar virtual host HTTPS, PHP compatible con las extensiones necesarias, mod_rewrite, mod_headers, mod_expires, mod_deflate y mod_include según plataforma. Configurar acceso SSH a GitHub con una clave nueva autorizada, sin copiar claves al repositorio.
2. Clonar este repositorio en DOCUMENT_ROOT/cdnsicam con permisos adecuados.
3. Recuperar el explorador web desde una copia autorizada de la instalación anterior. Actualmente no está versionado aquí: faltan web/index.php, web/archivos_cdn.php, web/script.js, web/style.css, web/favicon.ico y web/svg/. No copiar error_log, secretos, datos de Nextcloud ni archivos del usuario a un repositorio público.
4. Configurar el .htaccess de raíz con la referencia .htaccess_global, adaptando el handler PHP y las reglas del hosting; si ya existe configuración, integrar solo las reglas necesarias. No habilitar un phpinfo público. Migrar Nextcloud independientemente si aplica.
5. Comprobar las rutas /, /catalogo/, /catalogo/manifest.json, /catalogo/catalogo.css, /catalogo/catalogo.js, /cdnsicam/catalogo/index.html, /img/ccsm/logo-horizontal.png y las integraciones históricas. Confirmar contenido y tipo MIME además del estado HTTP. Configurar DNS/Cloudflare solo después de verificar en destino.

## Límites
La plantilla se basa en la configuración suministrada y la corrección validada por el administrador. No constituye una copia íntegra de la infraestructura ni incluye certificados, secretos, configuración de Cloudflare, datos de Nextcloud o el código del explorador fuera del checkout. Estos elementos deben inventariarse y migrarse por separado; conservar el sitio de origen hasta completar las verificaciones.
