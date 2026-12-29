<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/auth.php';

$user = require_auth();
$userId = (int) $user['id'];
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $stmt = db()->prepare('SELECT * FROM soul_voice_settings WHERE user_id = :uid LIMIT 1');
    $stmt->execute([':uid' => $userId]);
    $row = $stmt->fetch();
    if (!$row) {
        db()->prepare('INSERT IGNORE INTO soul_voice_settings (user_id) VALUES (:uid)')->execute([':uid' => $userId]);
        $stmt->execute([':uid' => $userId]);
        $row = $stmt->fetch();
    }
    json_response(['ok' => true, 'settings' => $row]);
}

if ($method !== 'POST') {
    json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
}

csrf_require();
$body = read_json_body();
$language = in_array($body['language'] ?? 'en-US', ['en-US', 'en-IN', 'hi-IN'], true) ? (string) $body['language'] : 'en-US';
$voiceName = mb_substr(trim((string) ($body['voice_name'] ?? '')), 0, 160, 'UTF-8');
$rate = max(0.5, min(2.0, (float) ($body['speech_rate'] ?? 1.0)));
$pitch = max(0.5, min(2.0, (float) ($body['speech_pitch'] ?? 1.0)));
$autoSpeak = !empty($body['auto_speak_replies']) ? 1 : 0;
$muted = !empty($body['muted']) ? 1 : 0;

$stmt = db()->prepare(
    'INSERT INTO soul_voice_settings (user_id, language, voice_name, speech_rate, speech_pitch, auto_speak_replies, muted)
     VALUES (:uid, :lang, :vname, :rate, :pitch, :auto, :muted)
     ON DUPLICATE KEY UPDATE
       language = VALUES(language),
       voice_name = VALUES(voice_name),
       speech_rate = VALUES(speech_rate),
       speech_pitch = VALUES(speech_pitch),
       auto_speak_replies = VALUES(auto_speak_replies),
       muted = VALUES(muted)'
);
$stmt->execute([
    ':uid' => $userId,
    ':lang' => $language,
    ':vname' => $voiceName !== '' ? $voiceName : null,
    ':rate' => round($rate, 2),
    ':pitch' => round($pitch, 2),
    ':auto' => $autoSpeak,
    ':muted' => $muted,
]);

json_response(['ok' => true]);
