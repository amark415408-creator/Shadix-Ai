<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../services/EmotionService.php';

$user = require_auth();
$userId = (int) $user['id'];
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $events = db()->prepare(
        'SELECT detected_state, applied_state, trigger_source, confidence_score, created_at
         FROM soul_emotion_events WHERE user_id = :uid ORDER BY id DESC LIMIT 20'
    );
    $events->execute([':uid' => $userId]);
    json_response([
        'ok' => true,
        'settings' => EmotionService::getSettings($userId),
        'states' => EmotionService::STATES,
        'recent_events' => $events->fetchAll(),
    ]);
}

csrf_require();
$body = read_json_body();

if ($method === 'POST') {
    if (($body['action'] ?? '') === 'detect') {
        $text = trim((string) ($body['text'] ?? ''));
        if ($text === '') {
            json_response(['ok' => false, 'error' => 'Enter text to analyze.'], 400);
        }
        $detected = EmotionService::detectStateFromText($text);
        json_response([
            'ok' => true,
            'result' => $detected,
            'disclaimer' => 'Simple keyword sentiment check for conversational tone only — never a medical diagnosis.',
        ]);
    }
    $res = EmotionService::updateSettings($userId, $body);
    json_response($res, $res['ok'] ? 200 : 400);
}

if ($method === 'DELETE') {
    json_response(EmotionService::reset($userId));
}

json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
