import type { ShadixState } from '../types/app';

export const SEED_STATE: ShadixState = {
  authenticated: true,
  user: {
    displayName: 'Aarav Sharma',
    username: 'aarav_admin',
    email: 'aarav@shadixsoul.local',
    role: 'admin',
    preferredLanguage: 'en',
    theme: 'dark',
    saveConversations: true,
    memoryEnabled: true,
    reducedMotion: false,
    defaultCodeLanguage: 'php',
  },
  activeConversationId: 'conv-1',
  conversations: [
    {
      id: 'conv-1',
      title: 'PHP 8 PDO & MySQL Schema Checklist',
      contextType: 'code',
      codeLanguage: 'php',
      updatedAt: '2026-12-29T10:15:00Z',
      messages: [
        {
          id: 'm-1',
          role: 'user',
          content: 'Show me a secure PDO connection snippet for SHADIX SOUL on XAMPP.',
          createdAt: '2026-12-29T10:14:00Z',
        },
        {
          id: 'm-2',
          role: 'assistant',
          emotionState: 'professional',
          memoriesUsed: ['Local stack preference', 'Security baseline'],
          content:
            'Here is the prepared-statement PDO configuration used in `shadix-soul/config/database.php`:\n\n```php\n$pdo = new PDO($dsn, DB_USER, DB_PASS, [\n    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,\n    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,\n    PDO::ATTR_EMULATE_PREPARES => false,\n]);\n```\n\nOpen the **PHP Source** view in the sidebar to inspect or copy every file in the complete package.',
          createdAt: '2026-12-29T10:15:00Z',
        },
      ],
    },
    {
      id: 'conv-2',
      title: 'Hindi & English Voice Setup Notes',
      contextType: 'voice',
      updatedAt: '2026-12-28T16:40:00Z',
      messages: [
        {
          id: 'm-3',
          role: 'user',
          content: 'Android Chrome पर voice assistant के लिए क्या ज़रूरी है?',
          createdAt: '2026-12-28T16:39:00Z',
        },
        {
          id: 'm-4',
          role: 'assistant',
          emotionState: 'calm',
          memoriesUsed: ['Preferred language'],
          content:
            'Production hosting par **HTTPS** zaroori hai taaki browser `getUserMedia()` aur Web Speech API microphone permission allow kare. Local testing ke liye `localhost` bhi supported hai.',
          createdAt: '2026-12-28T16:40:00Z',
        },
      ],
    },
  ],
  memories: [
    {
      id: 'mem-1',
      category: 'language',
      key: 'Preferred language',
      value: 'English with concise Hindi explanations when asked.',
      importance: 5,
      active: true,
      source: 'explicit_user',
      updatedAt: '2026-12-28',
    },
    {
      id: 'mem-2',
      category: 'workflow',
      key: 'Local stack preference',
      value: 'Apache + XAMPP + PHP 8+ + MySQL InnoDB with PDO prepared statements.',
      importance: 4,
      active: true,
      source: 'explicit_user',
      updatedAt: '2026-12-28',
    },
    {
      id: 'mem-3',
      category: 'preference',
      key: 'Security baseline',
      value: 'Keep API keys server-side, avoid fabricated offline replies, enforce CSRF.',
      importance: 5,
      active: true,
      source: 'explicit_user',
      updatedAt: '2026-12-27',
    },
    {
      id: 'mem-4',
      category: 'goal',
      key: 'Current project milestone',
      value: 'Import shadix_soul.sql into phpMyAdmin and test optional local Ollama.',
      importance: 3,
      active: true,
      source: 'manual_edit',
      updatedAt: '2026-12-29',
    },
  ],
  emotion: {
    activeState: 'curious',
    responseTone: 'balanced',
    intensity: 65,
    autoSentimentDetect: true,
    showEmotionIndicator: true,
    avatarGlowSync: true,
  },
  voice: {
    language: 'en-IN',
    voiceName: '',
    speechRate: 1.0,
    speechPitch: 1.0,
    autoSpeakReplies: false,
    muted: false,
  },
  adminSettings: {
    aiProvider: 'ollama',
    ollamaBaseUrl: 'http://127.0.0.1:11434',
    ollamaModel: 'llama3.2',
    openaiCompatBaseUrl: '',
    openaiCompatModel: '',
    memoryRetentionDays: 180,
    maxMemoriesPerUser: 150,
    defaultEmotionState: 'neutral',
    maintenanceMode: false,
    allowPublicRegistration: true,
  },
  adminUsers: [
    { id: 1, username: 'aarav_admin', email: 'aarav@shadixsoul.local', role: 'admin', status: 'active', lastLoginAt: '2026-12-29 10:12 UTC' },
    { id: 2, username: 'priya_dev', email: 'priya@example.com', role: 'user', status: 'active', lastLoginAt: '2026-12-28 19:04 UTC' },
    { id: 3, username: 'rohan_k', email: 'rohan@example.com', role: 'user', status: 'active', lastLoginAt: '2026-12-26 14:21 UTC' },
  ],
  adminLogs: [
    { id: 1, timeUtc: '2026-12-29 10:12:04', admin: 'aarav_admin', action: 'admin_login', summary: 'Administrator signed in to console' },
    { id: 2, timeUtc: '2026-12-28 15:40:22', admin: 'aarav_admin', action: 'memory_policy_update', summary: 'Retention set to 180 days, limit 150 per user' },
  ],
};

