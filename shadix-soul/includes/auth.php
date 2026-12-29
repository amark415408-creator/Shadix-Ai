<?php
declare(strict_types=1);

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/functions.php';
require_once __DIR__ . '/csrf.php';

function current_user(): ?array
{
    if (empty($_SESSION['user_id'])) {
        return null;
    }
    static $cached = null;
    if ($cached !== null) {
        return $cached;
    }
    $stmt = db()->prepare(
        'SELECT id, username, email, display_name, role, status, preferred_language, email_verified_at, last_login_at, created_at
         FROM soul_users WHERE id = :id LIMIT 1'
    );
    $stmt->execute([':id' => (int) $_SESSION['user_id']]);
    $user = $stmt->fetch();
    if (!$user || $user['status'] !== 'active') {
        auth_logout();
        return null;
    }
    $cached = $user;
    return $user;
}

function require_auth(): array
{
    $user = current_user();
    if (!$user) {
        if (is_api_request()) {
            json_response(['ok' => false, 'error' => 'Authentication required.'], 401);
        }
        flash_set('warning', 'Please sign in to continue.');
        redirect('login.php');
    }
    check_maintenance_mode($user);
    return $user;
}

function require_admin(): array
{
    $user = current_user();
    if (!$user || $user['role'] !== 'admin') {
        if (is_api_request()) {
            json_response(['ok' => false, 'error' => 'Administrator access required.'], 403);
        }
        redirect('login.php');
    }
    return $user;
}

function is_rate_limited(string $identifier): bool
{
    $stmt = db()->prepare(
        'SELECT COUNT(*) FROM soul_login_attempts
         WHERE succeeded = 0
           AND (identifier = :ident OR ip_address = :ip)
           AND attempted_at >= (UTC_TIMESTAMP() - INTERVAL :mins MINUTE)'
    );
    $stmt->bindValue(':ident', strtolower(trim($identifier)));
    $stmt->bindValue(':ip', client_ip());
    $stmt->bindValue(':mins', LOGIN_WINDOW_MINUTES, PDO::PARAM_INT);
    $stmt->execute();
    return ((int) $stmt->fetchColumn()) >= LOGIN_MAX_ATTEMPTS;
}

function record_login_attempt(string $identifier, bool $succeeded): void
{
    $stmt = db()->prepare(
        'INSERT INTO soul_login_attempts (identifier, ip_address, succeeded) VALUES (:ident, :ip, :ok)'
    );
    $stmt->execute([
        ':ident' => substr(strtolower(trim($identifier)), 0, 191),
        ':ip' => client_ip(),
        ':ok' => $succeeded ? 1 : 0,
    ]);
}

function auth_login(string $identifier, string $password): array
{
    $identifier = trim($identifier);
    if ($identifier === '' || $password === '') {
        return ['ok' => false, 'error' => 'Enter your username/email and password.'];
    }
    if (is_rate_limited($identifier)) {
        return ['ok' => false, 'error' => 'Too many failed attempts. Please wait 15 minutes before trying again.'];
    }

    $stmt = db()->prepare(
        'SELECT id, username, email, password_hash, role, status
         FROM soul_users
         WHERE email = :email OR username = :username
         LIMIT 1'
    );
    $stmt->execute([':email' => strtolower($identifier), ':username' => $identifier]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        record_login_attempt($identifier, false);
        return ['ok' => false, 'error' => 'Invalid credentials.'];
    }
    if ($user['status'] === 'suspended') {
        record_login_attempt($identifier, false);
        return ['ok' => false, 'error' => 'This account has been suspended by an administrator.'];
    }

    record_login_attempt($identifier, true);
    session_regenerate_id(true);
    $_SESSION['user_id'] = (int) $user['id'];
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));

    db()->prepare('UPDATE soul_users SET last_login_at = UTC_TIMESTAMP() WHERE id = :id')
        ->execute([':id' => (int) $user['id']]);

    if (password_needs_rehash($user['password_hash'], PASSWORD_DEFAULT)) {
        $rehashed = password_hash($password, PASSWORD_DEFAULT);
        db()->prepare('UPDATE soul_users SET password_hash = :h WHERE id = :id')
            ->execute([':h' => $rehashed, ':id' => (int) $user['id']]);
    }

    return ['ok' => true, 'role' => $user['role'], 'user_id' => (int) $user['id']];
}

