<?php
declare(strict_types=1);

require_once __DIR__ . '/config.php';

/**
 * Returns a shared PDO MySQL connection with strict prepared statements.
 */
function db(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=utf8mb4',
        DB_HOST,
        DB_PORT,
        DB_NAME
    );

    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::MYSQL_ATTR_INIT_COMMAND => "SET time_zone = '+00:00'",
    ];

    try {
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
    } catch (PDOException $e) {
        error_log('SHADIX SOUL DB connection error: ' . $e->getMessage());
        if (str_contains($_SERVER['REQUEST_URI'] ?? '', '/api/')) {
            http_response_code(503);
            header('Content-Type: application/json; charset=utf-8');
            echo json_encode(['ok' => false, 'error' => 'Database connection unavailable. Check MySQL settings.']);
            exit;
        }
        http_response_code(503);
        echo '<!doctype html><meta charset="utf-8"><title>Database Unavailable</title>'
            . '<body style="background:#080B14;color:#F1F5F9;font-family:system-ui;padding:3rem">'
            . '<h1>SHADIX SOUL — Database Unavailable</h1>'
            . '<p>Unable to connect to MySQL. Confirm XAMPP MySQL is running and <code>database/shadix_soul.sql</code> has been imported.</p></body>';
        exit;
    }

    return $pdo;
}
