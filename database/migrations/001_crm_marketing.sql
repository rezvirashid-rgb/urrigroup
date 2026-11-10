-- =====================================================================
--  Migration 001 — CRM (HubSpot) + email marketing (Brevo)
--  Only needed if you imported database.sql BEFORE this feature existed.
--  Fresh installs: just import database.sql.
-- =====================================================================

SET NAMES utf8mb4;

ALTER TABLE `contact_submissions`
  ADD COLUMN `about_company`    VARCHAR(60)  DEFAULT NULL AFTER `business_area`,
  ADD COLUMN `marketing_opt_in` TINYINT(1)   NOT NULL DEFAULT 0 AFTER `message`,
  ADD COLUMN `crm_contact_id`   VARCHAR(32)  DEFAULT NULL,
  ADD COLUMN `crm_deal_id`      VARCHAR(32)  DEFAULT NULL,
  ADD COLUMN `crm_note_id`      VARCHAR(32)  DEFAULT NULL,
  ADD COLUMN `crm_synced_at`    DATETIME     DEFAULT NULL,
  ADD COLUMN `crm_attempts`     TINYINT UNSIGNED NOT NULL DEFAULT 0,
  ADD COLUMN `crm_error`        VARCHAR(500) DEFAULT NULL,
  ADD KEY `idx_crm_pending` (`crm_synced_at`, `crm_attempts`);

CREATE TABLE IF NOT EXISTS `newsletter_signups` (
  `id`              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `email`           VARCHAR(150)  NOT NULL,
  `name`            VARCHAR(120)  DEFAULT NULL,
  `source`          ENUM('footer','contact_form') NOT NULL,
  `ip_address`      VARCHAR(45)   DEFAULT NULL,
  `created_at`      TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `brevo_synced_at` DATETIME      DEFAULT NULL,
  `brevo_attempts`  TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `brevo_error`     VARCHAR(500)  DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_email`         (`email`),
  KEY `idx_ip_created`    (`ip_address`, `created_at`),
  KEY `idx_brevo_pending` (`brevo_synced_at`, `brevo_attempts`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
