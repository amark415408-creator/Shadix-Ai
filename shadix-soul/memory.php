<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/services/MemoryService.php';

$currentUser = require_auth();
$userCfg = user_settings((int) $currentUser['id']);
$retentionDays = (int) app_setting('memory_retention_days', '180');

$pageTitle = 'AI Memory';
$activePage = 'memory';
$isAppShell = true;
$extraScripts = ['assets/js/memory.js'];
include __DIR__ . '/includes/header.php';
?>
<section class="page-head">
  <div>
    <h1>Persistent Memory</h1>
    <p class="muted">Explicit preferences and facts stored separately from conversation history. Retention policy: <?= $retentionDays > 0 ? $retentionDays . ' days' : 'Unlimited' ?>.</p>
  </div>
  <label class="toggle-row">
    <input type="checkbox" id="memory-enabled-toggle" <?= !empty($userCfg['memory_enabled']) ? 'checked' : '' ?>>
    <span>Memory Enabled</span>
  </label>
</section>

<div class="alert alert-info">
  Sensitive values (passwords, API keys, card numbers, government IDs) are blocked automatically. You can inspect, edit, or delete every remembered item here.
</div>

<div class="two-col-grid">
  <section class="glass-card">
    <h2 id="memory-form-title">Add Memory</h2>
    <form id="memory-form" class="stack-form">
      <input type="hidden" id="memory-id" value="">
      <label>Category
        <select id="memory-category">
          <?php foreach (MemoryService::CATEGORIES as $cat): ?>
            <option value="<?= e($cat) ?>"><?= e(ucfirst($cat)) ?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <label>Label
        <input type="text" id="memory-key" maxlength="120" required placeholder="e.g. Preferred language">
      </label>
      <label>Value
        <textarea id="memory-value" rows="3" maxlength="2000" required placeholder="e.g. Reply in concise English with Hindi terms when helpful."></textarea>
      </label>
      <label>Importance (1–5)
        <input type="number" id="memory-importance" min="1" max="5" value="3">
      </label>
      <div class="btn-row">
        <button type="submit" class="btn btn-primary">Save Memory</button>
        <button type="button" id="memory-cancel-edit" class="btn btn-ghost" hidden>Cancel</button>
      </div>
    </form>
  </section>

  <section class="glass-card">
    <div class="card-head">
      <h2>Saved Memories</h2>
      <input type="search" id="memory-search" placeholder="Search memories..." aria-label="Search memories">
    </div>
    <div id="memory-list" class="clean-list-wrap">Loading memories...</div>
  </section>
</div>
<?php include __DIR__ . '/includes/footer.php'; ?>
