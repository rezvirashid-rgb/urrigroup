<?php
/**
 * URRI GROUP — tiny JSON HTTP client for the HubSpot and Brevo APIs.
 * Uses cURL (available on virtually all hosts); TLS certificates are
 * always verified. Errors never include the API key or token.
 */

declare(strict_types=1);

final class ApiError extends RuntimeException
{
    /** @var int */
    public $status;
    /** @var array|null */
    public $body;

    public function __construct(string $message, int $status = 0, ?array $body = null) {
        parent::__construct($message);
        $this->status = $status;
        $this->body = $body;
    }
}

/**
 * Send a JSON request. Returns the decoded response body ([] when empty).
 * Throws ApiError on network failure or any non-2xx response.
 */
function api_request(string $method, string $url, array $headers, ?array $body = null, int $timeout = 8): array {
    if (!function_exists('curl_init')) {
        throw new ApiError('The PHP cURL extension is not enabled on this server.');
    }
    $ch = curl_init($url);
    $h = array_merge(['Accept: application/json'], $headers);
    if ($body !== null) {
        $h[] = 'Content-Type: application/json';
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }
    curl_setopt_array($ch, [
        CURLOPT_CUSTOMREQUEST  => $method,
        CURLOPT_HTTPHEADER     => $h,
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_CONNECTTIMEOUT => 4,
        CURLOPT_TIMEOUT        => $timeout,
        CURLOPT_SSL_VERIFYPEER => true,
        CURLOPT_SSL_VERIFYHOST => 2,
    ]);
    $raw    = curl_exec($ch);
    $status = (int) curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
    $err    = curl_error($ch);
    curl_close($ch);

    if ($raw === false) {
        throw new ApiError('Network error: ' . $err);
    }
    $decoded = $raw === '' ? [] : json_decode($raw, true);
    if (!is_array($decoded)) {
        $decoded = [];
    }
    if ($status < 200 || $status >= 300) {
        $detail = (string) ($decoded['message'] ?? substr($raw, 0, 200));
        throw new ApiError("HTTP $status: $detail", $status, $decoded);
    }
    return $decoded;
}
