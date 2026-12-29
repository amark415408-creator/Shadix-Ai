<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';

if (current_user()) {
    redirect('dashboard.php');
}

$error = '';
$info = '';
$mode = ($_GET['mode'] ?? '') === 'forgot' ? 'forgot' : (isset($_GET['reset']) ? 'reset' : 'login');

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_require();
    $action = (string) ($_POST['action'] ?? 'login');

    if ($action === 'forgot') {
        $mode = 'forgot';
        $res = create_password_reset((string) ($_POST['email'] ?? ''));
        $info = 'If that email exists in our records, a password reset token has been created (valid for 30 minutes).';
    } elseif ($action === 'reset') {
        $mode = 'reset';
        $res = consume_password_reset((string) ($_POST['token'] ?? ''), (string) ($_POST['new_password'] ?? ''));
        if ($res['ok']) {
            flash_set('success', 'Password updated. You can now sign in.');
            redirect('login.php');
        }
        $error = $res['error'];
    } else {
        $res = auth_login((string) ($_POST['identifier'] ?? ''), (string) ($_POST['password'] ?? ''));
        if ($res['ok']) {
            redirect($res['role'] === 'admin' && isset($_GET['admin']) ? 'admin/dashboard.php' : 'dashboard.php');
        }
        $error = $res['error'];
    }
}

$pageTitle = 'Sign In';
$isAppShell = false;
include __DIR__ . '/includes/header.php';
?>
<section class="auth-section">
  <div class="glass-card auth-card">
    <h1><?= $mode === 'forgot' ? 'Reset Password' : ($mode === 'reset' ? 'Choose New Password' : 'Sign In') ?></h1>
    <p class="muted">Access your private <?= e(APP_NAME) ?> workspace.</p>
    <?php if ($error !== ''): ?><div class="alert alert-error" role="alert"><?= e($error) ?></div><?php endif; ?>
    <?php if ($info !== ''): ?><div class="alert alert-info" role="status"><?= e($info) ?></div><?php endif; ?>

    <?php if ($mode === 'forgot'): ?>
      <form method="post" class="stack-form">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="forgot">
        <label>Email Address
          <input type="email" name="email" required autocomplete="email" placeholder="you@example.com">
        </label>
        <button type="submit" class="btn btn-primary btn-block">Request Reset Link</button>
        <a href="login.php" class="text-link">Back to Sign In</a>
      </form>
    <?php elseif ($mode === 'reset'): ?>
      <form method="post" class="stack-form">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="reset">
        <input type="hidden" name="token" value="<?= e((string) ($_GET['reset'] ?? '')) ?>">
        <label>New Password (min 8 characters)
          <input type="password" name="new_password" required minlength="8" autocomplete="new-password">
        </label>
        <button type="submit" class="btn btn-primary btn-block">Update Password</button>
      </form>
    <?php else: ?>
      <form method="post" class="stack-form">
        <?= csrf_field() ?>
        <input type="hidden" name="action" value="login">
        <label>Username or Email
          <input type="text" name="identifier" required autocomplete="username" placeholder="username or email">
        </label>
        <label>Password
          <input type="password" name="password" required autocomplete="current-password" placeholder="Enter your password">
        </label>
        <button type="submit" class="btn btn-primary btn-block">Sign In</button>
      </form>
      <div class="auth-links">
        <a href="login.php?mode=forgot">Forgot password?</a>
        <a href="register.php">Create account</a>
      </div>
    <?php endif; ?>
  </div>
</section>
<?php include __DIR__ . '/includes/footer.php'; ?>
