-- =====================================================================
--  URRI GROUP — Database schema
--  Import this file into your MySQL / MariaDB database
--  (e.g. via phpMyAdmin > Import, or the mysql CLI).
--
--  Already imported an older version? Import the files in
--  database/migrations/ instead (they only add what is missing).
--
--  Character set: utf8mb4 (full Unicode, incl. emoji & Bangla).
-- =====================================================================

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- ---------------------------------------------------------------------
--  Table: contact_submissions
--  Every message sent through the website contact form. This is the
--  local, always-kept copy; it is also synced to HubSpot (contact +
--  deal + note) when the CRM is configured.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `contact_submissions` (
  `id`               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name`             VARCHAR(120)  NOT NULL,
  `company`          VARCHAR(150)  DEFAULT NULL,
  `email`            VARCHAR(150)  NOT NULL,
  `phone`            VARCHAR(40)   DEFAULT NULL,
  `business_area`    VARCHAR(60)   NOT NULL,
  `about_company`    VARCHAR(60)   DEFAULT NULL,  -- which Urri company the enquiry is about
  `subject`          VARCHAR(160)  NOT NULL,
  `message`          TEXT          NOT NULL,
  `marketing_opt_in` TINYINT(1)    NOT NULL DEFAULT 0,
  `ip_address`       VARCHAR(45)   DEFAULT NULL,  -- supports IPv4 and IPv6
  `user_agent`       VARCHAR(255)  DEFAULT NULL,
  `status`           ENUM('New','Contacted','Closed') NOT NULL DEFAULT 'New',
  `created_at`       TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  -- HubSpot sync state (filled in by the website / retry job)
  `crm_contact_id`   VARCHAR(32)   DEFAULT NULL,
  `crm_deal_id`      VARCHAR(32)   DEFAULT NULL,
  `crm_note_id`      VARCHAR(32)   DEFAULT NULL,
  `crm_synced_at`    DATETIME      DEFAULT NULL,
  `crm_attempts`     TINYINT UNSIGNED NOT NULL DEFAULT 0,
  `crm_error`        VARCHAR(500)  DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_status`      (`status`),
  KEY `idx_created_at`  (`created_at`),
  KEY `idx_email`       (`email`),
  KEY `idx_ip_created`  (`ip_address`, `created_at`),   -- per-IP rate limiting
  KEY `idx_crm_pending` (`crm_synced_at`, `crm_attempts`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
--  Table: newsletter_signups
--  Email-marketing opt-ins (footer signup + contact-form checkbox).
--  Local copy of each consent, synced to a Brevo list when configured.
-- ---------------------------------------------------------------------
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
