<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/services/EmotionService.php';
require_once __DIR__ . '/services/AIService.php';

$currentUser = require_auth();
$userId = (int) $currentUser['id'];
$emotionSettings = EmotionService::getSettings($userId);
$provider = AIService::getProviderStatus();
$convId = (int) ($_GET['id'] ?? 0);

$pageTitle = 'AI Chat';
$activePage = 'chat';
$isAppShell = true;
$extraScripts = ['assets/js/chat.js'];
include __DIR__ . '/includes/header.php';
?>
<div class="chat-workspace" data-conversation-id="<?= $convId ?>" data-emotion-state="<?= e($emotionSettings['active_state']) ?>">
  <header class="chat-header">
    <div>
      <h1>AI Chat</h1>
      <p class="muted">
        State: <span id="chat-emotion-label"><?= e(EmotionService::STATES[$emotionSettings['active_state']]['label'] ?? 'Neutral') ?></span>
        &middot; Provider: <?= e($provider['provider']) ?> (<?= e($provider['status']) ?>)
      </p>
    </div>
    <div class="chat-header-actions">
      <button type="button" id="chat-regenerate-btn" class="btn btn-secondary">Regenerate</button>
      <a href="chat.php" class="btn btn-ghost">New</a>
    </div>
  </header>

  <?php if ($provider['status'] !== 'online' && $provider['status'] !== 'configured'): ?>
    <div class="alert alert-warning" role="status">
      AI provider (<?= e($provider['provider']) ?>) is currently <strong><?= e($provider['status']) ?></strong>.
      Start Ollama locally or configure an API provider in Admin Settings. SHADIX SOUL never fabricates AI responses when offline.
    </div>
  <?php endif; ?>

  <div id="chat-messages" class="chat-messages" role="log" aria-live="polite" aria-label="Conversation messages">
    <div class="chat-empty">
      <p>Ask in English or Hindi. Saved memories and your configured response tone are applied when a live AI provider is connected.</p>
    </div>
  </div>

  <form id="chat-form" class="chat-composer">
    <label for="chat-input" class="sr-only">Message</label>
    <textarea id="chat-input" rows="1" placeholder="Type a message in English or Hindi..." required></textarea>
    <button type="button" id="chat-stop-btn" class="btn btn-secondary" hidden>Stop</button>
    <button type="submit" id="chat-send-btn" class="btn btn-primary">Send</button>
  </form>
</div>
<?php include __DIR__ . '/includes/footer.php'; ?>
