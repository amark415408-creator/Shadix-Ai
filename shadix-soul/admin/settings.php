<?php
declare(strict_types=1);
require_once __DIR__ . '/../includes/auth.php';
require_once __DIR__ . '/../services/OllamaService.php';
require_once __DIR__ . '/../services/EmotionService.php';

$admin = require_admin();
$notice = '';
$testResult = null;

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    csrf_require();
    if (($_POST['action'] ?? '') === 'test_ollama') {
        $url = trim((string) ($_POST['ollama_base_url'] ?? app_setting('ollama_base_url', 'http://127.0.0.1:11434')));
        $model = trim((string) ($_POST['ollama_model'] ?? app_setting('ollama_model', 'llama3.2')));
        $testResult = (new OllamaService($url, $model, 8))->testConnection();
    } else {
        $provider = in_array($_POST['ai_provider'] ?? 'ollama', ['ollama', 'openai_compat', 'disabled'], true) ? (string) $_POST['ai_provider'] : 'ollama';
        set_app_setting('ai_provider', $provider, 'string', (int) $admin['id']);
        set_app_setting('ollama_base_url', trim((string) ($_POST['ollama_base_url'] ?? '')), 'string', (int) $admin['id']);
        set_app_setting('ollama_model', trim((string) ($_POST['ollama_model'] ?? 'llama3.2')), 'string', (int) $admin['id']);
        set_app_setting('openai_compat_base_url', trim((string) ($_POST['openai_compat_base_url'] ?? '')), 'string', (int) $admin['id']);
        set_app_setting('openai_compat_model', trim((string) ($_POST['openai_compat_model'] ?? '')), 'string', (int) $admin['id']);
        set_app_setting('default_emotion_state', isset(EmotionService::STATES[$_POST['default_emotion_state'] ?? 'neutral']) ? (string) $_POST['default_emotion_state'] : 'neutral', 'string', (int) $admin['id']);
        set_app_setting('maintenance_mode', !empty($_POST['maintenance_mode']) ? '1' : '0', 'bool', (int) $admin['id']);
        set_app_setting('allow_public_registration', !empty($_POST['allow_public_registration']) ? '1' : '0', 'bool', (int) $admin['id']);
        log_admin_event((int) $admin['id'], 'settings_update', "Updated AI provider={$provider} and system controls");
        $notice = 'System settings saved.';
    }
}
?>
<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>System Settings — <?= e(APP_NAME) ?></title>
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
        <a href="memories.php">Memory Policies</a>
        <a href="settings.php" class="is-active">AI &amp; System</a>
        <a href="logs.php">Security Logs</a>
        <a href="../logout.php">Sign Out</a>
      </nav>
    </aside>
    <main class="admin-main">
      <h1>AI Provider &amp; System Controls</h1>
      <?php if ($notice !== ''): ?><div class="alert alert-info"><?= e($notice) ?></div><?php endif; ?>
      <?php if ($testResult !== null): ?>
        <div class="alert <?= $testResult['ok'] ? 'alert-info' : 'alert-error' ?>">
          Ollama Test: <?= e($testResult['status']) ?>
          <?= !empty($testResult['error']) ? ' — ' . e($testResult['error']) : '' ?>
          <?= !empty($testResult['models']) ? ' (Models: ' . e(implode(', ', $testResult['models'])) . ')' : '' ?>
        </div>
      <?php endif; ?>
      <form method="post" class="glass-card stack-form">
        <?= csrf_field() ?>
        <label>Active AI Provider
          <select name="ai_provider">
            <?php foreach (['ollama' => 'Ollama (Optional Local)', 'openai_compat' => 'OpenAI-Compatible API', 'disabled' => 'Disabled'] as $k => $lbl): ?>
              <option value="<?= e($k) ?>" <?= app_setting('ai_provider', 'ollama') === $k ? 'selected' : '' ?>><?= e($lbl) ?></option>
            <?php endforeach; ?>
          </select>
        </label>
        <label>Ollama Server URL
          <input type="url" name="ollama_base_url" value="<?= e(app_setting('ollama_base_url', 'http://127.0.0.1:11434')) ?>">
        </label>
        <label>Ollama Model
          <input type="text" name="ollama_model" value="<?= e(app_setting('ollama_model', 'llama3.2')) ?>">
        </label>
        <label>OpenAI-Compatible Base URL (API key set in server env <code>OPENAI_COMPAT_API_KEY</code>)
          <input type="url" name="openai_compat_base_url" value="<?= e(app_setting('openai_compat_base_url', '')) ?>" placeholder="https://api.example.com/v1">
        </label>
        <label>OpenAI-Compatible Model
          <input type="text" name="openai_compat_model" value="<?= e(app_setting('openai_compat_model', '')) ?>">
        </label>
        <label>Default Emotion Response State
          <select name="default_emotion_state">
            <?php foreach (EmotionService::STATES as $k => $meta): ?>
              <option value="<?= e($k) ?>" <?= app_setting('default_emotion_state', 'neutral') === $k ? 'selected' : '' ?>><?= e($meta['label']) ?></option>
            <?php endforeach; ?>
          </select>
        </label>
        <label class="checkbox-row">
          <input type="checkbox" name="maintenance_mode" <?= app_setting('maintenance_mode', '0') === '1' ? 'checked' : '' ?>>
          <span>Enable maintenance mode</span>
        </label>
        <label class="checkbox-row">
          <input type="checkbox" name="allow_public_registration" <?= app_setting('allow_public_registration', '1') === '1' ? 'checked' : '' ?>>
          <span>Allow public registration</span>
        </label>
        <div class="btn-row">
          <button type="submit" name="action" value="save" class="btn btn-primary">Save Configuration</button>
          <button type="submit" name="action" value="test_ollama" class="btn btn-secondary">Test Ollama Connection</button>
        </div>
      </form>
    </main>
  </div>
</body>
</html>
