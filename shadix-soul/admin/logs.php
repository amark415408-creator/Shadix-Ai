<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/auth.php';
require_admin();
$logs = db()->query(
    'SELECT l.id, l.action, l.summary, l.ip_address, l.created_at, u.username
     FROM soul_admin_logs l
     LEFT JOIN soul_users u ON u.id = l.admin_user_id
     ORDER BY l.id DESC LIMIT 100'
)->fetchAll();
?>
<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Security Logs — <?= e(APP_NAME) ?></title>
  <link rel="stylesheet" href="../assets/css/style.css">
  <link rel="stylesheet" href="../assets/css/admin.css">
</head>
<body class="admin-body">
  <div class="admin-shell">
    <aside class="admin-sidebar">
      <a href="dashboard.php" class="brand-wordmark"><?= e(APP_NAME) ?></a>
      <nav>
        <a href="dashboard.php">Overview</a>
        <a href="users.php">Users</a>
        <a href="memories.php">Memory Policies</a>
        <a href="settings.php">AI &amp; System</a>
        <a href="logs.php" class="is-active">Security Logs</a>
        <a href="../logout.php">Sign Out</a>
      </nav>
    </aside>
    <main class="admin-main">
      <h1>Security &amp; Audit Logs</h1>
      <p class="muted">Passwords, API keys, and private chat messages are never recorded in logs.</p>
      <div class="glass-card table-wrap">
        <table class="data-table">
          <thead><tr><th>Time (UTC)</th><th>Admin</th><th>Action</th><th>Summary</th><th>IP</th></tr></thead>
          <tbody>
            <?php foreach ($logs as $row): ?>
              <tr>
                <td class="tabular"><?= e($row['created_at']) ?></td>
                <td><?= e($row['username'] ?? 'system') ?></td>
                <td><?= e($row['action']) ?></td>
                <td><?= e($row['summary']) ?></td>
                <td class="tabular"><?= e($row['ip_address'] ?? '-') ?></td>
              </tr>
            <?php endforeach; ?>
          </tbody>
        </table>
      </div>
    </main>
  </div>
</body>
</html>
