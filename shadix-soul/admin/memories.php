<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../services/MemoryService.php';
$admin = require_admin();
$notice = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_require();
    if (($_POST['action'] ?? '') === 'purge_expired') {
        $purged = MemoryService::purgeExpired();
        log_admin_event((int) $admin['id'], 'memory_purge', "Purged {$purged} expired memory records");
        $notice = "Purged {$purged} expired memories.";
    } else {
        $days = max(0, min(3650, (int) ($_POST['memory_retention_days'] ?? 180)));
        $maxPerUser = max(10, min(2000, (int) ($_POST['max_memories_per_user'] ?? 150)));
        set_app_setting('memory_retention_days', (string) $days, 'int', (int) $admin['id']);
        set_app_setting('max_memories_per_user', (string) $maxPerUser, 'int', (int) $admin['id']);
        log_admin_event((int) $admin['id'], 'memory_policy_update', "Updated retention={$days}d max={$maxPerUser}");
        $notice = 'Memory retention policy saved.';
    }
}

$stats = db()->query('SELECT category, COUNT(*) AS cnt FROM soul_memories GROUP BY category ORDER BY cnt DESC')->fetchAll();
?>
<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Memory Policies — <?= e(APP_NAME) ?></title>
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
        <a href="memories.php" class="is-active">Memory Policies</a>
        <a href="settings.php">AI &amp; System</a>
        <a href="logs.php">Security Logs</a>
        <a href="../logout.php">Sign Out</a>
      </nav>
    </aside>
    <main class="admin-main">
      <h1>Memory Retention Policies</h1>
      <?php if ($notice !== ''): ?><div class="alert alert-info"><?= e($notice) ?></div><?php endif; ?>
      <div class="two-col-grid">
        <section class="glass-card">
          <form method="post" class="stack-form">
            <?= csrf_field() ?>
            <label>Retention Period (days, 0 = unlimited)
              <input type="number" name="memory_retention_days" min="0" max="3650" value="<?= e(app_setting('memory_retention_days', '180')) ?>">
            </label>
            <label>Max Memories Per User
              <input type="number" name="max_memories_per_user" min="10" max="2000" value="<?= e(app_setting('max_memories_per_user', '150')) ?>">
            </label>
            <button type="submit" class="btn btn-primary">Save Policy</button>
          </form>
          <hr class="hairline">
          <form method="post">
            <?= csrf_field() ?>
            <button type="submit" name="action" value="purge_expired" class="btn btn-secondary">Purge Expired Memories</button>
          </form>
        </section>
        <section class="glass-card">
          <h2>Aggregate Category Breakdown</h2>
          <p class="muted">Individual memory values remain private to each user.</p>
          <table class="data-table">
            <thead><tr><th>Category</th><th>Count</th></tr></thead>
            <tbody>
              <?php foreach ($stats as $row): ?>
                <tr><td><?= e($row['category']) ?></td><td class="tabular"><?= (int) $row['cnt'] ?></td></tr>
              <?php endforeach; ?>
            </tbody>
          </table>
        </section>
      </div>
    </main>
  </div>
</body>
</html>
