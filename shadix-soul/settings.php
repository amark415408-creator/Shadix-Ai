<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
$currentUser = require_auth();
$userId = (int) $currentUser['id'];
$cfg = user_settings($userId);

$pageTitle = 'Settings';
$activePage = 'settings';
$isAppShell = true;
include __DIR__ . '/includes/header.php';
?>
<section class="page-head">
  <div>
    <h1>Workspace Settings</h1>
    <p class="muted">Personalize appearance, privacy, conversation history, and memory preferences.</p>
  </div>
</section>

<section class="glass-card narrow-card">
  <form id="settings-form" class="stack-form">
    <label>Color Theme
      <select id="setting-theme">
        <option value="dark" <?= ($cfg['theme'] ?? 'dark') === 'dark' ? 'selected' : '' ?>>Dark (Deep Obsidian)</option>
        <option value="light" <?= ($cfg['theme'] ?? 'dark') === 'light' ? 'selected' : '' ?>>Light</option>
      </select>
    </label>
    <label class="checkbox-row">
      <input type="checkbox" id="setting-save-conv" <?= !empty($cfg['save_conversations']) ? 'checked' : '' ?>>
      <span>Save conversation history in MySQL</span>
    </label>
    <label class="checkbox-row">
      <input type="checkbox" id="setting-memory-enabled" <?= !empty($cfg['memory_enabled']) ? 'checked' : '' ?>>
      <span>Enable persistent memory retrieval</span>
    </label>
    <label class="checkbox-row">
      <input type="checkbox" id="setting-reduced-motion" <?= !empty($cfg['reduced_motion']) ? 'checked' : '' ?>>
      <span>Reduce interface animations</span>
    </label>
    <label>Default Code Language
      <select id="setting-code-lang">
        <?php foreach (['html','css','javascript','php','mysql','python','java','xml','c','cpp'] as $l): ?>
          <option value="<?= e($l) ?>" <?= ($cfg['default_code_language'] ?? 'php') === $l ? 'selected' : '' ?>><?= e(strtoupper($l)) ?></option>
        <?php endforeach; ?>
      </select>
    </label>
    <button type="submit" class="btn btn-primary">Save Settings</button>
    <p id="settings-feedback" class="muted"></p>
  </form>
</section>
<?php include __DIR__ . '/includes/footer.php'; ?>
