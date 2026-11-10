<?php
/**
 * URRI GROUP — Brevo email-marketing connector (API v3).
 * Adds (or updates) a subscriber on your Brevo list.
 */

declare(strict_types=1);

function brevo_enabled(): bool {
    return (string) cfg('BREVO_API_KEY', '') !== '' && (int) cfg('BREVO_LIST_ID', 0) > 0;
}

function brevo_subscribe(string $email, ?string $name): void {
    $body = [
        'email'         => $email,
        'listIds'       => [(int) BREVO_LIST_ID],
        'updateEnabled' => true,      // existing contacts are added to the list, not duplicated
    ];
    if ($name !== null && $name !== '') {
        [$first, $last] = split_name($name);
        $body['attributes'] = array_filter(['FIRSTNAME' => $first, 'LASTNAME' => $last], 'strlen');
    }
    $base = rtrim((string) cfg('BREVO_API_BASE', 'https://api.brevo.com/v3'), '/');
    api_request('POST', $base . '/contacts', ['api-key: ' . BREVO_API_KEY], $body);
}