export const CODE_SNIPPETS: Record<string, string> = {
  html: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; background: #080B14; color: #F1F5F9; display: grid; place-items: center; min-height: 100vh; }
    .card { padding: 2rem; border: 1px solid rgba(0,229,255,.35); border-radius: 16px; background: #17142B; text-align: center; }
    h1 { margin: 0 0 .5rem; color: #00E5FF; font-size: 1.5rem; }
  </style>
</head>
<body>
  <div class="card">
    <h1>SHADIX SOUL</h1>
    <p>Isolated HTML sandbox preview</p>
  </div>
</body>
</html>`,
  css: `:root {
  --bg-deep: #080B14;
  --surface: #17142B;
  --purple: #8B5CF6;
  --cyan: #00E5FF;
}
.glass-panel {
  background: rgba(23, 20, 43, 0.78);
  border: 1px solid rgba(139, 92, 246, 0.25);
  backdrop-filter: blur(14px);
}`,
  javascript: `async function askShadix(message, csrfToken) {
  const res = await fetch('api/chat.php', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-CSRF-Token': csrfToken,
    },
    body: JSON.stringify({ message }),
  });
  return res.json();
}`,
  php: `<?php
declare(strict_types=1);
$stmt = db()->prepare(
    'SELECT id, memory_key, memory_value FROM soul_memories WHERE user_id = :uid AND is_active = 1'
);
$stmt->execute([':uid' => $userId]);
$memories = $stmt->fetchAll();`,
  mysql: `SELECT c.id, c.title, COUNT(m.id) AS message_count
FROM soul_conversations c
LEFT JOIN soul_messages m ON m.conversation_id = c.id
WHERE c.user_id = ?
GROUP BY c.id
ORDER BY c.updated_at DESC
LIMIT 12;`,
  python: `import urllib.request, json

def check_ollama(url="http://127.0.0.1:11434/api/tags"):
    with urllib.request.urlopen(url, timeout=5) as resp:
        data = json.loads(resp.read().decode())
        return [m["name"] for m in data.get("models", [])]`,
  java: `public record EmotionState(String id, String label, String hexColor) {
    public static final EmotionState CURIOUS =
        new EmotionState("curious", "Curious", "#8B5CF6");
}`,
  xml: `<?xml version="1.0" encoding="UTF-8"?>
<shadixConfig>
  <appName>SHADIX SOUL</appName>
  <database engine="InnoDB" charset="utf8mb4">shadix_soul</database>
  <provider optional="true">ollama</provider>
</shadixConfig>`,
  c: `#include <stdio.h>

int main(void) {
    const char *tagline = "Intelligence Beyond Imagination";
    printf("SHADIX SOUL — %s\\n", tagline);
    return 0;
}`,
  cpp: `#include <iostream>
#include <string>

int main() {
    std::string app = "SHADIX SOUL";
    std::cout << app << " — Intelligence Beyond Imagination\\n";
    return 0;
}`,
};
