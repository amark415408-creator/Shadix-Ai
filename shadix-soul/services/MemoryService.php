<?php
declare(strict_types=1);

/**
 * SHADIX SOUL — Persistent User Memory Service
 * Strictly isolated per user_id. Never stores sensitive credentials automatically.
 */
class MemoryService
{
    public const CATEGORIES = ['preference', 'fact', 'goal', 'workflow', 'language', 'note'];

    public static function containsSensitiveData(string $text): bool
    {
        $patterns = [
            '/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/', // Card-like number
            '/\b(?:password|passwd|api[\s_-]?key|secret[\s_-]?key|cvv|ssn|aadhaar|pan\s*number)\s*[:=]/i',
            '/\bsk-[A-Za-z0-9]{16,}\b/',
        ];
        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $text) === 1) {
                return true;
            }
        }
        return false;
    }

    public static function listForUser(int $userId, string $query = '', string $category = ''): array
    {
        $sql = 'SELECT id, category, memory_key, memory_value, source, importance, is_active, expires_at, last_used_at, created_at, updated_at
                FROM soul_memories
                WHERE user_id = :uid AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP())';
        $params = [':uid' => $userId];

        if ($category !== '' && in_array($category, self::CATEGORIES, true)) {
            $sql .= ' AND category = :cat';
            $params[':cat'] = $category;
        }
        if (trim($query) !== '') {
            $sql .= ' AND (memory_key LIKE :q1 OR memory_value LIKE :q2)';
            $like = '%' . trim($query) . '%';
            $params[':q1'] = $like;
            $params[':q2'] = $like;
        }
        $sql .= ' ORDER BY importance DESC, updated_at DESC LIMIT 200';

        $stmt = db()->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll();
    }

    public static function add(int $userId, array $input): array
    {
        $key = trim((string) ($input['memory_key'] ?? ''));
        $value = trim((string) ($input['memory_value'] ?? ''));
        $category = strtolower(trim((string) ($input['category'] ?? 'fact')));
        $importance = max(1, min(5, (int) ($input['importance'] ?? 3)));

        if ($key === '' || $value === '') {
            return ['ok' => false, 'error' => 'Both memory label and value are required.'];
        }
        if (!in_array($category, self::CATEGORIES, true)) {
            $category = 'fact';
        }
        if (self::containsSensitiveData($key . ' ' . $value)) {
            return ['ok' => false, 'error' => 'Blocked: do not store passwords, API keys, card numbers, or IDs in memory.'];
        }

        $maxPerUser = max(10, (int) app_setting('max_memories_per_user', '150'));
        $countStmt = db()->prepare('SELECT COUNT(*) FROM soul_memories WHERE user_id = :uid');
        $countStmt->execute([':uid' => $userId]);
        if ((int) $countStmt->fetchColumn() >= $maxPerUser) {
            return ['ok' => false, 'error' => "Memory limit reached ({$maxPerUser}). Delete old entries first."];
        }

        $retentionDays = max(0, (int) app_setting('memory_retention_days', '180'));
        $expiresSql = $retentionDays > 0 ? 'UTC_TIMESTAMP() + INTERVAL :days DAY' : 'NULL';

        $stmt = db()->prepare(
            "INSERT INTO soul_memories (user_id, category, memory_key, memory_value, importance, expires_at)
             VALUES (:uid, :cat, :k, :v, :imp, {$expiresSql})"
        );
        $stmt->bindValue(':uid', $userId, PDO::PARAM_INT);
        $stmt->bindValue(':cat', $category);
        $stmt->bindValue(':k', substr($key, 0, 120));
        $stmt->bindValue(':v', substr($value, 0, 2000));
        $stmt->bindValue(':imp', $importance, PDO::PARAM_INT);
        if ($retentionDays > 0) {
            $stmt->bindValue(':days', $retentionDays, PDO::PARAM_INT);
        }
        $stmt->execute();

        return ['ok' => true, 'id' => (int) db()->lastInsertId()];
    }

    public static function update(int $userId, int $memoryId, array $input): array
    {
        $key = trim((string) ($input['memory_key'] ?? ''));
        $value = trim((string) ($input['memory_value'] ?? ''));
        $category = strtolower(trim((string) ($input['category'] ?? 'fact')));
        $importance = max(1, min(5, (int) ($input['importance'] ?? 3)));
        $isActive = !empty($input['is_active']) ? 1 : 0;

        if ($key === '' || $value === '') {
            return ['ok' => false, 'error' => 'Label and value cannot be empty.'];
        }
        if (self::containsSensitiveData($key . ' ' . $value)) {
            return ['ok' => false, 'error' => 'Sensitive credentials or IDs are not permitted in memory.'];
        }
        if (!in_array($category, self::CATEGORIES, true)) {
            $category = 'fact';
        }

        $stmt = db()->prepare(
            'UPDATE soul_memories
             SET category = :cat, memory_key = :k, memory_value = :v,
                 importance = :imp, is_active = :act, source = "manual_edit"
             WHERE id = :id AND user_id = :uid'
        );
        $stmt->execute([
            ':cat' => $category,
            ':k' => substr($key, 0, 120),
            ':v' => substr($value, 0, 2000),
            ':imp' => $importance,
            ':act' => $isActive,
            ':id' => $memoryId,
            ':uid' => $userId,
        ]);

        return $stmt->rowCount() > 0
            ? ['ok' => true]
            : ['ok' => false, 'error' => 'Memory not found or unchanged.'];
    }

    public static function delete(int $userId, int $memoryId): bool
    {
        $stmt = db()->prepare('DELETE FROM soul_memories WHERE id = :id AND user_id = :uid');
        $stmt->execute([':id' => $memoryId, ':uid' => $userId]);
        return $stmt->rowCount() > 0;
    }

    /**
     * Retrieve top relevant active memories for prompt injection.
     */
    public static function retrieveRelevant(int $userId, string $prompt, int $limit = 5): array
    {
        $settings = user_settings($userId);
        if (empty($settings['memory_enabled'])) {
            return [];
        }

        $all = db()->prepare(
            'SELECT id, category, memory_key, memory_value, importance
             FROM soul_memories
             WHERE user_id = :uid AND is_active = 1
               AND (expires_at IS NULL OR expires_at > UTC_TIMESTAMP())
             ORDER BY importance DESC, updated_at DESC
             LIMIT 100'
        );
        $all->execute([':uid' => $userId]);
        $rows = $all->fetchAll();
        if ($rows === []) {
            return [];
        }

        $tokens = array_filter(
            preg_split('/[^\p{L}\p{N}]+/u', mb_strtolower($prompt, 'UTF-8')) ?: [],
            static fn (string $t): bool => mb_strlen($t, 'UTF-8') >= 3
        );

        $scored = [];
        foreach ($rows as $row) {
            $haystack = mb_strtolower($row['memory_key'] . ' ' . $row['memory_value'], 'UTF-8');
            $score = (int) $row['importance'] * 0.5;
            if ($row['category'] === 'language' || $row['category'] === 'preference') {
                $score += 1.0;
            }
            foreach ($tokens as $token) {
                if (str_contains($haystack, $token)) {
                    $score += 2.0;
                }
            }
            $row['score'] = $score;
            $scored[] = $row;
        }

        usort($scored, static fn (array $a, array $b): int => $b['score'] <=> $a['score']);
        $selected = array_slice($scored, 0, $limit);

        if ($selected !== []) {
            $ids = array_map(static fn (array $r): int => (int) $r['id'], $selected);
            $placeholders = implode(',', array_fill(0, count($ids), '?'));
            db()->prepare("UPDATE soul_memories SET last_used_at = UTC_TIMESTAMP() WHERE user_id = ? AND id IN ({$placeholders})")
                ->execute(array_merge([$userId], $ids));
        }

        return $selected;
    }

    public static function purgeExpired(): int
    {
        $stmt = db()->prepare('DELETE FROM soul_memories WHERE expires_at IS NOT NULL AND expires_at <= UTC_TIMESTAMP()');
        $stmt->execute();
        return $stmt->rowCount();
    }
}
