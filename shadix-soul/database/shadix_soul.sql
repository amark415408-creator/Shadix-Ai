-- SHADIX SOUL — MySQL 8+ / MariaDB 10.6+ Schema
-- Database: shadix_soul | Charset: utf8mb4 | Engine: InnoDB | Timestamps: UTC
-- Import via phpMyAdmin or: mysql -u root -p < database/shadix_soul.sql

SET NAMES utf8mb4;
SET time_zone = '+00:00';
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `shadix_soul`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `shadix_soul`;

-- 1. Users (user & admin roles, email verification, suspension)
CREATE TABLE IF NOT EXISTS `soul_users` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(50) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `display_name` VARCHAR(100) NOT NULL,
  `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  `status` ENUM('active', 'suspended', 'pending') NOT NULL DEFAULT 'active',
  `email_verified_at` DATETIME NULL DEFAULT NULL,
  `email_verification_token` CHAR(64) NULL DEFAULT NULL,
  `preferred_language` ENUM('en', 'hi') NOT NULL DEFAULT 'en',
  `avatar_url` VARCHAR(255) NULL DEFAULT NULL,
  `last_login_at` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_soul_users_username` (`username`),
  UNIQUE KEY `uq_soul_users_email` (`email`),
  KEY `idx_soul_users_role_status` (`role`, `status`),
  KEY `idx_soul_users_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Conversations (separate from persistent memory)
CREATE TABLE IF NOT EXISTS `soul_conversations` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `title` VARCHAR(200) NOT NULL DEFAULT 'New Conversation',
  `context_type` ENUM('chat', 'voice', 'code') NOT NULL DEFAULT 'chat',
  `code_language` VARCHAR(32) NULL DEFAULT NULL,
  `is_archived` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_soul_conv_user_updated` (`user_id`, `updated_at`),
  KEY `idx_soul_conv_type` (`user_id`, `context_type`),
  FULLTEXT KEY `ft_soul_conv_title` (`title`),
  CONSTRAINT `fk_soul_conv_user`
    FOREIGN KEY (`user_id`) REFERENCES `soul_users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Messages
CREATE TABLE IF NOT EXISTS `soul_messages` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `conversation_id` BIGINT UNSIGNED NOT NULL,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `role` ENUM('system', 'user', 'assistant') NOT NULL,
  `content` LONGTEXT NOT NULL,
  `emotion_state` ENUM('neutral','happy','calm','curious','encouraging','concerned','professional') NULL DEFAULT NULL,
  `provider` VARCHAR(50) NULL DEFAULT NULL,
  `model` VARCHAR(100) NULL DEFAULT NULL,
  `memories_used_json` JSON NULL DEFAULT NULL,
  `token_count` INT UNSIGNED NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_soul_msg_conv_created` (`conversation_id`, `created_at`),
  KEY `idx_soul_msg_user` (`user_id`, `created_at`),
  FULLTEXT KEY `ft_soul_msg_content` (`content`),
  CONSTRAINT `fk_soul_msg_conv`
    FOREIGN KEY (`conversation_id`) REFERENCES `soul_conversations` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_soul_msg_user`
    FOREIGN KEY (`user_id`) REFERENCES `soul_users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Persistent Memories (strictly user-isolated)
CREATE TABLE IF NOT EXISTS `soul_memories` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `category` ENUM('preference', 'fact', 'goal', 'workflow', 'language', 'note') NOT NULL DEFAULT 'fact',
  `memory_key` VARCHAR(120) NOT NULL,
  `memory_value` TEXT NOT NULL,
  `source` ENUM('explicit_user', 'manual_edit') NOT NULL DEFAULT 'explicit_user',
  `importance` TINYINT UNSIGNED NOT NULL DEFAULT 3,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `expires_at` DATETIME NULL DEFAULT NULL,
  `last_used_at` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_soul_mem_user_active` (`user_id`, `is_active`, `category`),
  KEY `idx_soul_mem_expires` (`expires_at`),
  FULLTEXT KEY `ft_soul_mem_search` (`memory_key`, `memory_value`),
  CONSTRAINT `fk_soul_mem_user`
    FOREIGN KEY (`user_id`) REFERENCES `soul_users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Emotion Response Settings (configurable conversational state, NOT real consciousness)
