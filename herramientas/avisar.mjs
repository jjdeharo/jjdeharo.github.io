// SPDX-License-Identifier: AGPL-3.0-or-later
// Avisa a Juanjo por Telegram de lo que falla en la tarea diaria (ADR 27). Uso: node herramientas/avisar.mjs fallo|revisar "texto"
// Las claves, TELEGRAM_TOKEN y TELEGRAM_CHAT, son secretos del repositorio en GitHub. Sin ellas, solo lo escribe en la salida.
const [tipo, texto] = process.argv.slice(2);
const { TELEGRAM_TOKEN: clave, TELEGRAM_CHAT: chat } = process.env;
const hora = new Date().toLocaleTimeString('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit' });
const mensaje = `🏫 #escuela · ${tipo === 'fallo' ? '🔴 FALLO' : '👀 PARA VER'}\n⚙️ Escuela Bilateria · tarea diaria de GitHub · ${hora}\n\n${texto}`.slice(0, 3900);
console.log(mensaje);
if (!clave || !chat) { console.log('(sin claves de Telegram: no se envía)'); process.exit(0); }
const r = await fetch(`https://api.telegram.org/bot${clave}/sendMessage`, { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ chat_id: chat, text: mensaje, link_preview_options: { is_disabled: true } }), signal: AbortSignal.timeout(30000) }).catch(() => null);
if (!r?.ok) { console.error(`Telegram no ha aceptado el aviso (${r?.status || 'sin respuesta'})`); process.exit(1); }
