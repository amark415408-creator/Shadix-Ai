<?php
declare(strict_types=1);
$extraScripts = $extraScripts ?? [];
?>
  </main>
  <?php if (!empty($isAppShell)): ?>
      <footer class="shell-footer">
        <span><?= e(APP_NAME) ?> &middot; <?= e(APP_TAGLINE) ?></span>
        <nav aria-label="Footer">
          <a href="settings.php">Settings</a>
          <a href="profile.php">Account</a>
          <a href="logout.php">Sign Out</a>
        </nav>
      </footer>
    </div>
  </div>
  <nav class="mobile-bottom-nav" aria-label="Mobile Navigation">
    <a href="dashboard.php" class="bottom-nav-item <?= ($activePage ?? '') === 'dashboard' ? 'is-active' : '' ?>">Home</a>
    <a href="chat.php" class="bottom-nav-item <?= ($activePage ?? '') === 'chat' ? 'is-active' : '' ?>">Chat</a>
    <a href="voice.php" class="bottom-nav-item <?= ($activePage ?? '') === 'voice' ? 'is-active' : '' ?>">Voice</a>
    <a href="memory.php" class="bottom-nav-item <?= ($activePage ?? '') === 'memory' ? 'is-active' : '' ?>">Memory</a>
    <a href="settings.php" class="bottom-nav-item <?= ($activePage ?? '') === 'settings' ? 'is-active' : '' ?>">More</a>
  </nav>
  <?php else: ?>
  <footer class="public-footer">
    <span>&copy; <?= date('Y') ?> <?= e(APP_NAME) ?></span>
    <span><?= e(APP_TAGLINE) ?></span>
  </footer>
  <?php endif; ?>
  <script src="assets/js/app.js"></script>
  <?php foreach ($extraScripts as $src): ?>
    <script src="<?= e($src) ?>"></script>
  <?php endforeach; ?>
</body>
</html>
