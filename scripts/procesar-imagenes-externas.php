<?php
ini_set('display_errors', '0');
ini_set('log_errors', '1');
require_once __DIR__ . '/descargar-imagen-publica.php';

try {
    $encoded = $_GET['url'] ?? '';
    if (!is_string($encoded) || $encoded === '' || strlen($encoded) > 8192) {
        throw new RuntimeException('Solicitud inválida');
    }
    // Compatibilidad con clientes históricos; el cifrado no es autorización.
    $url = desencriptarURL($encoded);
    if (!is_string($url)) throw new RuntimeException('Solicitud inválida');
    $body = cdnsicamDescargarImagen($url);
    $info = @getimagesizefromstring($body);
    if (!$info || !in_array($info[2], [IMAGETYPE_JPEG, IMAGETYPE_PNG], true)
        || $info[0] < 1 || $info[1] < 1 || $info[0] > 8000 || $info[1] > 8000
        || $info[0] * $info[1] > 16000000) {
        throw new RuntimeException('Imagen no admitida');
    }
    $im = @imagecreatefromstring($body);
    if (!$im) throw new RuntimeException('Imagen inválida');
    $im = procesarImagen($im, $info[0], $info[1]);
    header('X-Content-Type-Options: nosniff');
    generarNuevaImagenControlada($info[2] === IMAGETYPE_PNG ? 'png' : 'jpg', $im);
} catch (Throwable $e) {
    http_response_code(400);
    header('Content-Type: text/plain; charset=UTF-8');
    header('Cache-Control: no-store');
    echo 'No fue posible procesar la imagen solicitada.';
}
exit;

function desencriptarURL($UrlEncrypt) {
//  $ciphering_value = "AES-128-CBC";
//  $options = 0;
//  $iv = "ba19507fba19507f";
//  $key = "dcAw9fZdLbD34YZYXY5swxiRU";
//// Encryption process
//  $decryption = openssl_decrypt($UrlEncrypt, $ciphering_value, $key, $options, $iv);
//// Display the decrypted string
////    echo "Decrypted String: " . $decryption;

  $ciphering_value = "AES-128-CTR";
  $options = 0;
  $iv = "ba19507fba19507f";
  $key = "dcAw9fZdLbD34YZYXY5swxiRU";
// Encryption process

  $decryption64 = base64_decode($UrlEncrypt);
  $decryption = openssl_decrypt($decryption64, $ciphering_value, $key, $options, $iv);

  return $decryption;
}

