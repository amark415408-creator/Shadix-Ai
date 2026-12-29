<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../services/AIService.php';

$user = require_auth();
$userId = (int) $user['id'];
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    if (($_GET['action'] ?? '') === 'status') {
        json_response(['ok' => true, 'provider' => AIService::getProviderStatus()]);
    }
    $convId = (int) ($_GET['conversation_id'] ?? 0);
    if ($convId <= 0) {
        json_response(['ok' => false, 'error' => 'Missing conversation_id.'], 400);
    }
    $owner = db()->prepare('SELECT id, title, context_type, code_language FROM soul_conversations WHERE id = :cid AND user_id = :uid LIMIT 1');
    $owner->execute([':cid' => $convId, ':uid' => $userId]);
    $conv = $owner->fetch();
    if (!$conv) {
        json_response(['ok' => false, 'error' => 'Conversation not found.'], 404);
    }
    $msgs = db()->prepare(
        'SELECT id, role, content, emotion_state, provider, model, memories_used_json, created_at
         FROM soul_messages WHERE conversation_id = :cid AND user_id = :uid ORDER BY id ASC'
    );
    $msgs->execute([':cid' => $convId, ':uid' => $userId]);
    json_response(['ok' => true, 'conversation' => $conv, 'messages' => $msgs->fetchAll()]);
}

if ($method !== 'POST') {
    json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
}

csrf_require();
$body = read_json_body();
$prompt = trim((string) ($body['message'] ?? ''));
$contextType = in_array($body['context_type'] ?? 'chat', ['chat', 'voice', 'code'], true)
    ? (string) $body['context_type']
    : 'chat';
$codeLanguage = isset($body['code_language']) ? substr(trim((string) $body['code_language']), 0, 32) : null;
$regenerate = !empty($body['regenerate']);
$convId = (int) ($body['conversation_id'] ?? 0);

if (!$regenerate && $prompt === '') {
    json_response(['ok' => false, 'error' => 'Message cannot be empty.'], 400);
}

$settings = user_settings($userId);
$saveConversations = !empty($settings['save_conversations']);

if ($saveConversations && $convId <= 0) {
    $title = mb_substr($prompt !== '' ? $prompt : 'New Conversation', 0, 72, 'UTF-8');
    $ins = db()->prepare(
        'INSERT INTO soul_conversations (user_id, title, context_type, code_language)
         VALUES (:uid, :title, :ctype, :clang)'
    );
    $ins->execute([':uid' => $userId, ':title' => $title, ':ctype' => $contextType, ':clang' => $codeLanguage]);
    $convId = (int) db()->lastInsertId();
} elseif ($convId > 0) {
    $chk = db()->prepare('SELECT id FROM soul_conversations WHERE id = :cid AND user_id = :uid LIMIT 1');
    $chk->execute([':cid' => $convId, ':uid' => $userId]);
    if (!$chk->fetch()) {
        json_response(['ok' => false, 'error' => 'Conversation not found.'], 404);
    }
}

$history = [];
if ($convId > 0) {
    $stmt = db()->prepare(
        'SELECT role, content FROM soul_messages WHERE conversation_id = :cid AND user_id = :uid ORDER BY id ASC LIMIT 24'
    );
    $stmt->execute([':cid' => $convId, ':uid' => $userId]);
    $history = $stmt->fetchAll();
}

if ($regenerate) {
    if ($history === []) {
        json_response(['ok' => false, 'error' => 'Nothing to regenerate.'], 400);
    }
    $last = end($history);
    if ($last && $last['role'] === 'assistant') {
        array_pop($history);
    }
    $lastUser = end($history);
    $prompt = $lastUser ? (string) $lastUser['content'] : $prompt;
} else {
    $history[] = ['role' => 'user', 'content' => $prompt];
    if ($saveConversations && $convId > 0) {
        db()->prepare(
            'INSERT INTO soul_messages (conversation_id, user_id, role, content) VALUES (:cid, :uid, "user", :content)'
        )->execute([':cid' => $convId, ':uid' => $userId, ':content' => $prompt]);
        db()->prepare('UPDATE soul_conversations SET updated_at = UTC_TIMESTAMP() WHERE id = :cid AND user_id = :uid')
            ->execute([':cid' => $convId, ':uid' => $userId]);
    }
}

$ai = AIService::generateReply($userId, $history, $prompt, $contextType);

if (!$ai['ok']) {
    json_response([
        'ok' => false,
        'conversation_id' => $convId,
        'saved' => $saveConversations,
        'error' => $ai['error'],
        'emotion_state' => $ai['emotion_state'] ?? 'neutral',
        'memories_used' => $ai['memories_used'] ?? [],
    ], 503);
}

$messageId = null;
if ($saveConversations && $convId > 0) {
    $ins = db()->prepare(
        'INSERT INTO soul_messages
            (conversation_id, user_id, role, content, emotion_state, provider, model, memories_used_json, token_count)
         VALUES (:cid, :uid, "assistant", :content, :emo, :prov, :model, :mem, :tok)'
    );
    $ins->execute([
        ':cid' => $convId,
        ':uid' => $userId,
        ':content' => $ai['content'],
        ':emo' => $ai['emotion_state'] ?? 'neutral',
        ':prov' => $ai['provider'] ?? null,
        ':model' => $ai['model'] ?? null,
        ':mem' => json_encode(array_column($ai['memories_used'] ?? [], 'memory_key')),
        ':tok' => $ai['token_count'] ?? null,
    ]);
    $messageId = (int) db()->lastInsertId();
}

if (!empty($ai['detected_sentiment'])) {
    EmotionService::logEvent(
        $userId,
        $convId > 0 ? $convId : null,
        $ai['detected_sentiment']['state'],
        $ai['emotion_state'] ?? 'neutral',
        'text_sentiment',
        $ai['detected_sentiment']['confidence']
    );
}

json_response([
    'ok' => true,
    'conversation_id' => $convId,
    'message_id' => $messageId,
    'reply' => $ai['content'],
    'provider' => $ai['provider'],
    'model' => $ai['model'],
    'emotion_state' => $ai['emotion_state'],
    'memories_used' => $ai['memories_used'],
]);
