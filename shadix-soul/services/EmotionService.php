<?php
declare(strict_types=1);

/**
 * SHADIX SOUL — Configurable Conversational Emotion Simulation Service.
 * Note: Emotions represent configurable response tone states, NOT real feelings,
 * consciousness, or medical/clinical assessments.
 */
class EmotionService
{
    public const STATES = [
        'neutral' => [
            'label' => 'Neutral',
            'color' => '#94A3B8',
            'instruction' => 'Maintain a clear, grounded, objective conversational tone.',
        ],
        'happy' => [
            'label' => 'Happy',
            'color' => '#00E5FF',
            'instruction' => 'Use an upbeat, friendly, and appreciative tone without exaggeration.',
        ],
        'calm' => [
            'label' => 'Calm',
            'color' => '#60A5FA',
            'instruction' => 'Use a steady, unhurried, reassuring, and uncluttered tone.',
        ],
        'curious' => [
            'label' => 'Curious',
            'color' => '#8B5CF6',
            'instruction' => 'Engage thoughtfully, highlight interesting angles, and ask concise clarifying questions when helpful.',
        ],
        'encouraging' => [
            'label' => 'Encouraging',
            'color' => '#34D399',
            'instruction' => 'Be supportive, constructive, and practical while celebrating concrete progress.',
        ],
        'concerned' => [
            'label' => 'Concerned',
            'color' => '#FBBF24',
            'instruction' => 'Respond carefully and empathetically. Do not infer medical diagnoses or claim personal feelings.',
        ],
        'professional' => [
            'label' => 'Professional',
            'color' => '#CBD5E1',
            'instruction' => 'Use concise, structured, formal language suitable for technical or business work.',
        ],
    ];

    public const TONES = ['balanced', 'warm', 'concise', 'analytical', 'playful'];

    public static function getSettings(int $userId): array
    {
        $stmt = db()->prepare('SELECT * FROM soul_emotion_settings WHERE user_id = :uid LIMIT 1');
        $stmt->execute([':uid' => $userId]);
        $row = $stmt->fetch();
        if ($row) {
            return $row;
        }
        $default = app_setting('default_emotion_state', 'neutral');
        if (!isset(self::STATES[$default])) {
            $default = 'neutral';
        }
        db()->prepare('INSERT IGNORE INTO soul_emotion_settings (user_id, active_state) VALUES (:uid, :st)')
            ->execute([':uid' => $userId, ':st' => $default]);
        $stmt->execute([':uid' => $userId]);
        return $stmt->fetch() ?: [
            'active_state' => $default,
            'response_tone' => 'balanced',
            'intensity' => 60,
            'auto_sentiment_detect' => 0,
            'show_emotion_indicator' => 1,
            'avatar_glow_sync' => 1,
        ];
    }

    public static function updateSettings(int $userId, array $input): array
    {
        $state = strtolower(trim((string) ($input['active_state'] ?? 'neutral')));
        if (!isset(self::STATES[$state])) {
            return ['ok' => false, 'error' => 'Invalid emotion state selected.'];
        }
        $tone = strtolower(trim((string) ($input['response_tone'] ?? 'balanced')));
        if (!in_array($tone, self::TONES, true)) {
            $tone = 'balanced';
        }
        $intensity = max(0, min(100, (int) ($input['intensity'] ?? 60)));
        $autoDetect = !empty($input['auto_sentiment_detect']) ? 1 : 0;
        $showIndicator = isset($input['show_emotion_indicator']) ? (!empty($input['show_emotion_indicator']) ? 1 : 0) : 1;
        $glowSync = isset($input['avatar_glow_sync']) ? (!empty($input['avatar_glow_sync']) ? 1 : 0) : 1;

        $stmt = db()->prepare(
            'INSERT INTO soul_emotion_settings
                (user_id, active_state, response_tone, intensity, auto_sentiment_detect, show_emotion_indicator, avatar_glow_sync)
             VALUES (:uid, :st, :tone, :int, :auto, :ind, :glow)
             ON DUPLICATE KEY UPDATE
                active_state = VALUES(active_state),
                response_tone = VALUES(response_tone),
                intensity = VALUES(intensity),
                auto_sentiment_detect = VALUES(auto_sentiment_detect),
                show_emotion_indicator = VALUES(show_emotion_indicator),
                avatar_glow_sync = VALUES(avatar_glow_sync)'
        );
        $stmt->execute([
            ':uid' => $userId,
            ':st' => $state,
            ':tone' => $tone,
            ':int' => $intensity,
            ':auto' => $autoDetect,
            ':ind' => $showIndicator,
            ':glow' => $glowSync,
        ]);

        self::logEvent($userId, null, $state, $state, 'manual_select', null);
        return ['ok' => true, 'settings' => self::getSettings($userId)];
    }

