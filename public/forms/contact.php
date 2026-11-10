<?php
/**
 * =====================================================================
 *  URRI GROUP — Contact form processor
 * ---------------------------------------------------------------------
 *  POST -> validate, save to MySQL, email a notification, then
 *          sync to HubSpot (contact + deal + note) and, if the visitor
 *          opted in, add them to the Brevo marketing list.
 *
 *  The local database copy is always written first: if HubSpot or Brevo
 *  is down (or not configured yet) nothing is lost — the retry job
 *  forms/lib/sync-crm.php sends it later.
 *
 *  Protections: CSRF token (+ same-origin fallback for no-JS visitors),
 *  honeypot, minimum fill time, per-session and per-IP rate limits,
 *  server-side validation, prepared statements, header-injection guards,
 *  and no internal errors shown to visitors.
 * =====================================================================
 */

declare(strict_types=1);

require __DIR__ . '/lib/common.php';
require __DIR__ . '/lib/mailer.php';
require __DIR__ . '/lib/crm.php';

bootstrap();

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    finish(false, 'Invalid request method.', [], 405);
}

$now = time();

// ---- Honeypot: real visitors never fill this hidden field -----------
if (!empty($_POST['website'])) {
    finish(true, SUCCESS_MESSAGE);   // pretend success so bots learn nothing
}

// ---- CSRF ----------------------------------------------------------
$via = csrf_check();
if ($via === '') {
    finish(false, 'Your session has expired. Please refresh the page and try again.', [], 419);
}

// ---- Minimum fill time: nobody completes 5 required fields in 3s ----
if ($via === 'token' && isset($_SESSION['form_loaded_at'])
    && ($now - (int) $_SESSION['form_loaded_at']) < (int) cfg('MIN_FILL_SECONDS', 3)) {
    finish(true, SUCCESS_MESSAGE);
}

// ---- Per-session throttle (cheap first check) -----------------------
$minGap = (int) cfg('RATE_LIMIT_SECONDS', 30);
if (isset($_SESSION['last_submit_at']) && ($now - (int) $_SESSION['last_submit_at']) < $minGap) {
    finish(false, 'You are sending messages too quickly. Please wait a moment and try again.', [], 429);
}

// ---- Collect + validate ---------------------------------------------
$name         = clean_str($_POST['name'] ?? '');
$company      = clean_str($_POST['company'] ?? '');
$email        = clean_str($_POST['email'] ?? '');
$phone        = clean_str($_POST['phone'] ?? '');
$businessArea = clean_str($_POST['business_area'] ?? '');
$about        = clean_str($_POST['about'] ?? '');
$subject      = clean_str($_POST['subject'] ?? '');
$message      = clean_str($_POST['message'] ?? '');
$optIn        = !empty($_POST['marketing_opt_in']);

$errors = [];
if ($name === '')         { $errors['name'] = 'Please enter your name.'; }
if ($email === '')        { $errors['email'] = 'Please enter your email address.'; }
elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) { $errors['email'] = 'Please enter a valid email address.'; }
if ($businessArea === '') { $errors['business_area'] = 'Please select a business area.'; }
if ($subject === '')      { $errors['subject'] = 'Please enter a subject.'; }
if ($message === '')      { $errors['message'] = 'Please enter a message.'; }

if (ulen($name) > 120)    { $errors['name'] = 'Name is too long.'; }
if (ulen($company) > 150) { $errors['company'] = 'Company name is too long.'; }
if (ulen($email) > 150)   { $errors['email'] = 'Email is too long.'; }
if (ulen($phone) > 40)    { $errors['phone'] = 'Phone number is too long.'; }
if (ulen($subject) > 160) { $errors['subject'] = 'Subject is too long.'; }
if (ulen($message) > 4000){ $errors['message'] = 'Message is too long (max 4000 characters).'; }

if ($phone !== '' && !preg_match('/^[0-9+()\-.\s]{5,40}$/', $phone)) {
    $errors['phone'] = 'Please enter a valid phone number.';
}

