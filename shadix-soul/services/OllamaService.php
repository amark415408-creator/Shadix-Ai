<?php
declare(strict_types=1);

/**
 * SHADIX SOUL — Optional Ollama Integration Service (PHP cURL)
 * Includes URL validation, timeout handling, and strict non-fabrication on failure.
 */
class OllamaService
{
    private string $baseUrl;
    private string $model;
    private int $timeout;
    private bool $allowLoopback;

    public function __construct(?string $baseUrl = null, ?string $model = null, ?int $timeout = null)
    {
        $this->baseUrl = rtrim($baseUrl ?? app_setting('ollama_base_url', 'http://127.0.0.1:11434'), '/');
        $this->model = trim($model ?? app_setting('ollama_model', 'llama3.2'));
        $this->timeout = max(3, min(120, $timeout ?? (int) app_setting('ollama_timeout_seconds', '30')));
        $this->allowLoopback = app_setting('ollama_allow_loopback', '1') === '1';
    }

    public function validateBaseUrl(string $url): array
    {
        $parts = parse_url($url);
        if (!$parts || empty($parts['scheme']) || empty($parts['host'])) {
            return ['ok' => false, 'error' => 'Invalid Ollama server URL.'];
        }
        $scheme = strtolower($parts['scheme']);
        if (!in_array($scheme, ['http', 'https'], true)) {
            return ['ok' => false, 'error' => 'Only http:// and https:// URLs are allowed.'];
        }
        $host = strtolower($parts['host']);
        $blocked = ['169.254.169.254', 'metadata.google.internal'];
        if (in_array($host, $blocked, true)) {
            return ['ok' => false, 'error' => 'Blocked destination host.'];
        }
        $isLoopback = in_array($host, ['127.0.0.1', 'localhost', '::1'], true);
        if ($isLoopback && !$this->allowLoopback) {
            return ['ok' => false, 'error' => 'Loopback Ollama connections are disabled by server policy.'];
        }
        return ['ok' => true];
    }

    public function testConnection(): array
    {
        $check = $this->validateBaseUrl($this->baseUrl);
        if (!$check['ok']) {
            return ['ok' => false, 'status' => 'invalid_url', 'error' => $check['error'], 'models' => []];
        }
        if (!function_exists('curl_init')) {
            return ['ok' => false, 'status' => 'missing_curl', 'error' => 'PHP cURL extension is not enabled.', 'models' => []];
        }

        $ch = curl_init($this->baseUrl . '/api/tags');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => min(10, $this->timeout),
            CURLOPT_CONNECTTIMEOUT => 4,
            CURLOPT_FOLLOWLOCATION => false,
        ]);
        $body = curl_exec($ch);
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlErr = curl_error($ch);
        curl_close($ch);

        if ($body === false || $httpCode < 200 || $httpCode >= 300) {
            return [
                'ok' => false,
                'status' => 'offline',
                'error' => $curlErr !== '' ? 'Ollama unreachable: ' . $curlErr : "Ollama returned HTTP {$httpCode}.",
                'models' => [],
            ];
        }

        $decoded = json_decode($body, true);
        $models = [];
        if (is_array($decoded['models'] ?? null)) {
            foreach ($decoded['models'] as $m) {
                if (!empty($m['name'])) {
                    $models[] = (string) $m['name'];
                }
            }
        }

        return [
            'ok' => true,
            'status' => 'online',
            'url' => $this->baseUrl,
            'configured_model' => $this->model,
            'models' => $models,
        ];
    }

    public function chat(array $messages): array
    {
        $check = $this->validateBaseUrl($this->baseUrl);
        if (!$check['ok']) {
            return ['ok' => false, 'error' => $check['error']];
        }
        if (!function_exists('curl_init')) {
            return ['ok' => false, 'error' => 'PHP cURL extension is required for Ollama integration.'];
        }

        $payload = json_encode([
            'model' => $this->model,
            'messages' => $messages,
            'stream' => false,
        ], JSON_UNESCAPED_UNICODE);

        $ch = curl_init($this->baseUrl . '/api/chat');
        curl_setopt_array($ch, [
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => $payload,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT => $this->timeout,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_FOLLOWLOCATION => false,
        ]);
        $raw = curl_exec($ch);
        $httpCode = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlErr = curl_error($ch);
        curl_close($ch);

        if ($raw === false) {
            return ['ok' => false, 'error' => 'Ollama connection failed: ' . $curlErr];
        }
        if ($httpCode < 200 || $httpCode >= 300) {
            return ['ok' => false, 'error' => "Ollama returned HTTP {$httpCode}. Confirm model '{$this->model}' is pulled."];
        }

        $decoded = json_decode($raw, true);
        $reply = trim((string) ($decoded['message']['content'] ?? ''));
        if ($reply === '') {
            return ['ok' => false, 'error' => 'Ollama returned an empty response.'];
        }

        return [
            'ok' => true,
            'content' => $reply,
            'provider' => 'ollama',
            'model' => (string) ($decoded['model'] ?? $this->model),
            'token_count' => isset($decoded['eval_count']) ? (int) $decoded['eval_count'] : null,
        ];
    }
}