    public static function reset(int $userId): array
    {
        $default = app_setting('default_emotion_state', 'neutral');
        if (!isset(self::STATES[$default])) {
            $default = 'neutral';
        }
        db()->prepare(
            'UPDATE soul_emotion_settings
             SET active_state = :st, response_tone = "balanced", intensity = 60,
                 auto_sentiment_detect = 0, show_emotion_indicator = 1, avatar_glow_sync = 1
             WHERE user_id = :uid'
        )->execute([':st' => $default, ':uid' => $userId]);

        self::logEvent($userId, null, $default, $default, 'reset', null);
        return ['ok' => true, 'settings' => self::getSettings($userId)];
    }

    /**
     * Lightweight keyword sentiment helper (English & Hindi romanized/Devanagari).
     * Never infers clinical or medical diagnoses.
     */
    public static function detectStateFromText(string $text): array
    {
        $lower = mb_strtolower($text, 'UTF-8');
        $rules = [
            'happy' => ['thank', 'awesome', 'great', 'love', 'excited', 'happy', 'worked', 'धन्यवाद', 'बढ़िया', 'खुश', 'shukriya', 'mast'],
            'curious' => ['why', 'how', 'what if', 'curious', 'wonder', 'explain', 'compare', 'कैसे', 'क्यों', 'kaise', 'kyu'],
            'encouraging' => ['trying', 'goal', 'learn', 'practice', 'build', 'start', 'step', 'सीखना', 'कोशिश'],
            'concerned' => ['error', 'stuck', 'failed', 'broken', 'worried', 'problem', 'issue', 'bug', 'समस्या', 'गलती', 'मदद'],
            'calm' => ['relax', 'calm', 'slow', 'breathe', 'peace', 'simple', 'शांत', 'आराम'],
            'professional' => ['architecture', 'deploy', 'audit', 'schema', 'spec', 'report', 'production', 'enterprise'],
        ];

        $scores = [];
        foreach ($rules as $state => $keywords) {
            $hits = 0;
            foreach ($keywords as $kw) {
                if (str_contains($lower, $kw)) {
                    $hits++;
                }
            }
            if ($hits > 0) {
                $scores[$state] = $hits;
            }
        }

        if ($scores === []) {
            return ['state' => 'neutral', 'confidence' => 0.45];
        }
        arsort($scores);
        $best = (string) array_key_first($scores);
        $confidence = min(0.95, 0.55 + ($scores[$best] * 0.12));
        return ['state' => $best, 'confidence' => round($confidence, 3)];
    }

    public static function logEvent(
        int $userId,
        ?int $conversationId,
        string $detected,
        string $applied,
        string $source,
        ?float $confidence
    ): void {
        try {
            $stmt = db()->prepare(
                'INSERT INTO soul_emotion_events
                    (user_id, conversation_id, detected_state, applied_state, trigger_source, confidence_score)
                 VALUES (:uid, :cid, :det, :app, :src, :conf)'
            );
            $stmt->execute([
                ':uid' => $userId,
                ':cid' => $conversationId,
                ':det' => isset(self::STATES[$detected]) ? $detected : 'neutral',
                ':app' => isset(self::STATES[$applied]) ? $applied : 'neutral',
                ':src' => in_array($source, ['manual_select', 'text_sentiment', 'reset'], true) ? $source : 'manual_select',
                ':conf' => $confidence,
            ]);
        } catch (Throwable) {
            // Non-fatal
        }
    }

    public static function buildSystemPromptFragment(array $settings): string
    {
        $state = $settings['active_state'] ?? 'neutral';
        $meta = self::STATES[$state] ?? self::STATES['neutral'];
        $tone = $settings['response_tone'] ?? 'balanced';
        $intensity = (int) ($settings['intensity'] ?? 60);

        return sprintf(
            "Response state: %s (tone: %s, intensity: %d%%). %s Never claim to be conscious, possess real emotions, or provide medical diagnoses.",
            $meta['label'],
            $tone,
            $intensity,
            $meta['instruction']
        );
    }
}
