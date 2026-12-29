<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/auth.php';

$user = require_auth();
$userId = (int) $user['id'];
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    json_response(['ok' => true, 'settings' => user_settings($userId)]);
}

if ($method !== 'POST') {
    json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
}

csrf_require();
$body = read_json_body();
$current = user_settings($userId);

$theme = isset($body['theme'])
    ? ($body['theme'] === 'light' ? 'light' : 'dark')
    : ($current['theme'] ?? 'dark');
$saveConv = isset($body['save_conversations']) ? (!empty($body['save_conversations']) ? 1 : 0) : (int) $current['save_conversations'];
$memEnabled = isset($body['memory_enabled']) ? (!empty($body['memory_enabled']) ? 1 : 0) : (int) $current['memory_enabled'];
$reducedMotion = isset($body['reduced_motion']) ? (!empty($body['reduced_motion']) ? 1 : 0) : (int) $current['reduced_motion'];
$defaultLang = isset($body['default_code_language'])
    ? substr(trim((string) $body['default_code_language']), 0, 32)
    : (string) ($current['default_code_language'] ?? 'php');

$stmt = db()->prepare(
    'INSERT INTO soul_user_settings (user_id, theme, save_conversations, memory_enabled, reduced_motion, default_code_language)
     VALUES (:uid, :theme, :save, :mem, :rm, :clang)
     ON DUPLICATE KEY UPDATE
       theme = VALUES(theme),
       save_conversations = VALUES(save_conversations),
       memory_enabled = VALUES(memory_enabled),
       reduced_motion = VALUES(reduced_motion),
       default_code_language = VALUES(default_code_language)'
);
$stmt->execute([
    ':uid' => $userId,
    ':theme' => $theme,
    ':save' => $saveConv,
    ':mem' => $memEnabled,
    ':rm' => $reducedMotion,
    ':clang' => $defaultLang,
]);

if (isset($body['preferred_language']) && in_array($body['preferred_language'], ['en', 'hi'], true)) {
    db()->prepare('UPDATE soul_users SET preferred_language = :lang WHERE id = :uid')
        ->execute([':lang' => $body['preferred_language'], ':uid' => $userId]);
}

json_response(['ok' => true, 'settings' => user_settings($userId)]);
