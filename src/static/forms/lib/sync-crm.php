<?php
/**
 * URRI GROUP — CRM / marketing retry job.
 *
 * Sends anything not yet in HubSpot or Brevo: messages that arrived while
 * an API was down, or before you added your HubSpot token / Brevo key.
 *
 * Run it from cron every 15 minutes (cPanel -> Cron Jobs):
 *     php /home/YOUR_USER/public_html/forms/lib/sync-crm.php
 *
 * Options:  --min-age=SECONDS  only rows at least this old (default 120,
 *           so it never races a form that is still syncing).
 *
 * Command line only: this folder is also blocked from the web by .htaccess.
 */

declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/common.php';
require __DIR__ . '/crm.php';

bootstrap(false);

$minAge = 120;
foreach ($argv as $arg) {
    if (preg_match('/^--min-age=(\d+)$/', $arg, $m)) {
        $minAge = (int) $m[1];
    }
}

$report = [];

if (hubspot_enabled()) {
    $q = db()->prepare(
        'SELECT id FROM contact_submissions
          WHERE crm_synced_at IS NULL AND crm_attempts < ? AND created_at <= (NOW() - INTERVAL ? SECOND)
          ORDER BY id LIMIT 50'
    );
    $q->execute([SYNC_MAX_ATTEMPTS, $minAge]);
    $ok = $fail = 0;
    foreach ($q->fetchAll(PDO::FETCH_COLUMN) as $id) {
        sync_submission((int) $id) ? $ok++ : $fail++;
    }
    $report[] = "HubSpot: $ok synced, $fail failed";
} else {
    $report[] = 'HubSpot: not configured (HUBSPOT_TOKEN empty)';
}

if (brevo_enabled()) {
    $q = db()->prepare(
        'SELECT id FROM newsletter_signups
          WHERE brevo_synced_at IS NULL AND brevo_attempts < ? AND created_at <= (NOW() - INTERVAL ? SECOND)
          ORDER BY id LIMIT 100'
    );
    $q->execute([SYNC_MAX_ATTEMPTS, $minAge]);
    $ok = $fail = 0;
    foreach ($q->fetchAll(PDO::FETCH_COLUMN) as $id) {
        sync_signup((int) $id) ? $ok++ : $fail++;
    }
    $report[] = "Brevo: $ok synced, $fail failed";
} else {
    $report[] = 'Brevo: not configured (BREVO_API_KEY / BREVO_LIST_ID empty)';
}

echo date('Y-m-d H:i:s') . '  ' . implode(' | ', $report) . "\n";
