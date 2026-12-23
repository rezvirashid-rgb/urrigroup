<?php
/** Exports the company roster (../src/data/companies.php, the single source of truth) to JSON. */
require __DIR__ . '/../../src/data/companies.php';
$json = json_encode(['statuses' => $STATUSES, 'pillars' => $PILLARS, 'companies' => $COMPANIES],
    JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
file_put_contents(__DIR__ . '/../src/data/roster.json', $json . "\n");
echo count($COMPANIES) . " companies exported\n";
