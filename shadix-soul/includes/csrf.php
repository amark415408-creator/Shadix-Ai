<?php
declare(strict_types=1);

/**
 * CSRF protection helper using cryptographically secure session tokens.
 */
function csrf_token(): string
{
    if (empty($_SESSION['csrf_token']) || !is_string($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

function csrf_field(): string
{
    return '<input type="hidden" name="csrf_token" value="' . e(csrf_token()) . '">';
}

function csrf_verify(?string $provided = null): bool
{
    $sessionToken = $_SESSION['csrf_token'] ?? '';
    if (!is_string($sessionToken) || $sessionToken === '') {
        return false;
    }

    $token = $provided;
    if ($token === null) {
        $token = $_POST['csrf_token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
    }
    if (!is_string($token) || $token === '') {
        return false;
    }

    return hash_equals($sessionToken, $token);
}

function csrf_require(): void
{
    if (!csrf_verify()) {
        if (is_api_request()) {
            json_response(['ok' => false, 'error' => 'Invalid or expired CSRF token.'], 403);
        }
        http_response_code(403);
        exit('Invalid or expired security token. Please reload and try again.');
    }
}
