<?php
if (!defined('WAHIBA_API')) { exit; }

/* ------------------------------------------------------------------ */
/* Config, output, database                                            */
/* ------------------------------------------------------------------ */
function config(): array {
  static $c = null;
  if ($c === null) { $c = require dirname(__DIR__) . '/config.php'; }
  return $c;
}

function out(array $data, int $status = 200): never {
  http_response_code($status);
  echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PARTIAL_OUTPUT_ON_ERROR);
  exit;
}

function fail(string $message, int $status = 400, array $extra = []): never {
  out(array_merge(['error' => $message], $extra), $status);
}

function db(): PDO {
  static $pdo = null;
  if ($pdo !== null) { return $pdo; }
  $c = config()['db'];
  $dsn = 'mysql:host=' . $c['host'] . ';port=' . ($c['port'] ?? '3306') . ';dbname=' . $c['database'] . ';charset=' . ($c['charset'] ?? 'utf8mb4');
  $pdo = new PDO($dsn, $c['username'], $c['password'], [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES => false,
  ]);
  $offset = config()['mysql_offset'] ?? '+01:00';
  $pdo->exec("SET time_zone = '" . preg_replace('/[^0-9+:\-]/', '', $offset) . "'");
  return $pdo;
}

function q(string $sql, array $params = []): PDOStatement {
  $st = db()->prepare($sql);
  $st->execute($params);
  return $st;
}
function rows(string $sql, array $params = []): array { return q($sql, $params)->fetchAll(); }
function row(string $sql, array $params = []): ?array {
  $r = q($sql, $params)->fetch();
  return $r === false ? null : $r;
}
function val(string $sql, array $params = []) {
  $v = q($sql, $params)->fetchColumn();
  return $v === false ? null : $v;
}
function marks(array $items): string { return implode(',', array_fill(0, count($items), '?')); }
function lastId(): int { return (int) db()->lastInsertId(); }

/* ------------------------------------------------------------------ */
/* Input helpers (all values are validated before they reach the DB)   */
/* ------------------------------------------------------------------ */
function body(): array {
  $raw = file_get_contents('php://input');
  if ($raw === false || trim($raw) === '') { return []; }
  $data = json_decode($raw, true);
  if (!is_array($data)) { fail('Invalid JSON body.', 400); }
  return $data;
}

function inStr(array $b, string $key, bool $required = false, int $max = 255): ?string {
  $v = isset($b[$key]) && !is_array($b[$key]) ? trim((string) $b[$key]) : '';
  if ($v === '') {
    if ($required) { fail("The field '$key' is required.", 422); }
    return null;
  }
  if (mb_strlen($v) > $max) { fail("The field '$key' is too long (max $max characters).", 422); }
  return $v;
}

function inInt(array $b, string $key, bool $required = false): ?int {
  if (!isset($b[$key]) || $b[$key] === '' || $b[$key] === null) {
    if ($required) { fail("The field '$key' is required.", 422); }
    return null;
  }
  if (!is_numeric($b[$key]) || floor((float) $b[$key]) != (float) $b[$key]) { fail("The field '$key' must be a whole number.", 422); }
  return (int) $b[$key];
}

function inDecimal(array $b, string $key, bool $required = false): ?float {
  if (!isset($b[$key]) || $b[$key] === '' || $b[$key] === null) {
    if ($required) { fail("The field '$key' is required.", 422); }
    return null;
  }
  if (!is_numeric($b[$key])) { fail("The field '$key' must be a number.", 422); }
  return (float) $b[$key];
}

function inDate(array $b, string $key, bool $required = false): ?string {
  $v = inStr($b, $key, $required, 10);
  if ($v === null) { return null; }
  $d = DateTime::createFromFormat('Y-m-d', $v);
  if (!$d || $d->format('Y-m-d') !== $v) { fail("The field '$key' must be a date (YYYY-MM-DD).", 422); }
  return $v;
}

function inTime(array $b, string $key, bool $required = false): ?string {
  $v = inStr($b, $key, $required, 8);
  if ($v === null) { return null; }
  if (!preg_match('/^([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/', $v)) { fail("The field '$key' must be a time (HH:MM).", 422); }
  return substr($v, 0, 5);
}

function inDateTime(array $b, string $key, bool $required = false): ?string {
  $v = inStr($b, $key, $required, 25);
  if ($v === null) { return null; }
  $v = str_replace('T', ' ', $v);
  if (!preg_match('/^(\d{4}-\d{2}-\d{2}) ([01]\d|2[0-3]):([0-5]\d)(:[0-5]\d)?$/', $v, $m)) { fail("The field '$key' must be a date and time.", 422); }
  $d = DateTime::createFromFormat('Y-m-d', $m[1]);
  if (!$d || $d->format('Y-m-d') !== $m[1]) { fail("The field '$key' is not a valid date.", 422); }
  return $m[1] . ' ' . $m[2] . ':' . $m[3] . ':00';
}

