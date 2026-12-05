<?php
if (!defined('WAHIBA_API')) { exit; }

// Sign in with the login code (e.g. STU-2026-0001) OR the e-mail address.
route('POST', 'auth/login', function (array $m) {
  $b = body();
  $identifier = trim((string) ($b['identifier'] ?? $b['email'] ?? ''));
  $password = (string) ($b['password'] ?? '');
  if ($identifier === '' || $password === '') { fail('Enter your login code (or e-mail) and your password.', 422); }

  $r = row('SELECT user_id, password_hash, status FROM users WHERE login_code = ? OR email = ? LIMIT 1', [strtoupper($identifier), $identifier]);
  if (!$r || !password_verify($password, $r['password_hash'])) {
    usleep(400000); // slows down password guessing
    fail('Incorrect login code / e-mail or password.', 401);
  }
  if ($r['status'] !== 'Active') { fail('This account is inactive. Please contact the school administration.', 403); }

  session_regenerate_id(true);
  $_SESSION['uid'] = (int) $r['user_id'];
  out(['user' => currentUser(true)]);
});

route('GET', 'auth/me', function (array $m) {
  out(['user' => auth([], true)]);
});

route('POST', 'auth/logout', function (array $m) {
  $_SESSION = [];
  if (ini_get('session.use_cookies')) {
    $p = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000, $p['path'], '', $p['secure'], $p['httponly']);
  }
  session_destroy();
  out(['message' => 'Signed out.']);
});

route('POST', 'auth/change-password', function (array $m) {
  $u = auth([], true);
  $b = body();
  $current = (string) ($b['current_password'] ?? '');
  $new = (string) ($b['new_password'] ?? '');
  $hash = val('SELECT password_hash FROM users WHERE user_id = ?', [$u['user_id']]);
  if (!$hash || !password_verify($current, $hash)) { fail('Your current password is incorrect.', 422); }
  if (strlen($new) < 8 || !preg_match('/[A-Za-z]/', $new) || !preg_match('/\d/', $new)) {
    fail('The new password must have at least 8 characters, including a letter and a number.', 422);
  }
  if ($new === $current) { fail('Choose a password different from the current one.', 422); }
  q('UPDATE users SET password_hash = ?, must_change_password = 0 WHERE user_id = ?', [password_hash($new, PASSWORD_DEFAULT), $u['user_id']]);
  out(['user' => currentUser(true), 'message' => 'Password updated.']);
});
