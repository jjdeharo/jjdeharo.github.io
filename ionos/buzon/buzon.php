<?php
// SPDX-License-Identifier: AGPL-3.0-or-later
// El buzón de Escuela Bilateria (ADR 25): lleva a Telegram lo que se escribe en la página. Un mensaje solo se guarda
// si Telegram no responde, en data/pendientes, hasta que se puede entregar; entonces se borra. No guarda la IP ni nada
// más de quien escribe: el tope de mensajes se cuenta entre todos, no por persona.

declare(strict_types=1);

const BUZON_DATOS = __DIR__ . '/data';
const BUZON_PENDIENTES = BUZON_DATOS . '/pendientes';
const BUZON_POR_HORA = 15;        // contra el correo basura: pasado el tope, se pide que se pruebe más tarde
const BUZON_POR_DIA = 60;
const BUZON_REINTENTO = 300;      // segundos entre dos intentos de entregar los pendientes

function buzon_config(): array {
    static $c = null;
    return $c ??= is_file(__DIR__ . '/config.php') ? require __DIR__ . '/config.php' : [];
}

/** Manda el texto (HTML de Telegram) a Juanjo. Falso si Telegram lo rechaza; null si no contesta o no puede ahora. */
function buzon_telegram(string $html): ?bool {
    $cfg = buzon_config();
    if (empty($cfg['token']) || empty($cfg['chat'])) {
        return null;
    }
    $c = curl_init(($cfg['api'] ?? 'https://api.telegram.org') . '/bot' . $cfg['token'] . '/sendMessage');
    curl_setopt_array($c, [
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query(['chat_id' => $cfg['chat'], 'text' => $html, 'parse_mode' => 'HTML',
            'link_preview_options' => '{"is_disabled":true}']),
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_TIMEOUT => 8,
    ]);
    $r = json_decode((string) curl_exec($c), true);
    return ($r['ok'] ?? false) === true ? true : (curl_getinfo($c, CURLINFO_HTTP_CODE) === 400 ? false : null);
}

/** Apunta la hora del mensaje y dice si cabe en el tope. Solo se guardan las horas del último día. */
function buzon_cabe(): bool {
    if (!is_dir(BUZON_DATOS)) {
        mkdir(BUZON_DATOS, 0755, true);
    }
    $fp = fopen(BUZON_DATOS . '/ritmo.json', 'c+b');
    if (!$fp) {
        return true;
    }
    flock($fp, LOCK_EX);
    $ahora = time();
    $horas = array_values(array_filter((array) json_decode((string) stream_get_contents($fp), true), fn ($t) => is_int($t) && $t > $ahora - 86400));
    $ultima = count(array_filter($horas, fn ($t) => $t > $ahora - 3600));
    $cabe = count($horas) < BUZON_POR_DIA && $ultima < BUZON_POR_HORA;
    if ($cabe) {
        $horas[] = $ahora;
    }
    rewind($fp);
    ftruncate($fp, 0);
    fwrite($fp, json_encode($horas));
    fflush($fp);
    flock($fp, LOCK_UN);
    fclose($fp);
    return $cabe;
}

/** Guarda un mensaje que Telegram no ha recogido. Falso si tampoco se ha podido guardar. */
function buzon_guardar(string $html): bool {
    if (!is_dir(BUZON_PENDIENTES) && !mkdir(BUZON_PENDIENTES, 0755, true)) {
        return false;
    }
    $f = BUZON_PENDIENTES . '/' . gmdate('Ymd-His') . '-' . bin2hex(random_bytes(4));
    return file_put_contents($f . '.tmp', $html) === strlen($html) && rename($f . '.tmp', $f . '.html');
}

/**
 * Entrega lo pendiente, del más antiguo al más nuevo, y lo borra al entregarlo. La llama también el contador de
 * visitas, para no depender de que alguien vuelva a escribir. Un solo proceso a la vez y un intento cada cinco minutos.
 */
function buzon_entregar_pendientes(): void {
    $lista = glob(BUZON_PENDIENTES . '/*.html') ?: [];
    if (!$lista) {
        return;
    }
    $fp = fopen(BUZON_DATOS . '/reintento.lock', 'c+b');
    if (!$fp || !flock($fp, LOCK_EX | LOCK_NB)) {
        return;
    }
    if (time() - (int) stream_get_contents($fp) >= BUZON_REINTENTO) {
        rewind($fp);
        ftruncate($fp, 0);
        fwrite($fp, (string) time());
        foreach ($lista as $f) {
            $html = is_file($f) ? (string) file_get_contents($f) : '';
            $hecho = $html === '' ? true : buzon_telegram($html);
            if ($hecho === null) {
                break;      // Telegram sigue sin contestar: lo demás, en el próximo intento
            }
            if ($hecho) {
                @unlink($f);
            }
        }
    }
    flock($fp, LOCK_UN);
    fclose($fp);
}