$allowedAreas = require __DIR__ . '/lib/business_areas.php';
if ($businessArea !== '' && !in_array($businessArea, $allowedAreas, true)) {
    $errors['business_area'] = 'Please select a valid business area.';
}

// "about" comes from the Inquire links; anything not on the roster is dropped silently.
$companies = require __DIR__ . '/lib/companies.php';
if (!in_array($about, $companies, true)) {
    $about = '';
}

// Single-line fields must never contain line breaks (header injection).
foreach (['name' => $name, 'company' => $company, 'email' => $email, 'phone' => $phone, 'subject' => $subject] as $key => $val) {
    if (preg_match('/[\r\n]/', $val)) {
        $errors[$key] = 'Please remove line breaks from this field.';
    }
}

if ($errors) {
    finish(false, 'Please correct the highlighted fields and try again.', $errors, 422);
}

// ---- Save locally (per-IP rate limit first) -------------------------
$ip = client_ip();
$ua = substr((string) ($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 255);
$ua = $ua === '' ? null : (clean_str($ua) ?: null);

try {
    if (ip_rate_limited('contact_submissions', $ip)) {
        finish(false, 'We have received several messages from your connection recently. Please try again later or email admin@urrigroup.com.', [], 429);
    }
    db()->prepare(
        'INSERT INTO contact_submissions
            (name, company, email, phone, business_area, about_company, subject, message,
             marketing_opt_in, ip_address, user_agent, status, created_at)
         VALUES
            (:name, :company, :email, :phone, :business_area, :about, :subject, :message,
             :opt_in, :ip, :ua, :status, NOW())'
    )->execute([
        ':name'          => $name,
        ':company'       => $company !== '' ? $company : null,
        ':email'         => $email,
        ':phone'         => $phone !== '' ? $phone : null,
        ':business_area' => $businessArea,
        ':about'         => $about !== '' ? $about : null,
        ':subject'       => $subject,
        ':message'       => $message,
        ':opt_in'        => $optIn ? 1 : 0,
        ':ip'            => $ip,
        ':ua'            => $ua,
        ':status'        => 'New',
    ]);
    $submissionId = (int) db()->lastInsertId();
} catch (Throwable $e) {
    error_log('[urrigroup contact] DB error: ' . $e->getMessage());
    finish(false, 'Sorry, we could not save your message right now. Please try again shortly or email admin@urrigroup.com.', [], 500);
}

$_SESSION['last_submit_at'] = $now;

// ---- Email notification (never fails the request: the message is saved) ----
$body = implode("\r\n", [
    'A new message was submitted on ' . (parse_url((string) cfg('SITE_URL', ''), PHP_URL_HOST) ?: 'the website'),
    '----------------------------------------------',
    'Name:          ' . $name,
    'Company:       ' . ($company !== '' ? $company : '-'),
    'Email:         ' . $email,
    'Phone:         ' . ($phone !== '' ? $phone : '-'),
    'Business Area: ' . $businessArea,
    'About:         ' . ($about !== '' ? $about : '-'),
    'Subject:       ' . $subject,
    'Marketing:     ' . ($optIn ? 'Opted in to updates' : 'Not opted in'),
    '',
    'Message:',
    $message,
    '',
    '----------------------------------------------',
    'IP: ' . $ip,
    'Time (UTC): ' . gmdate('Y-m-d H:i:s'),
]);

try {
    send_notification(
        (string) cfg('ADMIN_EMAIL', 'admin@urrigroup.com'),
        'New contact form submission: ' . $subject,
        $body,
        $email,
        $name
    );
} catch (Throwable $e) {
    error_log('[urrigroup contact] Mail error: ' . $e->getMessage());
}

// ---- CRM + marketing (failures are queued for the retry job) --------
try {
    sync_submission($submissionId);
    if ($optIn) {
        record_signup($email, $name, 'contact_form', $ip);
    }
} catch (Throwable $e) {
    error_log('[urrigroup contact] CRM error: ' . $e->getMessage());
}

// Rotate the token so a captured one cannot be replayed.
$_SESSION['csrf_token'] = bin2hex(random_bytes(32));

finish(true, SUCCESS_MESSAGE);
