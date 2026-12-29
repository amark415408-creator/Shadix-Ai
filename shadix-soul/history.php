<?php
declare(strict_types=1);
require_once __DIR__ . '/includes/auth.php';

$currentUser = require_auth();
$userId = (int) $currentUser['id'];
$userCfg = user_settings($userId);

$q = trim((string) ($_GET['q'] ?? ''));
$page = max(1, (int) ($_GET['page'] ?? 1));
$perPage = 12;
$offset = ($page - 1) * $perPage;

$where = 'WHERE c.user_id = :uid';
$params = [':uid' => $userId];
if ($q !== '') {
    $where .= ' AND c.title LIKE :q';
    $params[':q'] = '%' . $q . '%';
}

$totalStmt = db()->prepare("SELECT COUNT(*) FROM soul_conversations c {$where}");
$totalStmt->execute($params);
$total = (int) $totalStmt->fetchColumn();
$pages = max(1, (int) ceil($total / $perPage));

$listStmt = db()->prepare(
    "SELECT c.id, c.title, c.context_type, c.updated_at,
            (SELECT COUNT(*) FROM soul_messages m WHERE m.conversation_id = c.id) AS msg_count
     FROM soul_conversations c {$where}
     ORDER BY c.updated_at DESC
     LIMIT {$perPage} OFFSET {$offset}"
);
$listStmt->execute($params);
$items = $listStmt->fetchAll();

$pageTitle = 'History';
$activePage = 'history';
$isAppShell = true;
include __DIR__ . '/includes/header.php';
?>
<section class="page-head">
  <div>
    <h1>Conversation History</h1>
    <p class="muted"><?= $total ?> saved conversations &middot; Saving is <?= !empty($userCfg['save_conversations']) ? 'enabled' : 'disabled' ?>.</p>
  </div>
  <div class="btn-row">
    <a href="api/history.php?action=export&format=json" class="btn btn-secondary">Export JSON</a>
    <a href="api/history.php?action=export&format=md" class="btn btn-secondary">Export Markdown</a>
  </div>
</section>

<section class="glass-card">
  <form method="get" class="inline-form history-search">
    <input type="search" name="q" value="<?= e($q) ?>" placeholder="Search conversations..." aria-label="Search conversations">
    <button type="submit" class="btn btn-primary">Search</button>
  </form>

  <?php if ($items === []): ?>
    <p class="empty-copy">No matching conversations found.</p>
  <?php else: ?>
    <ul class="clean-list">
      <?php foreach ($items as $c): ?>
        <li class="history-row" data-conv-id="<?= (int) $c['id'] ?>">
          <div>
            <a href="chat.php?id=<?= (int) $c['id'] ?>" class="history-title"><?= e($c['title']) ?></a>
            <p class="muted"><?= e($c['context_type']) ?> &middot; <?= (int) $c['msg_count'] ?> messages &middot; <?= e(substr((string) $c['updated_at'], 0, 16)) ?> UTC</p>
          </div>
          <div class="btn-row">
            <button type="button" class="btn btn-ghost" data-rename-conv="<?= (int) $c['id'] ?>" data-current-title="<?= e($c['title']) ?>">Rename</button>
            <button type="button" class="btn btn-ghost danger-text" data-delete-conv="<?= (int) $c['id'] ?>">Delete</button>
          </div>
        </li>
      <?php endforeach; ?>
    </ul>
  <?php endif; ?>

  <?php if ($pages > 1): ?>
    <nav class="pagination" aria-label="History pagination">
      <?php for ($i = 1; $i <= $pages; $i++): ?>
        <a href="history.php?page=<?= $i ?>&q=<?= urlencode($q) ?>" class="page-link <?= $i === $page ? 'is-active' : '' ?>"><?= $i ?></a>
      <?php endfor; ?>
    </nav>
  <?php endif; ?>
</section>
<?php include __DIR__ . '/includes/footer.php'; ?>
