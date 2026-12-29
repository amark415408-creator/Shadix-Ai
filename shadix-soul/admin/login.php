<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/auth.php';

$existing = current_user();
if ($existing && $existing['role'] === 'admin') {
    redirect('dashboard.php');
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_require();
    $res = auth_login((string) ($_POST['identifier'] ?? ''), (string) ($_POST['password'] ?? ''));
    if ($res['ok'] && $res['role'] === 'admin') {
        log_admin_event((int) $res['user_id'], 'admin_login', 'Administrator signed in to admin console');
        redirect('dashboard.php');
    }
    if ($res['ok'] && $res['role'] !== 'admin') {
        auth_logout();
        $error = 'Administrator privileges are required.';
    } else {
        $error = $res['error'] ?? 'Invalid administrator credentials.';
    }
}
?>
<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin Sign In — <?= e(APP_NAME) ?></title>
  <link rel="stylesheet" href="../assets/css/style.css">
  <link rel="stylesheet" href="../assets/css/admin.css">
</head>
<body class="admin-body">
  <main class="admin-login-wrap">
    <section class="glass-card auth-card">
      <h1><?= e(APP_NAME) ?> Admin</h1>
      <p class="muted">Authorized administrators only.</p>
      <?php if ($error !== ''): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
      <form method="post" class="stack-form">
        <?= csrf_field() ?>
        <label>Admin Username or Email
          <input type="text" name="identifier" required autocomplete="username">
        </label>
        <label>Password
          <input type="password" name="password" required autocomplete="current-password">
        </label>
        <button type="submit" class="btn btn-primary btn-block">Sign In</button>
      </form>
      <p class="muted"><a href="../index.php">Return to site</a></p>
    </section>
  </main>
</body>
</html>
