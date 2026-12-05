<?php
if (PHP_SAPI !== 'cli') { http_response_code(404); exit; }
// Optional: create an extra Admin account from the terminal:  php api/create_admin.php
// (Admins can also be created inside the website: Users & Access > Create admin.)
$configPath = __DIR__ . '/config.php';
if (!file_exists($configPath)) { fwrite(STDERR, "Copy config.example.php to config.php first.\n"); exit(1); }
$c = require $configPath; $d = $c['db'];
$pdo = new PDO("mysql:host={$d['host']};port=" . ($d['port'] ?? '3306') . ";dbname={$d['database']};charset=" . ($d['charset'] ?? 'utf8mb4'),
  $d['username'], $d['password'], [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]);
$name = trim((string) readline('Admin full name: '));
$email = trim((string) readline('Admin e-mail: '));
$password = trim((string) readline('Password (10+ characters): '));
if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 10) { fwrite(STDERR, "Name, valid e-mail and a 10+ character password are required.\n"); exit(1); }
$roleId = $pdo->query("SELECT role_id FROM roles WHERE role_name = 'Admin'")->fetchColumn();
if (!$roleId) { fwrite(STDERR, "Admin role missing: import database/01_schema.sql first.\n"); exit(1); }
$max = (int) $pdo->query("SELECT MAX(CAST(SUBSTRING_INDEX(login_code, '-', -1) AS UNSIGNED)) FROM users WHERE login_code LIKE 'ADM-" . date('Y') . "-%'")->fetchColumn();
$code = sprintf('ADM-%s-%04d', date('Y'), $max + 1);
$pdo->prepare('INSERT INTO users (role_id, full_name, email, login_code, password_hash, must_change_password) VALUES (?, ?, ?, ?, ?, 0)')
    ->execute([$roleId, $name, $email, $code, password_hash($password, PASSWORD_DEFAULT)]);
echo "Admin created. Login code: $code  (or e-mail $email)\n";
