<?php
declare(strict_types=1);

$navItems = [
    ['id' => 'dashboard', 'href' => 'dashboard.php', 'label' => 'Dashboard'],
    ['id' => 'chat', 'href' => 'chat.php', 'label' => 'Chat'],
    ['id' => 'voice', 'href' => 'voice.php', 'label' => 'Voice'],
    ['id' => 'memory', 'href' => 'memory.php', 'label' => 'Memory'],
    ['id' => 'emotions', 'href' => 'emotions.php', 'label' => 'Emotions'],
    ['id' => 'history', 'href' => 'history.php', 'label' => 'History'],
    ['id' => 'code', 'href' => 'code.php', 'label' => 'Code'],
    ['id' => 'profile', 'href' => 'profile.php', 'label' => 'Profile'],
    ['id' => 'settings', 'href' => 'settings.php', 'label' => 'Settings'],
];
?>
<aside class="desktop-sidebar" aria-label="Workspace Navigation">
  <div class="sidebar-brand">
    <a href="dashboard.php" class="brand-wordmark"><?= e(APP_NAME) ?></a>
    <p class="brand-tagline"><?= e(APP_TAGLINE) ?></p>
  </div>
  <nav class="sidebar-nav">
    <?php foreach ($navItems as $item): ?>
      <a href="<?= e($item['href']) ?>" class="sidebar-link <?= $activePage === $item['id'] ? 'is-active' : '' ?>" <?= $activePage === $item['id'] ? 'aria-current="page"' : '' ?>>
        <?= e($item['label']) ?>
      </a>
    <?php endforeach; ?>
    <?php if (($currentUser['role'] ?? '') === 'admin'): ?>
      <a href="admin/dashboard.php" class="sidebar-link sidebar-admin-link">Admin Panel</a>
    <?php endif; ?>
  </nav>
  <div class="sidebar-footer">
    <button type="button" class="btn btn-ghost sidebar-theme-btn" data-theme-toggle>Switch Theme</button>
    <a href="logout.php" class="sidebar-link sidebar-logout">Sign Out</a>
  </div>
</aside>