CREATE TABLE IF NOT EXISTS `soul_emotion_settings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `active_state` ENUM('neutral','happy','calm','curious','encouraging','concerned','professional') NOT NULL DEFAULT 'neutral',
  `response_tone` ENUM('balanced','warm','concise','analytical','playful') NOT NULL DEFAULT 'balanced',
  `intensity` TINYINT UNSIGNED NOT NULL DEFAULT 60,
  `auto_sentiment_detect` TINYINT(1) NOT NULL DEFAULT 0,
  `show_emotion_indicator` TINYINT(1) NOT NULL DEFAULT 1,
  `avatar_glow_sync` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_soul_emotion_user` (`user_id`),
  CONSTRAINT `fk_soul_emotion_user`
    FOREIGN KEY (`user_id`) REFERENCES `soul_users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Emotion Events (non-clinical conversational state transition log)
CREATE TABLE IF NOT EXISTS `soul_emotion_events` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `conversation_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `detected_state` ENUM('neutral','happy','calm','curious','encouraging','concerned','professional') NOT NULL,
  `applied_state` ENUM('neutral','happy','calm','curious','encouraging','concerned','professional') NOT NULL,
  `trigger_source` ENUM('manual_select','text_sentiment','reset') NOT NULL DEFAULT 'manual_select',
  `confidence_score` DECIMAL(4,3) NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_soul_emo_evt_user` (`user_id`, `created_at`),
  CONSTRAINT `fk_soul_emo_evt_user`
    FOREIGN KEY (`user_id`) REFERENCES `soul_users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_soul_emo_evt_conv`
    FOREIGN KEY (`conversation_id`) REFERENCES `soul_conversations` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Voice Settings
CREATE TABLE IF NOT EXISTS `soul_voice_settings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `language` ENUM('en-US', 'en-IN', 'hi-IN') NOT NULL DEFAULT 'en-US',
  `voice_name` VARCHAR(160) NULL DEFAULT NULL,
  `speech_rate` DECIMAL(3,2) NOT NULL DEFAULT 1.00,
  `speech_pitch` DECIMAL(3,2) NOT NULL DEFAULT 1.00,
  `auto_speak_replies` TINYINT(1) NOT NULL DEFAULT 0,
  `muted` TINYINT(1) NOT NULL DEFAULT 0,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_soul_voice_user` (`user_id`),
  CONSTRAINT `fk_soul_voice_user`
    FOREIGN KEY (`user_id`) REFERENCES `soul_users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. User Settings (theme, history saving, memory enabled, privacy)
CREATE TABLE IF NOT EXISTS `soul_user_settings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `theme` ENUM('dark', 'light') NOT NULL DEFAULT 'dark',
  `save_conversations` TINYINT(1) NOT NULL DEFAULT 1,
  `memory_enabled` TINYINT(1) NOT NULL DEFAULT 1,
  `reduced_motion` TINYINT(1) NOT NULL DEFAULT 0,
  `sidebar_collapsed` TINYINT(1) NOT NULL DEFAULT 0,
  `default_code_language` VARCHAR(32) NOT NULL DEFAULT 'php',
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_soul_user_settings_user` (`user_id`),
  CONSTRAINT `fk_soul_user_settings_user`
    FOREIGN KEY (`user_id`) REFERENCES `soul_users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Password Resets (hashed expiring tokens)
CREATE TABLE IF NOT EXISTS `soul_password_resets` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `token_hash` CHAR(64) NOT NULL,
  `expires_at` DATETIME NOT NULL,
  `used_at` DATETIME NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_soul_pwd_reset_hash` (`token_hash`),
  KEY `idx_soul_pwd_reset_user_exp` (`user_id`, `expires_at`),
  CONSTRAINT `fk_soul_pwd_reset_user`
    FOREIGN KEY (`user_id`) REFERENCES `soul_users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Login Attempts (rate limiting)
CREATE TABLE IF NOT EXISTS `soul_login_attempts` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `identifier` VARCHAR(191) NOT NULL,
  `ip_address` VARCHAR(45) NOT NULL,
  `succeeded` TINYINT(1) NOT NULL DEFAULT 0,
  `attempted_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_soul_attempts_lookup` (`identifier`, `ip_address`, `attempted_at`),
  KEY `idx_soul_attempts_ip` (`ip_address`, `attempted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Notifications
