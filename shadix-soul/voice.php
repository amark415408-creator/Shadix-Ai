<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';
$currentUser = require_auth();
$stmt = db()->prepare('SELECT * FROM soul_voice_settings WHERE user_id = :uid LIMIT 1');
$stmt->execute([':uid' => (int) $currentUser['id']]);
$voiceCfg = $stmt->fetch() ?: ['language' => 'en-US', 'speech_rate' => 1.0, 'speech_pitch' => 1.0, 'auto_speak_replies' => 0, 'muted' => 0];

$pageTitle = 'Voice Assistant';
$activePage = 'voice';
$isAppShell = true;
$extraScripts = ['assets/js/voice.js'];
include __DIR__ . '/includes/header.php';
?>
<section class="page-head">
  <div>
    <h1>Voice Assistant</h1>
    <p class="muted">Microphone activates only after explicit permission. Requires HTTPS in production.</p>
  </div>
</section>

<div class="two-col-grid">
  <section class="glass-card voice-stage">
    <div id="voice-avatar" class="avatar-core state-curious state-idle" aria-live="polite">
      <div class="avatar-ring ring-outer"></div>
      <div class="avatar-ring ring-inner"></div>
      <div class="avatar-nucleus">S</div>
    </div>
    <p id="voice-status" class="voice-status">Idle — ready when you are</p>
    <canvas id="voice-waveform" class="voice-waveform" width="420" height="80" aria-label="Audio waveform visualization"></canvas>
    <div class="voice-controls">
      <button type="button" id="voice-mic-btn" class="btn btn-primary">Start Listening</button>
      <button type="button" id="voice-stop-btn" class="btn btn-secondary">Stop</button>
      <button type="button" id="voice-mute-btn" class="btn btn-ghost" aria-pressed="<?= !empty($voiceCfg['muted']) ? 'true' : 'false' ?>">
        <?= !empty($voiceCfg['muted']) ? 'Unmute' : 'Mute' ?>
      </button>
    </div>
    <form id="voice-text-form" class="voice-text-fallback">
      <label for="voice-text-input" class="sr-only">Text fallback</label>
      <input type="text" id="voice-text-input" placeholder="Text input always available (Hindi / English)...">
      <button type="submit" class="btn btn-secondary">Send</button>
    </form>
  </section>

  <section class="glass-card">
    <h2>Voice Settings</h2>
    <form id="voice-settings-form" class="stack-form">
      <label>Language
        <select id="voice-language">
          <option value="en-US" <?= ($voiceCfg['language'] ?? '') === 'en-US' ? 'selected' : '' ?>>English (US)</option>
          <option value="en-IN" <?= ($voiceCfg['language'] ?? '') === 'en-IN' ? 'selected' : '' ?>>English (India)</option>
          <option value="hi-IN" <?= ($voiceCfg['language'] ?? '') === 'hi-IN' ? 'selected' : '' ?>>Hindi (India)</option>
        </select>
      </label>
      <label>Speech Synthesis Voice
        <select id="voice-name"><option value="">Browser Default</option></select>
      </label>
      <label>Speed (<span id="voice-rate-val"><?= e((string) ($voiceCfg['speech_rate'] ?? '1.0')) ?></span>x)
        <input type="range" id="voice-rate" min="0.5" max="2.0" step="0.1" value="<?= e((string) ($voiceCfg['speech_rate'] ?? '1.0')) ?>">
      </label>
      <label>Pitch (<span id="voice-pitch-val"><?= e((string) ($voiceCfg['speech_pitch'] ?? '1.0')) ?></span>)
        <input type="range" id="voice-pitch" min="0.5" max="2.0" step="0.1" value="<?= e((string) ($voiceCfg['speech_pitch'] ?? '1.0')) ?>">
      </label>
      <label class="checkbox-row">
        <input type="checkbox" id="voice-auto-speak" <?= !empty($voiceCfg['auto_speak_replies']) ? 'checked' : '' ?>>
        <span>Auto-speak replies</span>
      </label>
      <button type="submit" class="btn btn-primary">Save Voice Settings</button>
    </form>
    <p id="voice-compat-note" class="muted"></p>
  </section>
</div>
<?php include __DIR__ . '/includes/footer.php'; ?>
