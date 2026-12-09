# Mantenimiento y seguridad del CDN

## Catálogo
La primera versión es estática, sin base de datos, sin dependencia externa y sin ejecución de los recursos listados. El manifiesto contiene rutas relativas, tamaño y versión cuando se conoce. Revisar cada alta y comprobar su existencia; no incluir configuraciones, credenciales, documentos privados ni prompts internos. Conservar rutas históricas y publicar versiones nuevas de manera aditiva. Los enlaces y snippets se resuelven respecto del host que sirve el catálogo; GitHub no es el servidor de activos.

## Procesador de imágenes
Se conservan los dos endpoints históricos y la decodificación de sus solicitudes. La nueva descarga solo admite HTTP/HTTPS en puertos estándar, nombres DNS con IPv4 públicas, sin proxy ni redirecciones, con DNS fijado y límites de tiempo, bytes y píxeles. PHP 8.2+, GD, cURL, OpenSSL y mbstring son requisitos. Se rechazan imágenes distintas de PNG/JPEG y destinos no admitidos. Verificar consumidores que usen redirecciones o IPv6 exclusivo antes de publicar. El cifrado histórico no autentica al solicitante: se necesita migración coordinada a solicitudes firmadas, rotación de material criptográfico y limitación de solicitudes en el proxy. No publicar secretos ni parámetros internos en el catálogo.

## CORS y configuración
Los recursos estáticos pueden seguir disponibles con CORS público. El archivo PHP de encabezados valida hosts completos para orígenes con credenciales y emite Vary: Origin. Verificar los encabezados efectivos de Apache y Cloudflare antes de desplegar. No activar display_errors en producción.

## Pendientes
- Clasificar resultados SARIF de la incidencia #3; no cerrar por un workflow verde.
- Revisar dependencias activas y lockfiles históricos conforme a VENDORED_ASSETS_SECURITY.md.
- Separar lógica privada y contenido interno de un repositorio público; revisar historial y rotar credenciales expuestas.
- Inventariar consumidores y evaluar migración de multimedia a almacenamiento de objetos con URLs compatibles.
- Establecer protección de rama, versiones inmutables y controles de publicación.
- No realizar cambios de producción hasta validar rutas, CORS, procesadores y catálogo en un entorno autorizado.

## Validación continua
El workflow `validar-cdn.yml` comprueba sintaxis PHP/JS, referencias y tamaños de activos del catálogo y rechazo de entradas inválidas antes de iniciar una descarga. No sustituye pruebas de integración ni confirma los encabezados efectivos de producción.
