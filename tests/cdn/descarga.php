<?php
require __DIR__ . '/../../scripts/descargar-imagen-publica.php';
$invalid = [
    'file:///tmp/image.png',
    'http://127.0.0.1/image.png',
    'http://[::1]/image.png',
    'http://localhost/image.png',
    'https://example.com:8080/image.png',
    'http://user@example.com/image.png',
    "https://example.com/\nimage.png",
];
foreach ($invalid as $url) {
    try {
        cdnsicamDescargarImagen($url);
        fwrite(STDERR, "Se aceptó una URL inválida\n");
        exit(1);
    } catch (RuntimeException $e) {
        if (!in_array($e->getMessage(), ['URL inválida', 'Origen no permitido', 'Puerto no permitido'], true)) {
            fwrite(STDERR, "El rechazo no ocurrió antes de la descarga\n");
            exit(1);
        }
    }
}
echo count($invalid) . " solicitudes inválidas bloqueadas antes de iniciar la descarga\n";
