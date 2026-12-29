<?php
declare(strict_types=1);

require_once __DIR__ . '/../includes/auth.php';

$user = require_auth();
$userId = (int) $user['id'];
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'GET') {
    if (($_GET['action'] ?? '') === 'export') {
        $format = ($_GET['format'] ?? 'json') === 'md' ? 'md' : 'json';
        $convs = db()->prepare('SELECT * FROM soul_conversations WHERE user_id = :uid ORDER BY updated_at DESC');
        $convs->execute([':uid' => $userId]);
        $all = $convs->fetchAll();

        $msgStmt = db()->prepare('SELECT role, content, emotion_state, created_at FROM soul_messages WHERE conversation_id = :cid AND user_id = :uid ORDER BY id ASC');
        foreach ($all as &$c) {
            $msgStmt->execute([':cid' => (int) $c['id'], ':uid' => $userId]);
            $c['messages'] = $msgStmt->fetchAll();
        }
        unset($c);

        if ($format === 'md') {
            header('Content-Type: text/markdown; charset=utf-8');
            header('Content-Disposition: attachment; filename="shadix-soul-history.md"');
            echo "# SHADIX SOUL — Conversation History Export\n\n";
            foreach ($all as $c) {
                echo "## {$c['title']} ({$c['context_type']})\n\n";
                foreach ($c['messages'] as $m) {
                    echo "**" . strtoupper((string) $m['role']) . "** ({$m['created_at']}):\n\n{$m['content']}\n\n---\n\n";
                }
            }
            exit;
        }

        header('Content-Type: application/json; charset=utf-8');
        header('Content-Disposition: attachment; filename="shadix-soul-history.json"');
        echo json_encode(['exported_at' => gmdate('c'), 'conversations' => $all], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE);
        exit;
    }

    $q = trim((string) ($_GET['q'] ?? ''));
    $page = max(1, (int) ($_GET['page'] ?? 1));
    $perPage = max(5, min(50, (int) ($_GET['per_page'] ?? 12)));
    $offset = ($page - 1) * $perPage;

    $where = 'WHERE c.user_id = :uid';
    $params = [':uid' => $userId];
    if ($q !== '') {
        $where .= ' AND c.title LIKE :q';
        $params[':q'] = '%' . $q . '%';
    }

    $countStmt = db()->prepare("SELECT COUNT(*) FROM soul_conversations c {$where}");
    $countStmt->execute($params);
    $total = (int) $countStmt->fetchColumn();

    $sql = "SELECT c.id, c.title, c.context_type, c.code_language, c.created_at, c.updated_at,
                   (SELECT COUNT(*) FROM soul_messages m WHERE m.conversation_id = c.id) AS message_count
            FROM soul_conversations c {$where}
            ORDER BY c.updated_at DESC
            LIMIT {$perPage} OFFSET {$offset}";
    $stmt = db()->prepare($sql);
    $stmt->execute($params);

    json_response([
        'ok' => true,
        'items' => $stmt->fetchAll(),
        'page' => $page,
        'per_page' => $perPage,
        'total' => $total,
        'pages' => (int) ceil($total / $perPage),
    ]);
}

csrf_require();
$body = read_json_body();

if ($method === 'POST') {
    $title = mb_substr(trim((string) ($body['title'] ?? 'New Conversation')), 0, 200, 'UTF-8');
    $type = in_array($body['context_type'] ?? 'chat', ['chat', 'voice', 'code'], true) ? (string) $body['context_type'] : 'chat';
    $stmt = db()->prepare('INSERT INTO soul_conversations (user_id, title, context_type) VALUES (:uid, :t, :c)');
    $stmt->execute([':uid' => $userId, ':t' => $title !== '' ? $title : 'New Conversation', ':c' => $type]);
    json_response(['ok' => true, 'id' => (int) db()->lastInsertId()], 201);
}

if ($method === 'PUT') {
    $id = (int) ($body['id'] ?? 0);
    $title = mb_substr(trim((string) ($body['title'] ?? '')), 0, 200, 'UTF-8');
    if ($id <= 0 || $title === '') {
        json_response(['ok' => false, 'error' => 'Valid id and title are required.'], 400);
    }
    $stmt = db()->prepare('UPDATE soul_conversations SET title = :t WHERE id = :id AND user_id = :uid');
    $stmt->execute([':t' => $title, ':id' => $id, ':uid' => $userId]);
    json_response(['ok' => $stmt->rowCount() > 0]);
}

if ($method === 'DELETE') {
    $id = (int) ($body['id'] ?? $_GET['id'] ?? 0);
    if ($id <= 0) {
        json_response(['ok' => false, 'error' => 'Invalid conversation ID.'], 400);
    }
    $stmt = db()->prepare('DELETE FROM soul_conversations WHERE id = :id AND user_id = :uid');
    $stmt->execute([':id' => $id, ':uid' => $userId]);
    json_response(['ok' => $stmt->rowCount() > 0]);
}

json_response(['ok' => false, 'error' => 'Method not allowed.'], 405);
