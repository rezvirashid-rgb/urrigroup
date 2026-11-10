<?php
/**
 * URRI GROUP — HubSpot CRM connector (CRM API v3, private-app token).
 *
 * One website enquiry becomes:
 *   - a CONTACT (matched by email; existing contacts are updated, never duplicated)
 *   - a DEAL in your pipeline, named "<Urri company or business area> — <person>"
 *   - a NOTE on both, holding the full message
 */

declare(strict_types=1);

// HubSpot-defined association types
const HS_DEAL_TO_CONTACT = 3;
const HS_NOTE_TO_CONTACT = 202;
const HS_NOTE_TO_DEAL    = 214;

function hubspot_enabled(): bool {
    return (string) cfg('HUBSPOT_TOKEN', '') !== '';
}

function hs(string $method, string $path, ?array $body = null): array {
    $base = rtrim((string) cfg('HUBSPOT_API_BASE', 'https://api.hubapi.com'), '/');
    return api_request($method, $base . $path, ['Authorization: Bearer ' . HUBSPOT_TOKEN], $body);
}

/** "Rezvi Rashid" -> ["Rezvi", "Rashid"]; single names keep an empty last name. */
function split_name(string $name): array {
    $parts = preg_split('/\s+/u', trim($name), 2) ?: [''];
    return [$parts[0], $parts[1] ?? ''];
}

function hs_owner(array &$props): void {
    $owner = trim((string) cfg('HUBSPOT_OWNER_ID', ''));
    if ($owner !== '') {
        $props['hubspot_owner_id'] = $owner;
    }
}

/** Find or create the contact; returns its HubSpot ID. */
function hubspot_upsert_contact(array $s): string {
    $props = ['message' => $s['message']];
    if (!empty($s['phone']))   { $props['phone']   = $s['phone']; }
    if (!empty($s['company'])) { $props['company'] = $s['company']; }

    // Direct lookup by email (immediately consistent, unlike search).
    $existing = null;
    try {
        $existing = hs('GET', '/crm/v3/objects/contacts/' . rawurlencode($s['email']) . '?idProperty=email&properties=lifecyclestage');
    } catch (ApiError $e) {
        if ($e->status !== 404) {
            throw $e;
        }
    }

    if ($existing) {
        // Only move people forward (subscriber -> lead); never downgrade a customer.
        $stage = $existing['properties']['lifecyclestage'] ?? '';
        if ($stage === '' || $stage === null || $stage === 'subscriber') {
            $props['lifecyclestage'] = 'lead';
        }
        hs('PATCH', '/crm/v3/objects/contacts/' . $existing['id'], ['properties' => $props]);
        return (string) $existing['id'];
    }

    [$first, $last] = split_name($s['name']);
    $props += [
        'email'          => $s['email'],
        'firstname'      => $first,
        'lastname'       => $last,
        'lifecyclestage' => 'lead',
        'hs_lead_status' => 'NEW',
    ];
    hs_owner($props);
    try {
        $r = hs('POST', '/crm/v3/objects/contacts', ['properties' => $props]);
        return (string) $r['id'];
    } catch (ApiError $e) {
        // Created by someone else a moment ago: HubSpot tells us its ID.
        if ($e->status === 409 && preg_match('/Existing ID:\s*(\d+)/', $e->getMessage(), $m)) {
            return $m[1];
        }
        throw $e;
    }
}

/** Create the deal for this enquiry; returns its HubSpot ID. */
function hubspot_create_deal(array $s, string $contactId): string {
    $label = !empty($s['about_company']) ? $s['about_company'] : $s['business_area'];
    $props = [
        'dealname'    => $label . ' — ' . $s['name'],
        'pipeline'    => (string) cfg('HUBSPOT_PIPELINE', 'default'),
        'dealstage'   => (string) cfg('HUBSPOT_DEAL_STAGE', 'appointmentscheduled'),
        'dealtype'    => 'newbusiness',
        'description' => implode("\n", array_filter([
            'Website enquiry: ' . $s['subject'],
            'Business area: ' . $s['business_area'],
            !empty($s['about_company']) ? 'About: ' . $s['about_company'] : null,
            !empty($s['company']) ? 'Their company: ' . $s['company'] : null,
        ])),
    ];
    hs_owner($props);
    $r = hs('POST', '/crm/v3/objects/deals', [
        'properties'   => $props,
        'associations' => [[
            'to'    => ['id' => $contactId],
            'types' => [['associationCategory' => 'HUBSPOT_DEFINED', 'associationTypeId' => HS_DEAL_TO_CONTACT]],
        ]],
    ]);
    return (string) $r['id'];
}

/** Attach the full message as a note on the contact and the deal. */
function hubspot_create_note(array $s, string $contactId, string $dealId): string {
    $h = static function ($v) { return htmlspecialchars((string) $v, ENT_QUOTES, 'UTF-8'); };
    $rows = [
        'Subject'       => $s['subject'],
        'Business area' => $s['business_area'],
        'About'         => $s['about_company'] ?? '',
        'Company'       => $s['company'] ?? '',
        'Phone'         => $s['phone'] ?? '',
        'Marketing emails' => !empty($s['marketing_opt_in']) ? 'Opted in' : 'Not opted in',
    ];
    $body = '<p><strong>Website contact form</strong></p><p>';
    foreach ($rows as $k => $v) {
        if ($v !== '' && $v !== null) {
            $body .= '<strong>' . $h($k) . ':</strong> ' . $h($v) . '<br>';
        }
    }
    $body .= '</p><p>' . nl2br($h($s['message'])) . '</p>';

    $r = hs('POST', '/crm/v3/objects/notes', [
        'properties' => [
            'hs_timestamp' => gmdate('Y-m-d\TH:i:s\Z', (int) ($s['ts'] ?? time())),
            'hs_note_body' => $body,
        ],
        'associations' => [
            ['to' => ['id' => $contactId], 'types' => [['associationCategory' => 'HUBSPOT_DEFINED', 'associationTypeId' => HS_NOTE_TO_CONTACT]]],
            ['to' => ['id' => $dealId],    'types' => [['associationCategory' => 'HUBSPOT_DEFINED', 'associationTypeId' => HS_NOTE_TO_DEAL]]],
        ],
    ]);
    return (string) $r['id'];
}
