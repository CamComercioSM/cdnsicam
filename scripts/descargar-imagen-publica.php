<?php
// Descarga única, acotada y sin redirecciones. Solo hosts DNS públicos HTTP(S).
function cdnsicamDescargarImagen(string $url): string {
    if (strlen($url) > 4096 || preg_match('/[\x00-\x20\x7f]/', $url) || strpos($url, chr(92)) !== false || !filter_var($url, FILTER_VALIDATE_URL)) {
        throw new RuntimeException('URL inválida');
    }
    $p = parse_url($url);
    $scheme = strtolower($p['scheme'] ?? '');
    $host = strtolower($p['host'] ?? '');
    if (!in_array($scheme, ['http', 'https'], true) || isset($p['user']) || isset($p['pass'])
        || !$host || filter_var($host, FILTER_VALIDATE_IP) || !preg_match('/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*$/D', $host)) {
        throw new RuntimeException('Origen no permitido');
    }
    $port = $scheme === 'https' ? 443 : 80;
    if (isset($p['port']) && $p['port'] !== $port) {
        throw new RuntimeException('Puerto no permitido');
    }
    // PHP 8.2+: GLOBAL_RANGE excluye rangos especiales, privados y reservados.
    if (!defined('FILTER_FLAG_GLOBAL_RANGE')) {
        throw new RuntimeException('Se requiere PHP 8.2 o superior');
    }
    $addresses = gethostbynamel($host);
    if (!$addresses) {
        throw new RuntimeException('DNS no disponible');
    }
    foreach ($addresses as $ip) {
        if (!filter_var($ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4 | FILTER_FLAG_GLOBAL_RANGE) || (int) explode('.', $ip)[0] >= 224) {
            throw new RuntimeException('Destino no permitido');
        }
    }
    $body = '';
    $curl = curl_init($url);
    if (!$curl) throw new RuntimeException('No se pudo inicializar la descarga');
    try {
        if (!curl_setopt_array($curl, [
            CURLOPT_PROTOCOLS => CURLPROTO_HTTP | CURLPROTO_HTTPS,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_PROXY => '',
            CURLOPT_IPRESOLVE => CURL_IPRESOLVE_V4,
            CURLOPT_RESOLVE => [$host . ':' . $port . ':' . $addresses[0]],
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 15,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
            CURLOPT_WRITEFUNCTION => static function ($handle, $chunk) use (&$body) {
                if (strlen($body) + strlen($chunk) > 8 * 1024 * 1024) return 0;
                $body .= $chunk;
                return strlen($chunk);
            }
        ])) {
            throw new RuntimeException('Configuración de descarga rechazada');
        }
        if (curl_exec($curl) === false || curl_getinfo($curl, CURLINFO_RESPONSE_CODE) !== 200) {
            throw new RuntimeException('Descarga rechazada');
        }
    } finally {
        curl_close($curl);
    }
    return $body;
}
