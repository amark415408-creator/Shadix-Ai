<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../services/AIService.php';

$admin = require_admin();
$stats = [
    'users' => (int) db()->query('SELECT COUNT(*) FROM soul_users')->fetchColumn(),
    'suspended' => (int) db()->query("SELECT COUNT(*) FROM soul_users WHERE status = 'suspended'")->fetchColumn(),
    'conversations' => (int) db()->query('SELECT COUNT(*) FROM soul_conversations')->fetchColumn(),
    'memories' => (int) db()->query('SELECT COUNT(*) FROM soul_memories')->fetchColumn(),
];
$provider = AIService::getProviderStatus();
$maintenance = app_setting('maintenance_mode', '0') === '1';
?>
<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Admin Dashboard — <?= e(APP_NAME) ?></title>
  <link rel="stylesheet" href="../assets/css/style.css">
  <link rel="stylesheet" href="../assets/css/admin.css">
</head>
<body class="admin-body">
  <div class="admin-shell">
    <aside class="admin-sidebar">
      <a href="dashboard.php" class="brand-wordmark"><?= e(APP_NAME) ?></a>
      <nav>
        <a href="dashboard.php" class="is-active">Overview</a>
        <a href="users.php">Users</a>
        <a href="memories.php">Memory Policies</a>
        <a href="settings.php">AI &amp; System</a>
        <a href="logs.php">Security Logs</a>
        <a href="../dashboard.php">User Workspace</a>
        <a href="../logout.php">Sign Out</a>
      </nav>
    </aside>
    <main class="admin-main">
      <h1>Admin Overview</h1>
      <p class="muted">Signed in as <?= e($admin['display_name']) ?> &middot; Maintenance: <?= $maintenance ? 'Active' : 'Off' ?> &middot; AI Provider: <?= e($provider['provider']) ?> (<?= e($provider['status']) ?>)</p>
      <div class="stat-grid">
        <article class="glass-card stat-card"><span class="stat-label">Total Users</span><strong class="stat-value tabular"><?= $stats['users'] ?></strong></article>
        <article class="glass-card stat-card"><span class="stat-label">Suspended</span><strong class="stat-value tabular"><?= $stats['suspended'] ?></strong></article>
        <article class="glass-card stat-card"><span class="stat-label">Conversations</span><strong class="stat-value tabular"><?= $stats['conversations'] ?></strong></article>
        <article class="glass-card stat-card"><span class="stat-label">Saved Memories</span><strong class="stat-value tabular"><?= $stats['memories'] ?></strong></article>
      </div>
      <section class="glass-card">
        <h2>Privacy Safeguard</h2>
        <p class="muted">By design, the admin console displays aggregate metrics and policy controls only. Private user conversation transcripts are not exposed in admin views.</p>
      </section>
    </main>
  </div>
</body>
</html>
