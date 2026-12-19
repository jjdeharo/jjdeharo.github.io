<?php
// SPDX-License-Identifier: AGPL-3.0-or-later
// Recibe un mensaje del buzón (ADR 25): m = mensaje; c = contacto para responder (opcional); r y tr = el recurso del que
// se escribe, su id y su nombre (opcionales); l = idioma de la página. «apodo» es un campo que no se ve: si llega con
// algo, lo ha rellenado un programa. Responde 200 si el mensaje queda entregado o guardado para entregarlo.

declare(strict_types=1);
require __DIR__ . '/buzon.php';

$origen = buzon_config()['origen'] ?? 'https://jjdeharo.github.io';
header('Access-Control-Allow-Origin: ' . $origen);
header('Vary: Origin');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
header('Content-Type: application/json');

function responder(int $codigo): never {
    http_response_code($codigo);
    echo json_encode(['ok' => $codigo === 200]);
    exit;
}

/** El texto que llega, sin caracteres de control y recortado como cuentan el navegador y Telegram (en UTF-16). En una línea, si se pide. */
function campo(string $nombre, int $tope, bool $una_linea = true): string {
    $v = $_POST[$nombre] ?? '';
    if (!is_string($v) || !mb_check_encoding($v, 'UTF-8')) {
        return '';
    }
    $v = str_replace(["\r\n", "\r"], "\n", $v);
    $v = preg_replace($una_linea ? '/[\p{Cc}\p{Zl}\p{Zp}]+/u' : '/[^\P{Cc}\n\t]+/u', $una_linea ? ' ' : '', $v) ?? '';
    return trim(mb_convert_encoding(mb_strcut(mb_convert_encoding($v, 'UTF-16LE', 'UTF-8'), 0, $tope * 2, 'UTF-16LE'), 'UTF-8', 'UTF-16LE'));
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    responder(405);
}
if (($_SERVER['HTTP_ORIGIN'] ?? '') !== $origen) {
    responder(403);
}
$mensaje = campo('m', 3000, false);
if ($mensaje === '' || campo('apodo', 10) !== '') {
    responder(422);
}
if (!buzon_cabe()) {
    responder(429);
}

$h = fn (string $s): string => htmlspecialchars($s, ENT_NOQUOTES | ENT_SUBSTITUTE, 'UTF-8');
$contacto = campo('c', 120);
$recurso = campo('r', 80);
$nombre = campo('tr', 160);
$idioma = ['ca' => 'en catalán', 'gl' => 'en gallego', 'eu' => 'en euskera', 'en' => 'en inglés'][campo('l', 2)] ?? '';
$hora = (new DateTimeImmutable('now', new DateTimeZone('Europe/Madrid')))->format('H:i');

// La cabecera, como la de los demás avisos que recibe Juanjo: etiqueta en la primera línea y, en cursiva, de dónde viene
$html = '📮 #buzon · <b>MENSAJE</b>' . "\n<i>" . implode(' · ', array_filter(['Escuela Bilateria', $idioma !== '' ? "página $idioma" : '', $hora])) . "</i>\n";
if ($nombre !== '' && preg_match('/^[a-z0-9][a-z0-9\-]{0,79}$/', $recurso)) {
    $html .= "\n<b>Sobre:</b> <a href=\"" . $origen . '/#apps=' . $recurso . '">' . $h($nombre) . "</a>\n";
}
$html .= "\n" . $h($mensaje) . "\n\n" . ($contacto !== '' ? '<b>Responder a:</b> ' . $h($contacto) : '<i>Sin contacto para responder</i>');

if (buzon_telegram($html)) {
    buzon_entregar_pendientes();    // Telegram contesta: si había alguno esperando, sale ahora
    responder(200);
}
responder(buzon_guardar($html) ? 200 : 503);