function inEnum(array $b, string $key, array $allowed, ?string $default = null): ?string {
  $v = inStr($b, $key, false, 40);
  if ($v === null) { return $default; }
  if (!in_array($v, $allowed, true)) { fail("The field '$key' must be one of: " . implode(', ', $allowed) . '.', 422); }
  return $v;
}

function inEmail(array $b, string $key, bool $required = false): ?string {
  $v = inStr($b, $key, $required, 150);
  if ($v === null) { return null; }
  if (!filter_var($v, FILTER_VALIDATE_EMAIL)) { fail('Please enter a valid e-mail address.', 422); }
  return strtolower($v);
}

function inPhone(array $b, string $key = 'phone'): ?string {
  $v = inStr($b, $key, false, 20);
  if ($v !== null && !preg_match('/^[0-9+() .\-]{6,20}$/', $v)) { fail('Please enter a valid phone number.', 422); }
  return $v;
}

/* ------------------------------------------------------------------ */
/* Authentication                                                      */
/* ------------------------------------------------------------------ */
function currentUser(bool $refresh = false): ?array {
  static $cache = null;
  if ($refresh) { $cache = null; }
  if ($cache !== null) { return $cache; }
  if (empty($_SESSION['uid'])) { return null; }
  $r = row('SELECT u.user_id, u.full_name, u.email, u.login_code, u.phone, u.status, u.must_change_password, r.role_name
            FROM users u JOIN roles r ON r.role_id = u.role_id WHERE u.user_id = ?', [$_SESSION['uid']]);
  if (!$r || $r['status'] !== 'Active') { $_SESSION = []; return null; }
  $u = [
    'user_id' => (int) $r['user_id'],
    'name' => $r['full_name'],
    'email' => $r['email'],
    'login_code' => $r['login_code'],
    'phone' => $r['phone'],
    'role' => $r['role_name'],
    'must_change_password' => (bool) $r['must_change_password'],
  ];
  if ($u['role'] === 'Student') { $u['student_id'] = (int) val('SELECT student_id FROM students WHERE user_id = ?', [$u['user_id']]); }
  if ($u['role'] === 'Teacher') { $u['teacher_id'] = (int) val('SELECT teacher_id FROM teachers WHERE user_id = ?', [$u['user_id']]); }
  if ($u['role'] === 'Parent') { $u['parent_id'] = (int) val('SELECT parent_id FROM parents WHERE user_id = ?', [$u['user_id']]); }
  $cache = $u;
  return $u;
}

function auth(array $roles = [], bool $allowPasswordChange = false): array {
  $u = currentUser();
  if (!$u) { fail('Please sign in.', 401); }
  if ($u['must_change_password'] && !$allowPasswordChange) {
    fail('You must choose a new password before continuing.', 403, ['code' => 'PASSWORD_CHANGE_REQUIRED']);
  }
  if ($roles && !in_array($u['role'], $roles, true)) { fail('You do not have permission to do this.', 403); }
  return $u;
}

/* ------------------------------------------------------------------ */
/* Account creation (codes + temporary passwords)                      */
/* ------------------------------------------------------------------ */
const ROLE_PREFIX = ['Admin' => 'ADM', 'Teacher' => 'TCH', 'Student' => 'STU', 'Parent' => 'PAR'];

function nextCode(string $role): string {
  $prefix = ROLE_PREFIX[$role];
  $year = date('Y');
  $max = val("SELECT MAX(CAST(SUBSTRING_INDEX(login_code, '-', -1) AS UNSIGNED)) FROM users WHERE login_code LIKE ?", [$prefix . '-' . $year . '-%']);
  return sprintf('%s-%s-%04d', $prefix, $year, ((int) $max) + 1);
}

function tempPassword(): string {
  $letters = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz';
  $digits = '23456789';
  $chars = [];
  for ($i = 0; $i < 7; $i++) { $chars[] = $letters[random_int(0, strlen($letters) - 1)]; }
  for ($i = 0; $i < 3; $i++) { $chars[] = $digits[random_int(0, strlen($digits) - 1)]; }
  for ($i = count($chars) - 1; $i > 0; $i--) { $j = random_int(0, $i); [$chars[$i], $chars[$j]] = [$chars[$j], $chars[$i]]; }
  return implode('', $chars);
}

function assertUniqueContact(?string $email, ?string $phone, ?int $ignoreUserId = null): void {
  $ignore = $ignoreUserId ?? 0;
  if ($email !== null && val('SELECT 1 FROM users WHERE email = ? AND user_id <> ?', [$email, $ignore])) {
    fail('This e-mail address is already used by another account.', 409);
  }
  if ($phone !== null && val('SELECT 1 FROM users WHERE phone = ? AND user_id <> ?', [$phone, $ignore])) {
    fail('This phone number is already used by another account.', 409);
  }
}

/** Creates the users row. Call inside a transaction. Returns the one-time credentials. */
function createAccount(string $role, string $fullName, ?string $email, ?string $phone): array {
  $roleId = val('SELECT role_id FROM roles WHERE role_name = ?', [$role]);
  if (!$roleId) { fail("The role '$role' does not exist in the database.", 500); }
  assertUniqueContact($email, $phone);
  $code = nextCode($role);
  if ($email === null) { $email = strtolower($code) . '@' . (config()['email_domain'] ?? 'wahiba-academy.dz'); }
  $password = tempPassword();
  q('INSERT INTO users (role_id, full_name, email, login_code, password_hash, must_change_password, phone, status)
     VALUES (?, ?, ?, ?, ?, 1, ?, ?)',
    [$roleId, $fullName, $email, $code, password_hash($password, PASSWORD_DEFAULT), $phone, 'Active']);
  return ['user_id' => lastId(), 'login_code' => $code, 'email' => $email, 'temporary_password' => $password, 'role' => $role, 'full_name' => $fullName];
}

function newCredentials(int $userId): array {
  $r = row('SELECT u.user_id, u.full_name, u.email, u.login_code, r.role_name FROM users u JOIN roles r ON r.role_id = u.role_id WHERE u.user_id = ?', [$userId]);
  if (!$r) { fail('Account not found.', 404); }
  if (!$r['login_code']) {
    $r['login_code'] = nextCode($r['role_name']);
    q('UPDATE users SET login_code = ? WHERE user_id = ?', [$r['login_code'], $userId]);
  }
  $password = tempPassword();
  q('UPDATE users SET password_hash = ?, must_change_password = 1 WHERE user_id = ?', [password_hash($password, PASSWORD_DEFAULT), $userId]);
  return ['user_id' => $userId, 'login_code' => $r['login_code'], 'email' => $r['email'], 'temporary_password' => $password, 'role' => $r['role_name'], 'full_name' => $r['full_name']];
}

function transaction(callable $fn) {
  $pdo = db();
  $pdo->beginTransaction();
  try {
    $result = $fn();
    $pdo->commit();
    return $result;
  } catch (Throwable $e) {
    if ($pdo->inTransaction()) { $pdo->rollBack(); }
    throw $e;
  }
}

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */
function notifyUser(int $userId, string $title, string $message, string $type): void {
  q('INSERT INTO notifications (user_id, title, message, type, is_read) VALUES (?, ?, ?, ?, 0)',
    [$userId, mb_substr($title, 0, 150), $message, mb_substr($type, 0, 50)]);
}

function activeYearId(): ?int {
  $id = val("SELECT academic_year_id FROM academic_years WHERE status = 'Active' ORDER BY start_date DESC LIMIT 1");
  return $id === null ? null : (int) $id;
}

function teacherOwnsClassSubject(array $u, int $classSubjectId): bool {
  return (bool) val('SELECT 1 FROM class_subjects WHERE class_subject_id = ? AND teacher_id = ?', [$classSubjectId, $u['teacher_id'] ?? 0]);
}
function teacherTeachesClass(array $u, int $classId): bool {
  return (bool) val('SELECT 1 FROM class_subjects WHERE class_id = ? AND teacher_id = ? LIMIT 1', [$classId, $u['teacher_id'] ?? 0]);
}

/** Returns the student_id the current user is allowed to read (from ?student_id=). */
function resolveStudentId(array $u): int {
  $id = (int) ($_GET['student_id'] ?? 0);
  if ($u['role'] === 'Student') {
    $own = (int) ($u['student_id'] ?? 0);
    if (!$own) { fail('No student profile is linked to this account.', 404); }
    if ($id && $id !== $own) { fail('You can only view your own records.', 403); }
    return $own;
  }
  if (!$id) { fail('A valid student_id is required.', 422); }
  if ($u['role'] === 'Parent') {
    if (!val('SELECT 1 FROM student_parents WHERE parent_id = ? AND student_id = ?', [$u['parent_id'] ?? 0, $id])) {
      fail('This student is not linked to your parent account.', 403);
    }
  } elseif ($u['role'] === 'Teacher') {
    $classId = (int) val('SELECT class_id FROM students WHERE student_id = ?', [$id]);
    if (!$classId || !teacherTeachesClass($u, $classId)) { fail('This student is not in one of your classes.', 403); }
  }
  if (!val('SELECT 1 FROM students WHERE student_id = ?', [$id])) { fail('Student not found.', 404); }
  return $id;
}

/* ------------------------------------------------------------------ */
/* Tiny router                                                         */
/* ------------------------------------------------------------------ */
function route(string $method, string $pattern, callable $handler): void {
  global $ROUTES;
  $ROUTES[] = [$method, '#^' . $pattern . '$#', $handler];
}
