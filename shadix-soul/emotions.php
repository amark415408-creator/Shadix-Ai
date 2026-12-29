<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
require_once __DIR__ . '/services/EmotionService.php';

$currentUser = require_auth();
$cfg = EmotionService::getSettings((int) $currentUser['id']);
$activeState = $cfg['active_state'] ?? 'neutral';

$pageTitle = 'Emotion Settings';
$activePage = 'emotions';
$isAppShell = true;
$extraScripts = ['assets/js/emotions.js'];
include __DIR__ . '/includes/header.php';
?>
<section class="page-head">
  <div>
    <h1>Emotional Response States</h1>
    <p class="muted">Configurable conversational tone simulation — never real feelings, consciousness, or medical diagnosis.</p>
  </div>
  <button type="button" id="emotion-reset-btn" class="btn btn-secondary">Reset Defaults</button>
</section>

<div class="two-col-grid">
  <section class="glass-card avatar-panel">
    <div id="emotion-avatar" class="avatar-core state-<?= e($activeState) ?> state-idle">
      <div class="avatar-ring ring-outer"></div>
      <div class="avatar-ring ring-inner"></div>
      <div class="avatar-nucleus">S</div>
    </div>
    <p>Active state: <strong id="emotion-active-label"><?= e(EmotionService::STATES[$activeState]['label'] ?? 'Neutral') ?></strong></p>

    <div class="state-grid" role="radiogroup" aria-label="Select conversational response state">
      <?php foreach (EmotionService::STATES as $key => $meta): ?>
        <button type="button" class="state-chip <?= $activeState === $key ? 'is-active' : '' ?>" data-state="<?= e($key) ?>" data-color="<?= e($meta['color']) ?>">
          <?= e($meta['label']) ?>
        </button>
      <?php endforeach; ?>
    </div>
  </section>

  <section class="glass-card">
    <h2>Tone Personalization</h2>
    <form id="emotion-form" class="stack-form">
      <input type="hidden" id="emotion-state-input" value="<?= e($activeState) ?>">
      <label>Response Tone
        <select id="emotion-tone">
          <?php foreach (EmotionService::TONES as $t): ?>
            <option value="<?= e($t) ?>" <?= ($cfg['response_tone'] ?? 'balanced') === $t ? 'selected' : '' ?>><?= e(ucfirst($t)) ?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <label>Intensity (<span id="emotion-intensity-val"><?= (int) ($cfg['intensity'] ?? 60) ?></span>%)
        <input type="range" id="emotion-intensity" min="0" max="100" value="<?= (int) ($cfg['intensity'] ?? 60) ?>">
      </label>
      <label class="checkbox-row">
        <input type="checkbox" id="emotion-auto-detect" <?= !empty($cfg['auto_sentiment_detect']) ? 'checked' : '' ?>>
        <span>Enable optional keyword sentiment detection</span>
      </label>
      <label class="checkbox-row">
        <input type="checkbox" id="emotion-show-indicator" <?= !empty($cfg['show_emotion_indicator']) ? 'checked' : '' ?>>
        <span>Show emotion state indicator in chat</span>
      </label>
      <label class="checkbox-row">
        <input type="checkbox" id="emotion-glow-sync" <?= !empty($cfg['avatar_glow_sync']) ? 'checked' : '' ?>>
        <span>Sync avatar glow with active state</span>
      </label>
      <button type="submit" class="btn btn-primary">Save Settings</button>
    </form>

    <hr class="hairline">
    <h3>Test Sentiment Detection</h3>
    <form id="sentiment-test-form" class="inline-form">
      <input type="text" id="sentiment-sample" placeholder="Enter sample text (EN/HI)..." aria-label="Sample text for sentiment test">
      <button type="submit" class="btn btn-secondary">Analyze</button>
    </form>
    <p id="sentiment-result" class="muted"></p>
  </section>
</div>
<?php include __DIR__ . '/includes/footer.php'; ?>
