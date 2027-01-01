<?php
// SPDX-License-Identifier: AGPL-3.0-or-later
// Recibe el aviso del navegador (ADR 13): n = 1 si empieza una visita; p = página y t = su título; r = recurso
// abierto (su id del catálogo) y tr = su nombre; a = 1 la primera vez que la visita abre algo; s = 1 si una búsqueda no
// ha dado nada, sin las palabras (ADR 44). No guarda IP, navegador ni ningún identificador: solo suma.

declare(strict_types=1);
require __DIR__ . '/comun.php';

$origen = config()['origen'] ?? 'https://jjdeharo.github.io';
header('Access-Control-Allow-Origin: ' . $origen);
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || ($_SERVER['HTTP_ORIGIN'] ?? '') !== $origen
    || es_robot($_SERVER['HTTP_USER_AGENT'] ?? '')) {
    http_response_code(204);
    exit;
}

$ruta = (string) ($_POST['p'] ?? '');
if (!preg_match('#^/[A-Za-z0-9/_.\-]{0,200}$#', $ruta) || str_contains($ruta, '..')) {
    $ruta = '';
}
$visita = ($_POST['n'] ?? '') === '1';
$titulo = trim(preg_replace('/\s+/u', ' ', mb_substr((string) ($_POST['t'] ?? ''), 0, 200)) ?? '');

$recurso = (string) ($_POST['r'] ?? '');
if (!preg_match('/^[a-z0-9][a-z0-9\-]{0,79}$/', $recurso)) {
    $recurso = '';
}
$nombre = trim(preg_replace('/\s+/u', ' ', mb_substr((string) ($_POST['tr'] ?? ''), 0, 160)) ?? '');

$abre = ($_POST['a'] ?? '') === '1';
$sin = ($_POST['s'] ?? '') === '1';

if ($ruta !== '' || $visita || $recurso !== '' || $abre || $sin) {
    sumar($ruta, $visita, $titulo, $recurso, $nombre, $abre, $sin);
}
http_response_code(204);

// El buzón (ADR 25): si quedó algún mensaje sin entregar porque Telegram no respondía, se vuelve a intentar
if (is_file(__DIR__ . '/buzon/buzon.php')) {
    require_once __DIR__ . '/buzon/buzon.php';
    buzon_entregar_pendientes();
}
