<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';

if (current_user()) {
    redirect('dashboard.php');
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_require();
    $res = auth_register(
        (string) ($_POST['username'] ?? ''),
        (string) ($_POST['email'] ?? ''),
        (string) ($_POST['display_name'] ?? ''),
        (string) ($_POST['password'] ?? '')
    );
    if ($res['ok']) {
        $login = auth_login((string) $_POST['email'], (string) $_POST['password']);
        if ($login['ok']) {
            flash_set('success', $res['role'] === 'admin'
                ? 'Account created with initial Administrator role.'
                : 'Welcome to SHADIX SOUL.');
            redirect('dashboard.php');
        }
        redirect('login.php');
    }
    $error = $res['error'];
}

$pageTitle = 'Create Account';
$isAppShell = false;
include __DIR__ . '/includes/header.php';
?>
<section class="auth-section">
  <div class="glass-card auth-card">
    <h1>Create Account</h1>
    <p class="muted">The first registered account becomes the platform administrator.</p>
    <?php if ($error !== ''): ?><div class="alert alert-error" role="alert"><?= e($error) ?></div><?php endif; ?>
    <form method="post" class="stack-form">
      <?= csrf_field() ?>
      <label>Display Name
        <input type="text" name="display_name" maxlength="100" required placeholder="Alex Verma">
      </label>
      <label>Username
        <input type="text" name="username" pattern="[a-zA-Z0-9_]{3,32}" required autocomplete="username" placeholder="alex_verma">
      </label>
      <label>Email Address
        <input type="email" name="email" required autocomplete="email" placeholder="alex@example.com">
      </label>
      <label>Password (min 8 characters)
        <input type="password" name="password" minlength="8" required autocomplete="new-password" placeholder="Choose a strong password">
      </label>
      <button type="submit" class="btn btn-primary btn-block">Create Account</button>
    </form>
    <div class="auth-links">
      <span>Already registered?</span>
      <a href="login.php">Sign In</a>
    </div>
  </div>
</section>
<?php include __DIR__ . '/includes/footer.php'; ?>
