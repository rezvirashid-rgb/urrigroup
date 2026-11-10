<?php
/**
 * URRI GROUP — newsletter signup (footer form on every page).
 *
 * Saves the opt-in locally, then adds the address to your Brevo list.
 * Same protections as the contact form: CSRF, honeypot, per-session and
 * per-IP rate limits, validation, prepared statements.
 */

declare(strict_types=1);

require __DIR__ . '/lib/common.php';
require __DIR__ . '/lib/crm.php';

bootstrap();

const SUBSCRIBED_MESSAGE = "Thank you for subscribing. You'll hear from Urri Group occasionally — unsubscribe any time.";
$back = '../';

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    finish(false, 'Invalid request method.', [], 405, $back);
}
if (!empty($_POST['website'])) {
    finish(true, SUBSCRIBED_MESSAGE, [], 200, $back);
}
if (csrf_check() === '') {
    finish(false, 'Your session has expired. Please refresh the page and try again.', [], 419, $back);
}

$now = time();
if (isset($_SESSION['last_signup_at']) && ($now - (int) $_SESSION['last_signup_at']) < (int) cfg('RATE_LIMIT_SECONDS', 30)) {
    finish(false, 'Please wait a moment before trying again.', [], 429, $back);
}

$email = clean_str($_POST['email'] ?? '');
if ($email === '' || ulen($email) > 150 || !filter_var($email, FILTER_VALIDATE_EMAIL) || preg_match('/[\r\n]/', $email)) {
    finish(false, 'Please enter a valid email address.', ['email' => 'Please enter a valid email address.'], 422, $back);
}

$ip = client_ip();
try {
    if (ip_rate_limited('newsletter_signups', $ip)) {
        finish(false, 'We have received several signups from your connection recently. Please try again later.', [], 429, $back);
    }
    record_signup($email, null, 'footer', $ip);
} catch (Throwable $e) {
    error_log('[urrigroup subscribe] ' . $e->getMessage());
    finish(false, 'Sorry, we could not sign you up right now. Please try again shortly.', [], 500, $back);
}

$_SESSION['last_signup_at'] = $now;
finish(true, SUBSCRIBED_MESSAGE, [], 200, $back);
