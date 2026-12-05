<?php
// Wahiba Help Academy - JSON API (PHP 8.1+, MySQL/MariaDB via PDO)
define('WAHIBA_API', true);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

if (!is_file(__DIR__ . '/config.php')) {
  http_response_code(500);
  echo json_encode(['error' => 'API not configured. Copy api/config.example.php to api/config.php and enter your database details.']);
  exit;
}

require __DIR__ . '/lib/core.php';
date_default_timezone_set(config()['timezone'] ?? 'Africa/Algiers');

// CORS (only needed when the React dev server is opened from another origin)
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin && in_array($origin, config()['allowed_origins'] ?? [], true)) {
  header('Access-Control-Allow-Origin: ' . $origin);
  header('Access-Control-Allow-Credentials: true');
  header('Vary: Origin');
}
header('Access-Control-Allow-Headers: Content-Type, X-Requested-With');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') { http_response_code(204); exit; }

// Sessions
$https = !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off';
session_name(config()['session_name'] ?? 'wahiba_session');
session_set_cookie_params(['lifetime' => 0, 'path' => '/', 'secure' => $https, 'httponly' => true, 'samesite' => 'Lax']);
session_start();

// Only accept JSON bodies on write requests (blocks cross-site form posts)
if (in_array($method, ['POST', 'PUT', 'DELETE'], true) && (int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 0) {
  if (stripos($_SERVER['CONTENT_TYPE'] ?? '', 'application/json') !== 0) { fail('Content-Type must be application/json.', 415); }
}

$ROUTES = [];
foreach (['auth', 'people', 'academics', 'attendance', 'learning', 'comms', 'portal', 'dashboard'] as $file) {
  require __DIR__ . '/routes/' . $file . '.php';
}

// Work out the route relative to this folder, e.g. "students/5"
$uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$base = rtrim(str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/api/index.php')), '/');
if ($base !== '' && strpos($uriPath, $base) === 0) {
  $route = substr($uriPath, strlen($base));
} else {
  $pos = strpos($uriPath, '/api/');
  $route = $pos === false ? $uriPath : substr($uriPath, $pos + 4);
}
$route = trim($route, '/');
if (str_starts_with($route, 'index.php')) { $route = trim(substr($route, 9), '/'); }

try {
  $methodMatched = false;
  foreach ($ROUTES as [$m, $pattern, $handler]) {
    if (preg_match($pattern, $route, $matches)) {
      if ($m !== $method) { $methodMatched = true; continue; }
      array_shift($matches);
      $handler($matches);
      exit;
    }
  }
  fail($methodMatched ? 'Method not allowed.' : 'Endpoint not found.', $methodMatched ? 405 : 404);
} catch (PDOException $e) {
  $code = (int) ($e->errorInfo[1] ?? 0);
  if ($code === 1451 || $code === 1217) { fail('This record is still used elsewhere (students, lessons, grades...) and cannot be deleted.', 409); }
  if ($code === 1062) { fail('A record with the same value already exists.', 409); }
  if ($code === 1452) { fail('The selected related record does not exist.', 422); }
  error_log('Wahiba API DB error: ' . $e->getMessage());
  fail('Database error. Check api/config.php and that both SQL files were imported.', 500);
} catch (Throwable $e) {
  error_log('Wahiba API error: ' . $e->getMessage());
  fail('Unexpected server error.', 500);
}
