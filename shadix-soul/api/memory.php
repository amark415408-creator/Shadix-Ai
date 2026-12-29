<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../services/MemoryService.php';

$user = require_auth();
$userId = (int) $user['id'];
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    $q = (string) ($_GET['q'] ?? '');
    $category = (string) ($_GET['category'] ?? '');
    $items = MemoryService::listForUser($userId, $q, $category);
    $settings = user_settings($userId);
    json_response([
        'ok' => true,
        'memory_enabled' => !empty($settings['memory_enabled']),
        'items' => $items,
    ]);
}

csrf_require();
$body = read_json_body();

if ($method === 'POST') {
    $res = MemoryService::add($userId, $body);
    json_response($res, $res['ok'] ? 201 : 400);
}

if ($method === 'PUT') {
    $id = (int) ($body['id'] ?? $_GET['id'] ?? 0);
    if ($id <= 0) {
        json_response(['ok' => false, 'error' => 'Invalid memory ID.'], 400);
    }
    $res = MemoryService::update($userId, $id, $body);
    json_response($res, $res['ok'] ? 200 : 400);
}

if ($method === 'DELETE') {
    $id = (int) ($body['id'] ?? $_GET['id'] ?? 0);
    if ($id <= 0) {
        json_response(['ok' => false, 'error' => 'Invalid memory ID.'], 400);
    }
    $deleted = MemoryService::delete($userId, $id);
    json_response(['ok' => $deleted], $deleted ? 200 : 404);
}

json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
