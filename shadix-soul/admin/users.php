<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/auth.php';
$admin = require_admin();
$notice = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_require();
    $targetId = (int) ($_POST['user_id'] ?? 0);
    $action = (string) ($_POST['action'] ?? '');
    if ($targetId > 0 && $targetId !== (int) $admin['id']) {
        if ($action === 'suspend') {
            db()->prepare("UPDATE soul_users SET status = 'suspended' WHERE id = :id")->execute([':id' => $targetId]);
            log_admin_event((int) $admin['id'], 'user_suspend', "Suspended user #{$targetId}", 'user', $targetId);
            $notice = 'User suspended.';
        } elseif ($action === 'activate') {
            db()->prepare("UPDATE soul_users SET status = 'active' WHERE id = :id")->execute([':id' => $targetId]);
            log_admin_event((int) $admin['id'], 'user_activate', "Reactivated user #{$targetId}", 'user', $targetId);
            $notice = 'User reactivated.';
        }
    }
}

$users = db()->query('SELECT id, username, email, display_name, role, status, last_login_at, created_at FROM soul_users ORDER BY id DESC LIMIT 100')->fetchAll();
?>
<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Manage Users — <?= e(APP_NAME) ?></title>
  <link rel="stylesheet" href="../assets/css/style.css">
  <link rel="stylesheet" href="../assets/css/admin.css">
</head>
<body class="admin-body">
  <div class="admin-shell">
    <aside class="admin-sidebar">
      <a href="dashboard.php" class="brand-wordmark"><?= e(APP_NAME) ?></a>
      <nav>
        <a href="dashboard.php">Overview</a>
        <a href="users.php" class="is-active">Users</a>
        <a href="memories.php">Memory Policies</a>
        <a href="settings.php">AI &amp; System</a>
        <a href="logs.php">Security Logs</a>
        <a href="../logout.php">Sign Out</a>
      </nav>
    </aside>
    <main class="admin-main">
      <h1>User Management</h1>
      <?php if ($notice !== ''): ?><div class="alert alert-info"><?= e($notice) ?></div><?php endif; ?>
      <div class="glass-card table-wrap">
        <table class="data-table">
          <thead><tr><th>ID</th><th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Last Login</th><th>Action</th></tr></thead>
          <tbody>
            <?php foreach ($users as $u): ?>
              <tr>
                <td class="tabular"><?= (int) $u['id'] ?></td>
                <td><?= e($u['username']) ?></td>
                <td><?= e($u['email']) ?></td>
                <td><?= e($u['role']) ?></td>
                <td><?= e($u['status']) ?></td>
                <td class="tabular"><?= e($u['last_login_at'] ?? 'Never') ?></td>
                <td>
                  <?php if ((int) $u['id'] !== (int) $admin['id']): ?>
                    <form method="post">
                      <?= csrf_field() ?>
                      <input type="hidden" name="user_id" value="<?= (int) $u['id'] ?>">
                      <?php if ($u['status'] === 'active'): ?>
                        <button type="submit" name="action" value="suspend" class="btn btn-ghost danger-text">Suspend</button>
                      <?php else: ?>
                        <button type="submit" name="action" value="activate" class="btn btn-ghost">Activate</button>
                      <?php endif; ?>
                    </form>
                  <?php else: ?>
                    <span class="muted">You</span>
                  <?php endif; ?>
                </td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </main>
  </div>
</body>
</html>
