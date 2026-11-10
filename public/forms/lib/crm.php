<?php
/**
 * URRI GROUP — sync saved rows to HubSpot / Brevo.
 *
 * Used right after a form is submitted, and again by the retry job
 * (forms/lib/sync-crm.php) for anything that failed or arrived before the
 * CRM was configured. Progress is saved after every step, so a retry
 * continues where it stopped and never creates duplicate deals.
 */

declare(strict_types=1);

require_once __DIR__ . '/http.php';
require_once __DIR__ . '/hubspot.php';
require_once __DIR__ . '/brevo.php';

const SYNC_MAX_ATTEMPTS = 20;

function short_error(Throwable $e): string {
    return substr(get_class($e) . ': ' . $e->getMessage(), 0, 500);
}

/** Push one contact_submissions row to HubSpot. True when fully synced. */
function sync_submission(int $id): bool {
    if (!hubspot_enabled()) {
        return false;
    }
    $q = db()->prepare('SELECT *, UNIX_TIMESTAMP(created_at) AS ts FROM contact_submissions WHERE id = ?');
    $q->execute([$id]);
    $row = $q->fetch();
    if (!$row || $row['crm_synced_at']) {
        return (bool) $row;
    }
    $save = static function (string $col, string $value) use ($id): void {
        // $col only ever comes from the literal names below.
        db()->prepare("UPDATE contact_submissions SET `$col` = ? WHERE id = ?")->execute([$value, $id]);
    };

    try {
        $contactId = $row['crm_contact_id'];
        if (!$contactId) {
            $contactId = hubspot_upsert_contact($row);
            $save('crm_contact_id', $contactId);
        }
        $dealId = $row['crm_deal_id'];
        if (!$dealId) {
            $dealId = hubspot_create_deal($row, $contactId);
            $save('crm_deal_id', $dealId);
        }
        if (!$row['crm_note_id']) {
            $save('crm_note_id', hubspot_create_note($row, $contactId, $dealId));
        }
        db()->prepare('UPDATE contact_submissions SET crm_synced_at = NOW(), crm_error = NULL, crm_attempts = crm_attempts + 1 WHERE id = ?')
            ->execute([$id]);
        return true;
    } catch (Throwable $e) {
        db()->prepare('UPDATE contact_submissions SET crm_attempts = LEAST(crm_attempts + 1, 255), crm_error = ? WHERE id = ?')
            ->execute([short_error($e), $id]);
        error_log('[urrigroup crm] submission ' . $id . ': ' . short_error($e));
        return false;
    }
}

/** Push one newsletter_signups row to Brevo. True when synced. */
function sync_signup(int $id): bool {
    if (!brevo_enabled()) {
        return false;
    }
    $q = db()->prepare('SELECT * FROM newsletter_signups WHERE id = ?');
    $q->execute([$id]);
    $row = $q->fetch();
    if (!$row || $row['brevo_synced_at']) {
        return (bool) $row;
    }
    try {
        brevo_subscribe($row['email'], $row['name']);
        db()->prepare('UPDATE newsletter_signups SET brevo_synced_at = NOW(), brevo_error = NULL, brevo_attempts = brevo_attempts + 1 WHERE id = ?')
            ->execute([$id]);
        return true;
    } catch (Throwable $e) {
        db()->prepare('UPDATE newsletter_signups SET brevo_attempts = LEAST(brevo_attempts + 1, 255), brevo_error = ? WHERE id = ?')
            ->execute([short_error($e), $id]);
        error_log('[urrigroup crm] signup ' . $id . ': ' . short_error($e));
        return false;
    }
}

/** Record a marketing opt-in locally (always), then try Brevo. */
function record_signup(string $email, ?string $name, string $source, string $ip): int {
    db()->prepare('INSERT INTO newsletter_signups (email, name, source, ip_address) VALUES (?, ?, ?, ?)')
        ->execute([$email, $name !== '' ? $name : null, $source, $ip]);
    $id = (int) db()->lastInsertId();
    sync_signup($id);
    return $id;
}
