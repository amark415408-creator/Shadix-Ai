# SHADIX SOUL — Intelligence Beyond Imagination

A modular, mobile-first AI assistant web application built with **PHP 8+**, **MySQL (PDO)**, **HTML5**, **CSS3**, and **Vanilla JavaScript**, with optional **Ollama** or **OpenAI-compatible** backend integration.

> **Important Honesty Note:** This codebase has been authored for Apache/XAMPP PHP 8+ & MySQL environments. Always run the manual testing checklist on your local XAMPP or staging server before exposing the site to public traffic.

---

## 1. Folder Structure

```text
shadix-soul/
├── index.php login.php register.php logout.php
├── dashboard.php chat.php voice.php memory.php emotions.php
├── history.php code.php profile.php settings.php
├── config/       (config.php, database.php)
├── includes/     (auth.php, csrf.php, functions.php, header.php, sidebar.php, footer.php)
├── services/     (AIService.php, OllamaService.php, MemoryService.php, EmotionService.php)
├── api/          (chat.php, memory.php, emotions.php, history.php, voice.php, settings.php)
├── admin/        (login.php, dashboard.php, users.php, memories.php, settings.php, logs.php)
├── assets/css/   (style.css, mobile.css, admin.css)
├── assets/js/    (app.js, chat.js, voice.js, memory.js, emotions.js)
├── database/     (shadix_soul.sql)
├── .htaccess
└── README.md
```

## 2. XAMPP Installation Instructions

1. Install **XAMPP** with **PHP 8.1+**, **Apache**, and **MySQL/MariaDB**.
2. Enable `curl`, `pdo_mysql`, `mbstring`, and `openssl` in `php.ini`.
3. Copy the `shadix-soul/` folder into `htdocs/shadix-soul`.
4. Start **Apache** and **MySQL** in the XAMPP Control Panel.
5. Open `http://localhost/phpmyadmin` and import `database/shadix_soul.sql`.
6. Optional: Create `.env` inside `shadix-soul/` (protected by `.htaccess`) to override defaults:
   ```ini
   APP_ENV=development
   APP_URL=http://localhost/shadix-soul
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_NAME=shadix_soul
   DB_USER=root
   DB_PASS=
   OPENAI_COMPAT_API_KEY=
   ```
7. Visit `http://localhost/shadix-soul/register.php`. The **first** registered account is assigned the `admin` role automatically; subsequent accounts receive the `user` role.

## 3. Optional Ollama Configuration

Ollama is completely optional — login, history, memory, emotion settings, voice UI, and admin tools all work without it.

1. Install Ollama from `https://ollama.com`.
2. Pull a model: `ollama pull llama3.2`
3. Start the server: `ollama serve` (defaults to `http://127.0.0.1:11434`).
4. Sign in to `admin/settings.php` and click **Test Ollama Connection**.
5. When Ollama is offline, `chat.php` reports the outage honestly and never fabricates AI responses.

## 4. REST-Style API Endpoints

All mutating endpoints require a valid session cookie and `X-CSRF-Token` header.

| Endpoint | Methods | Purpose |
| --- | --- | --- |
| `api/chat.php` | `POST`, `GET` | Send prompt, regenerate response, fetch provider status |
| `api/memory.php` | `GET`, `POST`, `PUT`, `DELETE` | List/search, add, edit, delete user-isolated memories |
| `api/emotions.php` | `GET`, `POST`, `DELETE` | Get/update configurable emotion state, analyze sentiment, reset |
| `api/history.php` | `GET`, `POST`, `PUT`, `DELETE` | Paginated conversations, rename, delete, export JSON/MD |
| `api/voice.php` | `GET`, `POST` | Load and save voice language, rate, pitch, auto-speak |
| `api/settings.php` | `GET`, `POST` | Update theme, saving toggle, memory toggle, profile |

## 5. Production Deployment Checklist

- Set `APP_ENV=production` and `APP_DEBUG=0`.
- Use a dedicated least-privilege MySQL user (never `root` with an empty password).
- Serve strictly over **HTTPS** (required for Web Speech API / `getUserMedia()` on Android Chrome).
- Confirm `mod_rewrite` and `mod_headers` are enabled so `.htaccess` blocks `config/`, `includes/`, `services/`, `database/`, `.env`, and `.sql`.
- Set `OPENAI_COMPAT_API_KEY` only via server environment variables — never commit keys.
- Schedule a daily cron job to call `MemoryService::purgeExpired()` and prune old `soul_login_attempts`.

## 6. Security Checklist

- [x] PDO prepared statements with `ATTR_EMULATE_PREPARES = false`
- [x] `password_hash()` / `password_verify()` with automatic rehash
- [x] `session_regenerate_id(true)` on login + `HttpOnly` / `SameSite=Lax` / HTTPS `Secure` cookies
- [x] CSRF tokens checked via `hash_equals()` on forms and JSON APIs
- [x] Login rate limiting via `soul_login_attempts` (5 attempts / 15 min)
- [x] Strict `user_id` scoping on conversations, messages, memories, and settings
- [x] Safe HTML-escaping Markdown renderer & `javascript:` URL blocking
- [x] Isolated `<iframe sandbox="allow-scripts">` for HTML preview in `code.php`
- [x] No arbitrary server-side code execution

## 7. Manual Testing Checklist

1. Register first user (admin) and second user (standard); confirm standard user cannot access `/admin/dashboard.php`.
2. Attempt 6 invalid logins and verify rate-limiting triggers.
3. Add a memory containing `password: 12345` and confirm sensitivity filter rejects it.
4. Confirm User A cannot view, edit, or delete User B's conversations or memories by ID.
5. Toggle emotion state to `Curious`, reload page, and confirm persistence.
6. Test `voice.php` over `localhost` or HTTPS in Chrome Android (Hindi `hi-IN` & English `en-US`).
7. Stop Ollama, send a chat prompt, and confirm a clear offline message is displayed without fabricated output.
8. Test mobile viewport (320px–430px) for zero horizontal overflow and fixed chat composer clearance.