function auth_register(string $username, string $email, string $displayName, string $password): array
{
    if (app_setting('allow_public_registration', '1') !== '1') {
        return ['ok' => false, 'error' => 'Public registration is currently disabled by the administrator.'];
    }

    $username = trim($username);
    $email = strtolower(trim($email));
    $displayName = trim($displayName) !== '' ? trim($displayName) : $username;

    if (!preg_match('/^[a-zA-Z0-9_]{3,32}$/', $username)) {
        return ['ok' => false, 'error' => 'Username must be 3–32 characters (letters, numbers, underscore).'];
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        return ['ok' => false, 'error' => 'Enter a valid email address.'];
    }
    if (strlen($password) < 8) {
        return ['ok' => false, 'error' => 'Password must be at least 8 characters long.'];
    }

    $exists = db()->prepare('SELECT id FROM soul_users WHERE email = :email OR username = :username LIMIT 1');
    $exists->execute([':email' => $email, ':username' => $username]);
    if ($exists->fetch()) {
        return ['ok' => false, 'error' => 'Username or email is already registered.'];
    }

    $verifyToken = bin2hex(random_bytes(32));
    $hash = password_hash($password, PASSWORD_DEFAULT);

    $pdo = db();
    $pdo->beginTransaction();
    try {
        // First registered user becomes admin ONLY if no admin exists yet
        $adminCount = (int) $pdo->query("SELECT COUNT(*) FROM soul_users WHERE role = 'admin'")->fetchColumn();
        $role = $adminCount === 0 ? 'admin' : 'user';

        $stmt = $pdo->prepare(
            'INSERT INTO soul_users (username, email, password_hash, display_name, role, email_verification_token)
             VALUES (:username, :email, :hash, :display, :role, :token)'
        );
        $stmt->execute([
            ':username' => $username,
            ':email' => $email,
            ':hash' => $hash,
            ':display' => substr($displayName, 0, 100),
            ':role' => $role,
            ':token' => $verifyToken,
        ]);
        $userId = (int) $pdo->lastInsertId();

        $pdo->prepare('INSERT INTO soul_user_settings (user_id) VALUES (:uid)')->execute([':uid' => $userId]);
        $pdo->prepare('INSERT INTO soul_emotion_settings (user_id) VALUES (:uid)')->execute([':uid' => $userId]);
        $pdo->prepare('INSERT INTO soul_voice_settings (user_id) VALUES (:uid)')->execute([':uid' => $userId]);

        $pdo->commit();
        return ['ok' => true, 'user_id' => $userId, 'role' => $role, 'verify_token' => $verifyToken];
    } catch (Throwable $e) {
        $pdo->rollBack();
        error_log('Register error: ' . $e->getMessage());
        return ['ok' => false, 'error' => 'Could not create account. Please try again.'];
    }
}

function create_password_reset(string $email): array
{
    $email = strtolower(trim($email));
    $stmt = db()->prepare('SELECT id FROM soul_users WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();
    if (!$user) {
        // Always return generic confirmation to prevent account enumeration
        return ['ok' => true, 'token' => null];
    }
    $plainToken = bin2hex(random_bytes(32));
    $tokenHash = hash('sha256', $plainToken);

    db()->prepare(
        'INSERT INTO soul_password_resets (user_id, token_hash, expires_at)
         VALUES (:uid, :hash, UTC_TIMESTAMP() + INTERVAL :mins MINUTE)'
    )->execute([
        ':uid' => (int) $user['id'],
        ':hash' => $tokenHash,
        ':mins' => PASSWORD_RESET_MINUTES,
    ]);

    return ['ok' => true, 'token' => $plainToken];
}

function consume_password_reset(string $plainToken, string $newPassword): array
{
    if (strlen($newPassword) < 8) {
        return ['ok' => false, 'error' => 'New password must be at least 8 characters.'];
    }
    $tokenHash = hash('sha256', $plainToken);
    $stmt = db()->prepare(
        'SELECT id, user_id FROM soul_password_resets
         WHERE token_hash = :hash AND used_at IS NULL AND expires_at > UTC_TIMESTAMP()
         LIMIT 1'
    );
    $stmt->execute([':hash' => $tokenHash]);
    $row = $stmt->fetch();
    if (!$row) {
        return ['ok' => false, 'error' => 'Reset link is invalid or expired.'];
    }

    $pdo = db();
    $pdo->beginTransaction();
    try {
        $pdo->prepare('UPDATE soul_users SET password_hash = :h WHERE id = :id')
            ->execute([':h' => password_hash($newPassword, PASSWORD_DEFAULT), ':id' => (int) $row['user_id']]);
        $pdo->prepare('UPDATE soul_password_resets SET used_at = UTC_TIMESTAMP() WHERE id = :id')
            ->execute([':id' => (int) $row['id']]);
        $pdo->commit();
        return ['ok' => true];
    } catch (Throwable) {
        $pdo->rollBack();
        return ['ok' => false, 'error' => 'Failed to reset password.'];
    }
}

function auth_logout(): void
{
    $_SESSION = [];
    if (ini_get('session.use_cookies')) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000, $params['path'], $params['domain'], (bool) $params['secure'], (bool) $params['httponly']);
    }
    session_destroy();
}
