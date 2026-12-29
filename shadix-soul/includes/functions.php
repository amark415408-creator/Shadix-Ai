<?php
declare(strict_types=1);

function e(?string $value): string
{
    return htmlspecialchars((string) $value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function is_api_request(): bool
{
    $uri = $_SERVER['REQUEST_URI'] ?? '';
    $accept = $_SERVER['HTTP_ACCEPT'] ?? '';
    return str_contains($uri, '/api/') || str_contains($accept, 'application/json');
}

function json_response(array $payload, int $status = 200): never
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function read_json_body(): array
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function redirect(string $path): never
{
    $safe = str_starts_with($path, 'http://') || str_starts_with($path, 'https://')
        ? APP_URL . '/'
        : $path;
    header('Location: ' . $safe);
    exit;
}

function flash_set(string $type, string $message): void
{
    $_SESSION['flash'][] = ['type' => $type, 'message' => $message];
}

function flash_pull(): array
{
    $items = $_SESSION['flash'] ?? [];
    unset($_SESSION['flash']);
    return is_array($items) ? $items : [];
}

function client_ip(): string
{
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    return filter_var($ip, FILTER_VALIDATE_IP) ? $ip : '0.0.0.0';
}

function app_setting(string $key, string $default = ''): string
{
    static $cache = null;
    if ($cache === null) {
        $cache = [];
        try {
            $stmt = db()->query('SELECT setting_key, setting_value FROM soul_app_settings');
            foreach ($stmt->fetchAll() as $row) {
                $cache[$row['setting_key']] = (string) $row['setting_value'];
            }
        } catch (Throwable) {
            // Return defaults if schema not yet imported
        }
    }
    return $cache[$key] ?? $default;
}

function set_app_setting(string $key, string $value, string $type = 'string', ?int $adminId = null): void
{
    $stmt = db()->prepare(
        'INSERT INTO soul_app_settings (setting_key, setting_value, value_type, updated_by)
         VALUES (:k, :v, :t, :u)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value), value_type = VALUES(value_type), updated_by = VALUES(updated_by)'
    );
    $stmt->execute([':k' => $key, ':v' => $value, ':t' => $type, ':u' => $adminId]);
}

function log_admin_event(?int $adminId, string $action, string $summary, ?string $targetType = null, ?int $targetId = null): void
{
    try {
        $stmt = db()->prepare(
            'INSERT INTO soul_admin_logs (admin_user_id, action, target_type, target_id, summary, ip_address)
             VALUES (:uid, :action, :ttype, :tid, :summary, :ip)'
        );
        $stmt->execute([
            ':uid' => $adminId,
            ':action' => substr($action, 0, 100),
            ':ttype' => $targetType ? substr($targetType, 0, 60) : null,
            ':tid' => $targetId,
            ':summary' => substr($summary, 0, 255),
            ':ip' => client_ip(),
        ]);
    } catch (Throwable) {
        // Non-fatal logging error
    }
}

function user_settings(int $userId): array
{
    $stmt = db()->prepare('SELECT * FROM soul_user_settings WHERE user_id = :uid LIMIT 1');
    $stmt->execute([':uid' => $userId]);
    $row = $stmt->fetch();
    if ($row) {
        return $row;
    }
    db()->prepare('INSERT IGNORE INTO soul_user_settings (user_id) VALUES (:uid)')->execute([':uid' => $userId]);
    $stmt->execute([':uid' => $userId]);
    return $stmt->fetch() ?: [
        'theme' => 'dark',
        'save_conversations' => 1,
        'memory_enabled' => 1,
        'reduced_motion' => 0,
        'sidebar_collapsed' => 0,
        'default_code_language' => 'php',
    ];
}

function check_maintenance_mode(?array $user): void
{
    if (app_setting('maintenance_mode', '0') === '1' && ($user['role'] ?? '') !== 'admin') {
        http_response_code(503);
        echo '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
            . '<title>Maintenance — SHADIX SOUL</title>'
            . '<body style="background:#080B14;color:#F1F5F9;font-family:system-ui;display:grid;place-items:center;min-height:100vh;padding:2rem;text-align:center">'
            . '<div><h1 style="color:#00E5FF">SHADIX SOUL</h1><h2>Scheduled Maintenance</h2>'
            . '<p style="color:#94A3B8">The platform is temporarily offline for maintenance. Administrators may still sign in at <code>/admin/login.php</code>.</p></div></body>';
        exit;
    }
}
