<?php
declare(strict_types=1);

/**
 * SHADIX SOUL — Central Server Configuration
 * Copy values into environment variables on production hosting.
 * Never commit real API keys or production database passwords.
 */

if (!defined('SHADIX_ROOT')) {
    define('SHADIX_ROOT', dirname(__DIR__));
}

date_default_timezone_set('UTC');

// Load optional .env file from project root (non-public via .htaccess)
(static function (): void {
    $envPath = SHADIX_ROOT . '/.env';
    if (!is_readable($envPath)) {
        return;
    }
    $lines = file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($lines === false) {
        return;
    }
    foreach ($lines as $line) {
        $trimmed = trim($line);
        if ($trimmed === '' || str_starts_with($trimmed, '#')) {
            continue;
        }
        $pos = strpos($trimmed, '=');
        if ($pos === false) {
            continue;
        }
        $key = trim(substr($trimmed, 0, $pos));
        $val = trim(substr($trimmed, $pos + 1));
        $val = trim($val, "\"'");
        if ($key !== '' && getenv($key) === false) {
            putenv($key . '=' . $val);
            $_ENV[$key] = $val;
        }
    }
})();

function env_value(string $key, string $default = ''): string
{
    $value = getenv($key);
    return ($value === false || $value === '') ? $default : (string) $value;
}

define('APP_NAME', env_value('APP_NAME', 'SHADIX SOUL'));
define('APP_TAGLINE', env_value('APP_TAGLINE', 'Intelligence Beyond Imagination'));
define('APP_ENV', env_value('APP_ENV', 'development'));
define('APP_URL', rtrim(env_value('APP_URL', 'http://localhost/shadix-soul'), '/'));
define('APP_DEBUG', env_value('APP_DEBUG', '0') === '1');

// Database (XAMPP defaults when unset; override in server environment for production)
define('DB_HOST', env_value('DB_HOST', '127.0.0.1'));
define('DB_PORT', env_value('DB_PORT', '3306'));
define('DB_NAME', env_value('DB_NAME', 'shadix_soul'));
define('DB_USER', env_value('DB_USER', 'root'));
define('DB_PASS', env_value('DB_PASS', ''));

// Optional OpenAI-compatible server-side API key (never exposed to browser)
define('OPENAI_COMPAT_API_KEY', env_value('OPENAI_COMPAT_API_KEY', ''));

// Security limits
define('LOGIN_MAX_ATTEMPTS', 5);
define('LOGIN_WINDOW_MINUTES', 15);
define('PASSWORD_RESET_MINUTES', 30);
define('SESSION_NAME', 'SHADIX_SOUL_SESS');

// Error reporting
if (APP_DEBUG && APP_ENV === 'development') {
    error_reporting(E_ALL);
    ini_set('display_errors', '1');
} else {
    error_reporting(E_ALL);
    ini_set('display_errors', '0');
    ini_set('log_errors', '1');
}

// Security headers (apply early before any output)
if (!headers_sent()) {
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: microphone=(self), camera=(), geolocation=()');
    header("Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-src 'self'; object-src 'none'; base-uri 'self';");
    if ((!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (APP_ENV === 'production')) {
        header('Strict-Transport-Security: max-age=31536000; includeSubDomains');
    }
}

// Harden PHP session cookie parameters
if (session_status() === PHP_SESSION_NONE) {
    $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
        || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
    session_name(SESSION_NAME);
    session_set_cookie_params([
        'lifetime' => 0,
        'path' => '/',
        'domain' => '',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    session_start();
}
