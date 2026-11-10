<?php
/**
 * URRI GROUP — shared plumbing for the form endpoints
 * (configuration, session, CSRF, responses, input cleaning, database).
 */

declare(strict_types=1);

const SUCCESS_MESSAGE = 'Thank you for contacting Urri Group. Your message has been received and our team will get back to you shortly.';

/** Read an optional config constant, falling back to a default. */
function cfg(string $name, $default) {
    return defined($name) ? constant($name) : $default;
}

/** Load config.php, set error display, start the hardened session. */
function bootstrap(bool $withSession = true): void {
    $configPath = __DIR__ . '/../../config/config.php';
    if (!is_file($configPath)) {
        http_response_code(500);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success' => false, 'message' => 'The site is not fully configured yet. Please email admin@urrigroup.com directly.']);
        exit;
    }
    require_once $configPath;

    if (cfg('DEBUG_MODE', false)) {
        error_reporting(E_ALL);
        ini_set('display_errors', '1');
    } else {
        error_reporting(0);
        ini_set('display_errors', '0');
    }

    if ($withSession) {
        $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (cfg('TRUST_PROXY_HEADERS', false) && strtolower($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
        session_name('urri_form');
        session_set_cookie_params([
            'lifetime' => 0,
            'path'     => '/',
            'secure'   => $isHttps,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }
}

function is_ajax(): bool {
    return strtolower($_SERVER['HTTP_X_REQUESTED_WITH'] ?? '') === 'xmlhttprequest';
}

/** Current CSRF token (created on first use). */
function csrf_token(): string {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf_token'];
}

/**
 * Was this POST made by our own pages? Returns 'token', 'origin' or ''.
 * 'origin' is the fallback for visitors without JavaScript.
 */
function csrf_check(): string {
    $posted = $_POST['csrf_token'] ?? '';
    if (!empty($_SESSION['csrf_token']) && is_string($posted) && $posted !== ''
        && hash_equals($_SESSION['csrf_token'], $posted)) {
        return 'token';
    }
    $siteHost   = parse_url((string) cfg('SITE_URL', ''), PHP_URL_HOST);
    $origin     = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
    $originHost = $origin ? parse_url($origin, PHP_URL_HOST) : '';
    // Treat www.example.com and example.com as the same site.
    $norm = static function ($h) { return preg_replace('/^www\./i', '', strtolower((string) $h)); };
    return ($siteHost && $originHost && $norm($siteHost) === $norm($originHost)) ? 'origin' : '';
}

/**
 * Respond with JSON (AJAX) or a simple HTML page (no-JS fallback), then stop.
 * $back is the page the HTML fallback links back to.
 */
function finish(bool $success, string $message, array $errors = [], int $code = 200, string $back = '../contact.html'): void {
    if (is_ajax()) {
        http_response_code($code);
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store');
        $payload = ['success' => $success, 'message' => $message, 'token' => csrf_token()];
        if ($errors) {
            $payload['errors'] = $errors;
        }
        echo json_encode($payload);
        exit;
    }
    http_response_code($success ? 200 : ($code >= 400 ? $code : 400));
    header('Content-Type: text/html; charset=utf-8');
    $title = $success ? 'Message sent' : 'Something went wrong';
    $color = $success ? '#12674f' : '#a5281b';
    $msg   = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');
    if ($errors) {
        $msg .= '<ul style="text-align:left">';
        foreach ($errors as $err) {
            $msg .= '<li>' . htmlspecialchars($err, ENT_QUOTES, 'UTF-8') . '</li>';
        }
        $msg .= '</ul>';
    }
    echo '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8">'
       . '<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">'
       . '<title>' . $title . ' — Urri Group</title>'
       . '<style>body{font-family:Poppins,Arial,sans-serif;background:#F8F7FC;color:#191426;'
       . 'display:grid;place-items:center;min-height:100vh;margin:0;padding:24px}'
       . '.box{background:#fff;border:1px solid #e7e3f1;border-radius:16px;padding:40px;max-width:520px;'
       . 'box-shadow:0 12px 34px rgba(18,11,36,.1);text-align:center}'
       . 'h1{color:' . $color . ';font-size:1.4rem}a{display:inline-block;margin-top:18px;color:#fff;'
       . 'background:#4902BC;padding:12px 22px;border-radius:999px;text-decoration:none}</style></head>'
       . '<body><div class="box"><h1>' . $title . '</h1><p>' . $msg . '</p>'
       . '<a href="' . htmlspecialchars($back, ENT_QUOTES, 'UTF-8') . '">Go back</a></div></body></html>';
    exit;
}

/**
 * The visitor's IP. Uses the address of the actual TCP connection, which
 * cannot be forged. Forwarded headers are only trusted when the site sits
 * behind a proxy/CDN you control (TRUST_PROXY_HEADERS in config.php).
 */
function client_ip(): string {
    if (cfg('TRUST_PROXY_HEADERS', false)) {
        $fwd = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? (explode(',', $_SERVER['HTTP_X_FORWARDED_FOR'] ?? '')[0] ?? '');
        $fwd = trim($fwd);
        if (filter_var($fwd, FILTER_VALIDATE_IP)) {
            return $fwd;
        }
    }
    $ip = $_SERVER['REMOTE_ADDR'] ?? '';
    return filter_var($ip, FILTER_VALIDATE_IP) ? $ip : '0.0.0.0';
}

/** Trim and strip control characters (keeps newlines and tabs). */
function clean_str($v): string {
    if (!is_string($v)) {
        return '';
    }
    $v = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', trim($v));
    return $v ?? '';   // preg_replace returns null on invalid UTF-8
}

/** Character length that works with or without the mbstring extension. */
function ulen(string $s): int {
    return function_exists('mb_strlen') ? mb_strlen($s, 'UTF-8') : (int) preg_match_all('/./us', $s);
}

/** Shared database connection. */
function db(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $pdo = new PDO(
            'mysql:host=' . DB_HOST . ';dbname=' . DB_NAME . ';charset=' . cfg('DB_CHARSET', 'utf8mb4'),
            DB_USER,
            DB_PASS,
            [
                PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES   => false,
            ]
        );
    }
    return $pdo;
}

/**
 * Per-IP limit backed by the database, so cookie-less bots can't bypass it.
 * True when this IP has sent too many rows to $table recently.
 */
function ip_rate_limited(string $table, string $ip): bool {
    $q = db()->prepare(
        "SELECT COUNT(*) AS n, TIMESTAMPDIFF(SECOND, MAX(created_at), NOW()) AS since_last
           FROM `$table`
          WHERE ip_address = :ip AND created_at > (NOW() - INTERVAL 1 HOUR)"
    );
    $q->execute([':ip' => $ip]);
    $r = $q->fetch();
    return (int) $r['n'] >= (int) cfg('RATE_LIMIT_PER_HOUR', 5)
        || ($r['since_last'] !== null && (int) $r['since_last'] < (int) cfg('RATE_LIMIT_SECONDS', 30));
}
