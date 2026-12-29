<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';

$currentUser = current_user();
$pageTitle = 'Home';
$isAppShell = false;
include __DIR__ . '/includes/header.php';
?>
<section class="hero-section">
  <div class="hero-content">
    <p class="hero-kicker">Bilingual AI Assistant &middot; PHP 8+ &amp; MySQL</p>
    <h1 class="hero-title"><?= e(APP_NAME) ?></h1>
    <p class="hero-tagline"><?= e(APP_TAGLINE) ?></p>
    <p class="hero-copy">
      A modular, mobile-first AI workspace uniting persistent user memory, configurable conversational emotion states,
      Hindi and English voice interaction, a sandboxed code workbench, and optional local Ollama inference.
    </p>
    <div class="hero-actions">
      <?php if ($currentUser): ?>
        <a href="dashboard.php" class="btn btn-primary">Open Dashboard</a>
        <a href="chat.php" class="btn btn-secondary">Start Chat</a>
      <?php else: ?>
        <a href="register.php" class="btn btn-primary">Create Account</a>
        <a href="login.php" class="btn btn-secondary">Sign In</a>
      <?php endif; ?>
    </div>
  </div>
  <div class="hero-avatar-wrap" aria-hidden="true">
    <div class="avatar-core state-curious state-idle">
      <div class="avatar-ring ring-outer"></div>
      <div class="avatar-ring ring-inner"></div>
      <div class="avatar-nucleus">S</div>
    </div>
  </div>
</section>

<section id="capabilities" class="landing-section">
  <h2 class="section-heading">Core Capabilities</h2>
  <div class="feature-grid">
    <article class="glass-card">
      <h3>Persistent Memory</h3>
      <p>Keep explicit user preferences and approved facts isolated from raw conversation history with retention policies.</p>
    </article>
    <article class="glass-card">
      <h3>Simulated Emotion States</h3>
      <p>Switch between seven transparent conversational tones — Neutral, Happy, Calm, Curious, Encouraging, Concerned, and Professional.</p>
    </article>
    <article class="glass-card">
      <h3>Hindi &amp; English Voice</h3>
      <p>Explicit-permission microphone capture, Web Speech recognition, SpeechSynthesis playback, and responsive waveform feedback.</p>
    </article>
    <article class="glass-card">
      <h3>Sandboxed Code Assistant</h3>
      <p>Generate, inspect, copy, and download HTML, CSS, JS, PHP, MySQL, Python, Java, XML, C, and C++ with isolated HTML previews.</p>
    </article>
    <article class="glass-card">
      <h3>Optional Ollama Engine</h3>
      <p>Connect your local Ollama server via PHP cURL with timeouts and honest offline reporting — never fabricated replies.</p>
    </article>
    <article class="glass-card">
      <h3>Hardened Admin Panel</h3>
      <p>Manage user roles, account suspension, memory retention rules, maintenance mode, and security logs behind CSRF protection.</p>
    </article>
  </div>
</section>

<section id="architecture" class="landing-section">
  <h2 class="section-heading">Security &amp; Stack</h2>
  <div class="spec-row">
    <div><strong>Backend</strong><span>PHP 8+ Modular</span></div>
    <div><strong>Database</strong><span>MySQL 8 / InnoDB / PDO</span></div>
    <div><strong>Frontend</strong><span>HTML5, CSS3, Vanilla JS</span></div>
    <div><strong>Inference</strong><span>Ollama Optional</span></div>
  </div>
</section>
<?php include __DIR__ . '/includes/footer.php'; ?>
