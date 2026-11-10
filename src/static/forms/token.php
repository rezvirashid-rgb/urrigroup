<?php
/**
 * URRI GROUP — issues the CSRF token used by the website's forms.
 * Also records when the page was loaded, for the minimum-fill-time check.
 */

declare(strict_types=1);

require __DIR__ . '/lib/common.php';

bootstrap();

$_SESSION['form_loaded_at'] = time();
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
echo json_encode(['token' => csrf_token()]);
