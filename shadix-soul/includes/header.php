<?php
declare(strict_types=1);

$pageTitle = $pageTitle ?? APP_NAME;
$activePage = $activePage ?? 'dashboard';
$currentUser = $currentUser ?? current_user();
$userCfg = $currentUser ? user_settings((int) $currentUser['id']) : ['theme' => 'dark', 'reduced_motion' => 0];
$theme = ($userCfg['theme'] ?? 'dark') === 'light' ? 'light' : 'dark';
$isAppShell = !empty($isAppShell);
$flashes = flash_pull();
?>
<!doctype html>
<html lang="<?= e($currentUser['preferred_language'] ?? 'en') ?>" data-theme="<?= e($theme) ?>">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="csrf-token" content="<?= e(csrf_token()) ?>">
  <title><?= e($pageTitle) ?> — <?= e(APP_NAME) ?></title>
  <meta name="description" content="<?= e(APP_TAGLINE) ?>">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Outfit:wght@500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="assets/css/style.css">
  <link rel="stylesheet" href="assets/css/mobile.css">
</head>
<body class="<?= !empty($userCfg['reduced_motion']) ? 'reduced-motion' : '' ?> <?= $isAppShell ? 'app-shell-body' : 'public-body' ?>">
  <div id="page-loader" class="page-loader" aria-hidden="true">
    <div class="loader-ring"></div>
    <span class="loader-text"><?= e(APP_NAME) ?></span>
  </div>
  <a href="#main-content" class="skip-link">Skip to content</a>
  <?php if ($flashes !== []): ?>
    <div class="toast-stack" role="status" aria-live="polite">
      <?php foreach ($flashes as $f): ?>
        <div class="toast toast-<?= e($f['type']) ?>"><?= e($f['message']) ?></div>
      <?php endforeach; ?>
    </div>
  <?php endif; ?>
  <?php if ($isAppShell): ?>
    <div class="shell-layout">
      <?php include __DIR__ . '/sidebar.php'; ?>
      <div class="shell-main">
        <header class="mobile-topbar" role="banner">
          <a href="dashboard.php" class="brand-wordmark"><?= e(APP_NAME) ?></a>
          <div class="topbar-actions">
            <button type="button" id="theme-toggle" class="icon-btn" aria-label="Toggle color theme">Theme</button>
            <a href="profile.php" class="icon-btn" aria-label="User profile"><?= e(strtoupper(substr((string) ($currentUser['display_name'] ?? 'U'), 0, 1))) ?></a>
          </div>
        </header>
        <main id="main-content" class="shell-content">
  <?php else: ?>
    <header class="public-header">
      <a href="index.php" class="brand-wordmark"><?= e(APP_NAME) ?></a>
      <nav class="public-nav" aria-label="Primary">
        <a href="index.php#capabilities">Capabilities</a>
        <a href="index.php#architecture">Architecture</a>
        <a href="login.php">Sign In</a>
      </nav>
      <a href="register.php" class="btn btn-primary">Get Started</a>
    </header>
    <main id="main-content" class="public-main">
  <?php endif; ?>
