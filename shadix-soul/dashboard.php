<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/services/EmotionService.php';
require_once __DIR__ . '/services/AIService.php';

$currentUser = require_auth();
$userId = (int) $currentUser['id'];
$emotionSettings = EmotionService::getSettings($userId);
$provider = AIService::getProviderStatus();

$convCount = db()->prepare('SELECT COUNT(*) FROM soul_conversations WHERE user_id = :uid');
$convCount->execute([':uid' => $userId]);
$totalConversations = (int) $convCount->fetchColumn();

$msgCount = db()->prepare('SELECT COUNT(*) FROM soul_messages WHERE user_id = :uid');
$msgCount->execute([':uid' => $userId]);
$totalMessages = (int) $msgCount->fetchColumn();

$memCount = db()->prepare('SELECT COUNT(*) FROM soul_memories WHERE user_id = :uid AND is_active = 1');
$memCount->execute([':uid' => $userId]);
$totalMemories = (int) $memCount->fetchColumn();

$recentStmt = db()->prepare('SELECT id, title, context_type, updated_at FROM soul_conversations WHERE user_id = :uid ORDER BY updated_at DESC LIMIT 6');
$recentStmt->execute([':uid' => $userId]);
$recentConversations = $recentStmt->fetchAll();

$activeState = $emotionSettings['active_state'] ?? 'neutral';
$pageTitle = 'Dashboard';
$activePage = 'dashboard';
$isAppShell = true;
include __DIR__ . '/includes/header.php';
?>
<section class="page-head">
  <div>
    <h1>Welcome, <?= e($currentUser['display_name']) ?></h1>
    <p class="muted">Active response state: <?= e(EmotionService::STATES[$activeState]['label'] ?? 'Neutral') ?> &middot; Provider: <?= e($provider['provider']) ?> (<?= e($provider['status']) ?>)</p>
  </div>
  <a href="chat.php" class="btn btn-primary">New Chat</a>
</section>

<div class="stat-grid">
  <article class="glass-card stat-card">
    <span class="stat-label">Conversations</span>
    <strong class="stat-value tabular"><?= $totalConversations ?></strong>
  </article>
  <article class="glass-card stat-card">
    <span class="stat-label">Messages</span>
    <strong class="stat-value tabular"><?= $totalMessages ?></strong>
  </article>
  <article class="glass-card stat-card">
    <span class="stat-label">Active Memories</span>
    <strong class="stat-value tabular"><?= $totalMemories ?></strong>
  </article>
  <article class="glass-card stat-card">
    <span class="stat-label">Response State</span>
    <strong class="stat-value"><?= e(EmotionService::STATES[$activeState]['label'] ?? 'Neutral') ?></strong>
  </article>
</div>

<div class="two-col-grid">
  <section class="glass-card">
    <div class="card-head">
      <h2>Recent Conversations</h2>
      <a href="history.php" class="text-link">View all</a>
    </div>
    <?php if ($recentConversations === []): ?>
      <p class="empty-copy">No saved conversations yet. Start a chat to begin.</p>
    <?php else: ?>
      <ul class="clean-list">
        <?php foreach ($recentConversations as $c): ?>
          <li>
            <a href="chat.php?id=<?= (int) $c['id'] ?>" class="list-row">
              <span><?= e($c['title']) ?></span>
              <span class="muted"><?= e($c['context_type']) ?> &middot; <?= e(substr((string) $c['updated_at'], 0, 10)) ?></span>
            </a>
          </li>
        <?php endforeach; ?>
      </ul>
    <?php endif; ?>
  </section>

  <section class="glass-card avatar-panel">
    <div class="avatar-core state-<?= e($activeState) ?> state-idle" aria-label="Holographic assistant avatar">
      <div class="avatar-ring ring-outer"></div>
      <div class="avatar-ring ring-inner"></div>
      <div class="avatar-nucleus">S</div>
    </div>
    <p class="muted">Simulated state only — never real consciousness.</p>
    <div class="quick-actions">
      <a href="voice.php" class="btn btn-secondary">Voice</a>
      <a href="memory.php" class="btn btn-secondary">Memory</a>
      <a href="emotions.php" class="btn btn-secondary">Tone</a>
      <a href="code.php" class="btn btn-secondary">Code</a>
    </div>
  </section>
</div>
<?php include __DIR__ . '/includes/footer.php'; ?>
