<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
$currentUser = require_auth();
$userId = (int) $currentUser['id'];
$message = '';
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_require();
    $displayName = trim((string) ($_POST['display_name'] ?? ''));
    $lang = ($_POST['preferred_language'] ?? 'en') === 'hi' ? 'hi' : 'en';
    if ($displayName === '') {
        $error = 'Display name cannot be empty.';
    } else {
        db()->prepare('UPDATE soul_users SET display_name = :d, preferred_language = :l WHERE id = :uid')
            ->execute([':d' => mb_substr($displayName, 0, 100, 'UTF-8'), ':l' => $lang, ':uid' => $userId]);
        $message = 'Profile updated.';
        $currentUser['display_name'] = $displayName;
        $currentUser['preferred_language'] = $lang;
    }
}

$pageTitle = 'Profile';
$activePage = 'profile';
$isAppShell = true;
include __DIR__ . '/includes/header.php';
?>
<section class="page-head">
  <div>
    <h1>User Profile</h1>
    <p class="muted">@<?= e($currentUser['username']) ?> &middot; Role: <?= e($currentUser['role']) ?></p>
  </div>
</section>

<section class="glass-card narrow-card">
  <?php if ($message !== ''): ?><div class="alert alert-info"><?= e($message) ?></div><?php endif; ?>
  <?php if ($error !== ''): ?><div class="alert alert-error"><?= e($error) ?></div><?php endif; ?>
  <form method="post" class="stack-form">
    <?= csrf_field() ?>
    <label>Display Name
      <input type="text" name="display_name" value="<?= e($currentUser['display_name']) ?>" required maxlength="100">
    </label>
    <label>Email Address
      <input type="email" value="<?= e($currentUser['email']) ?>" disabled>
    </label>
    <label>Preferred Language
      <select name="preferred_language">
        <option value="en" <?= $currentUser['preferred_language'] === 'en' ? 'selected' : '' ?>>English</option>
        <option value="hi" <?= $currentUser['preferred_language'] === 'hi' ? 'selected' : '' ?>>Hindi</option>
      </select>
    </label>
    <button type="submit" class="btn btn-primary">Save Profile</button>
  </form>
</section>
<?php include __DIR__ . '/includes/footer.php'; ?>