function procesarImagen($im, $ancho, $alto) {

  if ($ancho >= 320) {
    $im = imagescale($im, 320);
    if ($im) {
      $ancho = 320;
    }
  }
  $blanco = imagecolorallocate($im, 255, 255, 255);
  $negro = imagecolorallocate($im, 0, 0, 0);
//  imagecolortransparent($im, imagecolorallocatealpha($im, 0, 0, 0, 127));
//  $transparent = imagefill($im, 0, 0, imagecolorallocatealpha($im, 0, 0, 0, 127));
//  imagefill($im, 0, 0, imagecolorallocatealpha($im, 255, 255, 255, 127));
  imagealphablending($im, false);
  imagesavealpha($im, true);

  $msgOculto = mb_convert_encoding('CamComercioSM [' . date('y-m-d h:i:s') . ']', 'UTF-8');
  $posMsgX = intval(($ancho - strlen($msgOculto)) / 4);
  $posMsgY = intval($alto / 24);
  imagestring($im, 1, $posMsgX, 5, $msgOculto, $negro);
  $msgOculto = 'CDNSICAM';
  $posMsgX = intval(($ancho - strlen($msgOculto)) / 4);
  $posMsgY = intval($alto / 12);
  imagestring($im, 1, $posMsgX, 10, $msgOculto, $negro);

  // Load the stamp and the photo to apply the watermark to
  $logo = dirname(__DIR__) . '/img/logo.png';
  $size = getimagesize($logo);
  $marca = imagecreatefrompng($logo);
  imagefill($marca, 0, 0, imagecolorallocatealpha($marca, 0, 0, 0, 127));
  imagecolortransparent($marca, imagecolorallocatealpha($marca, 0, 0, 0, 127));
  imagefill($marca, 0, 0, imagecolorallocatealpha($marca, 255, 255, 255, 127));
  imagecolortransparent($marca, imagecolorallocatealpha($marca, 255, 255, 255, 127));
  imagealphablending($marca, false);
  imagesavealpha($marca, true);

////  echo "<br />"; 
  $w = max(1, intval($ancho * 0.30)); 
////  echo "<br />";
  $h = max(1, intval($w * $size[1] / $size[0]));
////  echo "<br />";
  $marcaPeq = imagecreatetruecolor($w, $h);
  imagecolortransparent($marcaPeq, imagecolorallocatealpha($marcaPeq, 0, 0, 0, 127));
  imagealphablending($marcaPeq, false);
  imagesavealpha($marcaPeq, false);
//  //print_r($marca);
  imagecopyresampled($marcaPeq, $marca, 0, 0, 0, 0, $w, $h, $size[0], $size[1]);
//  //print_r($stamp);
//  //print_r($im);
//  //die();
////// Set the margins for the stamp and get the height/width of the stamp image
  $marge_right = 10;
  $marge_bottom = 20;
  $sx = imagesx($marcaPeq);
  $sy = imagesy($marcaPeq);
////// Copy the stamp image onto our photo using the margin offsets and the photo 
////// width to calculate positioning of the stamp. 
  imagecopy(
    $im, $marcaPeq,
    $marge_right, $marge_bottom,
    0, 0, imagesx($marcaPeq), imagesy($marcaPeq)
  );

  imagecopy(
    $im, $marcaPeq,
    intval(imagesx($im) / 3), intval(imagesy($im) / 2),
    0, 0, imagesx($marcaPeq), imagesy($marcaPeq)
  );

  imagecopy(
    $im, $marcaPeq,
    imagesx($im) - $sx - $marge_right, imagesy($im) - $sy - $marge_bottom,
    0, 0, imagesx($marcaPeq), imagesy($marcaPeq)
  );

  /* Crear una imagen en blanco */
//        $imFondo  = imagecreatetruecolor($ancho, $alto);
//        $fondo = imagecolorallocate($imFondo, 255, 255, 255);
//        $ct  = imagecolorallocate($imFondo, 0, 0, 0);
//
//        imagefilledrectangle($imFondo, 0, 0, $ancho, $alto, $fondo);
//
//  
//  imagecopy(
//    $imFondo, $im,
//    0, 0,
//    0, 0, imagesx($im), imagesy($im)
//  );
//  

  return $im;
}

function generarNuevaImagenControlada($extension, $imagenBUFFER) {

  switch ($extension) {
    case 'png':
    case 'PNG':
      header('Content-type: image/png');
      imagepng($imagenBUFFER);
      imagedestroy($imagenBUFFER);
      break;

    case 'jpg':
    case 'JPG':
    case 'jpeg':
    case 'JPEG':
      header('Content-Type: image/jpeg');
      imagejpeg($imagenBUFFER);
      imagedestroy($imagenBUFFER);
      break;

    default:
      header('Content-Type: image/jpeg');
      imagejpeg($imagenBUFFER);
      imagedestroy($imagenBUFFER);
      break;
  }
}

// recursive search by pattern
function rsearch($folder, $pattern) {
  $dir = new RecursiveDirectoryIterator($folder);
  $ite = new RecursiveIteratorIterator($dir);
  $files = new RegexIterator($ite, $pattern, RegexIterator::GET_MATCH);
  $fileList = array();
  foreach ($files as $file) {
    $fileList = array_merge($fileList, $file);
  }
  return $fileList;
}