CREATE TABLE IF NOT EXISTS `soul_notifications` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT UNSIGNED NOT NULL,
  `title` VARCHAR(160) NOT NULL,
  `message` TEXT NOT NULL,
  `level` ENUM('info', 'warning', 'security') NOT NULL DEFAULT 'info',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_soul_notif_user_read` (`user_id`, `is_read`, `created_at`),
  CONSTRAINT `fk_soul_notif_user`
    FOREIGN KEY (`user_id`) REFERENCES `soul_users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Admin Security & Audit Logs (never store sensitive values or raw passwords)
CREATE TABLE IF NOT EXISTS `soul_admin_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `admin_user_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `action` VARCHAR(100) NOT NULL,
  `target_type` VARCHAR(60) NULL DEFAULT NULL,
  `target_id` BIGINT UNSIGNED NULL DEFAULT NULL,
  `summary` VARCHAR(255) NOT NULL,
  `ip_address` VARCHAR(45) NULL DEFAULT NULL,
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_soul_admin_logs_action` (`action`, `created_at`),
  KEY `idx_soul_admin_logs_admin` (`admin_user_id`, `created_at`),
  CONSTRAINT `fk_soul_admin_logs_user`
    FOREIGN KEY (`admin_user_id`) REFERENCES `soul_users` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Application Settings (admin-controlled, non-secret defaults; API keys stay in server env)
CREATE TABLE IF NOT EXISTS `soul_app_settings` (
  `setting_key` VARCHAR(100) NOT NULL,
  `setting_value` TEXT NOT NULL,
  `value_type` ENUM('string', 'int', 'bool', 'json') NOT NULL DEFAULT 'string',
  `updated_by` BIGINT UNSIGNED NULL DEFAULT NULL,
  `updated_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`),
  CONSTRAINT `fk_soul_app_settings_user`
    FOREIGN KEY (`updated_by`) REFERENCES `soul_users` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `soul_app_settings` (`setting_key`, `setting_value`, `value_type`) VALUES
  ('app_name', 'SHADIX SOUL', 'string'),
  ('app_tagline', 'Intelligence Beyond Imagination', 'string'),
  ('maintenance_mode', '0', 'bool'),
  ('ai_provider', 'ollama', 'string'),
  ('ollama_base_url', 'http://127.0.0.1:11434', 'string'),
  ('ollama_model', 'llama3.2', 'string'),
  ('ollama_timeout_seconds', '30', 'int'),
  ('ollama_allow_loopback', '1', 'bool'),
  ('openai_compat_base_url', '', 'string'),
  ('openai_compat_model', '', 'string'),
  ('memory_retention_days', '180', 'int'),
  ('max_memories_per_user', '150', 'int'),
  ('default_emotion_state', 'neutral', 'string'),
  ('allow_sentiment_detection', '1', 'bool'),
  ('allow_public_registration', '1', 'bool')
ON DUPLICATE KEY UPDATE `setting_key` = VALUES(`setting_key`);

SET FOREIGN_KEY_CHECKS = 1;
