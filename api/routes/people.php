<?php
if (!defined('WAHIBA_API')) { exit; }

/* ================= helpers ================= */

function studentRows(array $where = [], array $params = []): array {
  $sql = 'SELECT s.student_id, s.user_id, s.student_number, s.class_id, s.enrollment_date,
                 u.full_name, u.email, u.login_code, u.phone, u.status, c.class_name
          FROM students s
          JOIN users u ON u.user_id = s.user_id
          LEFT JOIN classes c ON c.class_id = s.class_id'
       . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
       . ' ORDER BY u.full_name';
  $list = rows($sql, $params);
  if (!$list) { return []; }
  $ids = array_map('intval', array_column($list, 'student_id'));
  $in = marks($ids);

  $links = rows("SELECT sp.student_id, sp.relationship, p.parent_id, pu.full_name
                 FROM student_parents sp
                 JOIN parents p ON p.parent_id = sp.parent_id
                 JOIN users pu ON pu.user_id = p.user_id
                 WHERE sp.student_id IN ($in) ORDER BY pu.full_name", $ids);
  $byStudent = [];
  foreach ($links as $l) {
    $byStudent[(int) $l['student_id']][] = ['parent_id' => (int) $l['parent_id'], 'full_name' => $l['full_name'], 'relationship' => $l['relationship']];
  }
  $att = rows("SELECT student_id, COUNT(*) AS total, SUM(status IN ('Present','Late')) AS attended
               FROM attendance WHERE student_id IN ($in) GROUP BY student_id", $ids);
  $rate = [];
  foreach ($att as $a) { $rate[(int) $a['student_id']] = $a['total'] > 0 ? round(((int) $a['attended']) * 100 / (int) $a['total'], 1) : null; }

  foreach ($list as &$s) {
    $s['student_id'] = (int) $s['student_id'];
    $s['user_id'] = (int) $s['user_id'];
    $s['class_id'] = $s['class_id'] === null ? null : (int) $s['class_id'];
    $s['parents'] = $byStudent[$s['student_id']] ?? [];
    $s['attendance_rate'] = $rate[$s['student_id']] ?? null;
  }
  unset($s);
  return $list;
}

function oneStudent(int $studentId): array {
  $list = studentRows(['s.student_id = ?'], [$studentId]);
  if (!$list) { fail('Student not found.', 404); }
  return $list[0];
}

function syncEnrollment(int $studentId, int $classId, string $date): void {
  $year = activeYearId();
  if (!$year) { return; }
  q("INSERT INTO enrollments (student_id, academic_year_id, class_id, enrollment_date, status) VALUES (?, ?, ?, ?, 'Active')
     ON DUPLICATE KEY UPDATE class_id = ?, status = 'Active'", [$studentId, $year, $classId, $date, $classId]);
}

function linkParent(int $studentId, int $parentId, ?string $relationship): void {
  if (!val('SELECT 1 FROM parents WHERE parent_id = ?', [$parentId])) { fail('Parent not found.', 422); }
  if (!val('SELECT 1 FROM students WHERE student_id = ?', [$studentId])) { fail('Student not found.', 422); }
  q('INSERT INTO student_parents (student_id, parent_id, relationship) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE relationship = ?', [$studentId, $parentId, $relationship, $relationship]);
}

function relationshipOf($v): ?string {
  $v = trim((string) $v);
  return $v === '' ? null : mb_substr($v, 0, 50);
}

function oneParent(int $parentId): array {
  $list = parentRows(['p.parent_id = ?'], [$parentId]);
  if (!$list) { fail('Parent not found.', 404); }
  return $list[0];
}

function parentRows(array $where = [], array $params = []): array {
  $list = rows('SELECT p.parent_id, p.user_id, p.occupation, u.full_name, u.email, u.login_code, u.phone, u.status
                FROM parents p JOIN users u ON u.user_id = p.user_id'
             . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY u.full_name', $params);
  if (!$list) { return []; }
  $ids = array_map('intval', array_column($list, 'parent_id'));
  $kids = rows('SELECT sp.parent_id, sp.relationship, s.student_id, s.student_number, su.full_name, c.class_name
                FROM student_parents sp
                JOIN students s ON s.student_id = sp.student_id
                JOIN users su ON su.user_id = s.user_id
                LEFT JOIN classes c ON c.class_id = s.class_id
                WHERE sp.parent_id IN (' . marks($ids) . ') ORDER BY su.full_name', $ids);
  $by = [];
  foreach ($kids as $k) {
    $by[(int) $k['parent_id']][] = ['student_id' => (int) $k['student_id'], 'full_name' => $k['full_name'], 'student_number' => $k['student_number'], 'class_name' => $k['class_name'], 'relationship' => $k['relationship']];
  }
  foreach ($list as &$p) {
    $p['parent_id'] = (int) $p['parent_id'];
    $p['user_id'] = (int) $p['user_id'];
    $p['children'] = $by[$p['parent_id']] ?? [];
  }
  unset($p);
  return $list;
}

function teacherRows(array $where = [], array $params = []): array {
  $list = rows('SELECT t.teacher_id, t.user_id, t.employee_number, t.hire_date, u.full_name, u.email, u.login_code, u.phone, u.status
                FROM teachers t JOIN users u ON u.user_id = t.user_id'
             . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY u.full_name', $params);
  if (!$list) { return []; }
  $ids = array_map('intval', array_column($list, 'teacher_id'));
  $in = marks($ids);
  $as = rows("SELECT cs.class_subject_id, cs.teacher_id, cs.class_id, c.class_name, cs.subject_id, s.subject_name
              FROM class_subjects cs JOIN classes c ON c.class_id = cs.class_id JOIN subjects s ON s.subject_id = cs.subject_id
              WHERE cs.teacher_id IN ($in) ORDER BY c.class_name, s.subject_name", $ids);
  $by = [];
  foreach ($as as $a) {
    $by[(int) $a['teacher_id']][] = ['class_subject_id' => (int) $a['class_subject_id'], 'class_id' => (int) $a['class_id'], 'class_name' => $a['class_name'], 'subject_id' => (int) $a['subject_id'], 'subject_name' => $a['subject_name']];
  }
  $hours = rows("SELECT cs.teacher_id, SUM(TIME_TO_SEC(TIMEDIFF(t.end_time, t.start_time))) / 3600 AS hours
                 FROM timetables t JOIN class_subjects cs ON cs.class_subject_id = t.class_subject_id
                 WHERE cs.teacher_id IN ($in) GROUP BY cs.teacher_id", $ids);
  $h = [];
  foreach ($hours as $x) { $h[(int) $x['teacher_id']] = round((float) $x['hours'], 1); }
  foreach ($list as &$t) {
    $t['teacher_id'] = (int) $t['teacher_id'];
    $t['user_id'] = (int) $t['user_id'];
    $t['assignments'] = $by[$t['teacher_id']] ?? [];
    $t['weekly_hours'] = $h[$t['teacher_id']] ?? 0;
  }
  unset($t);
  return $list;
}

/* ================= students ================= */

route('GET', 'students', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $where = []; $p = [];
  if ($u['role'] === 'Teacher') {
    $where[] = 's.class_id IN (SELECT cs.class_id FROM class_subjects cs WHERE cs.teacher_id = ?)';
    $p[] = $u['teacher_id'];
  }
  $classId = (int) ($_GET['class_id'] ?? 0);
  if ($classId) { $where[] = 's.class_id = ?'; $p[] = $classId; }
  if (($_GET['unassigned'] ?? '') === '1') { $where[] = 's.class_id IS NULL'; }
  $status = $_GET['status'] ?? '';
  if (in_array($status, ['Active', 'Inactive'], true)) { $where[] = 'u.status = ?'; $p[] = $status; }
  $search = trim((string) ($_GET['search'] ?? ''));
  if ($search !== '') {
    $like = '%' . $search . '%';
    $where[] = '(u.full_name LIKE ? OR s.student_number LIKE ? OR u.email LIKE ?)';
    array_push($p, $like, $like, $like);
  }
  out(['students' => studentRows($where, $p)]);
});

route('POST', 'students', function (array $m) {
  auth(['Admin']);
  $b = body();
  $name = inStr($b, 'full_name', true, 100);
  $email = inEmail($b, 'email');
  $phone = inPhone($b);
  $classId = inInt($b, 'class_id');
  if ($classId && !val('SELECT 1 FROM classes WHERE class_id = ?', [$classId])) { fail('The selected class does not exist.', 422); }
  $enrolled = inDate($b, 'enrollment_date') ?? date('Y-m-d');
  $links = is_array($b['parents'] ?? null) ? $b['parents'] : [];

  $result = transaction(function () use ($name, $email, $phone, $classId, $enrolled, $links) {
    $acc = createAccount('Student', $name, $email, $phone);
    q('INSERT INTO students (user_id, student_number, class_id, enrollment_date) VALUES (?, ?, ?, ?)',
      [$acc['user_id'], $acc['login_code'], $classId, $enrolled]);
    $studentId = lastId();
    if ($classId) { syncEnrollment($studentId, $classId, $enrolled); }
    foreach ($links as $l) {
      $pid = (int) ($l['parent_id'] ?? 0);
      if ($pid) { linkParent($studentId, $pid, relationshipOf($l['relationship'] ?? '')); }
    }
    return [$studentId, $acc];
  });
  out(['student' => oneStudent($result[0]), 'credentials' => $result[1]], 201);
});

route('PUT', 'students/(\d+)', function (array $m) {
  auth(['Admin']);
  $id = (int) $m[0];
  $cur = row('SELECT s.student_id, s.user_id, s.class_id FROM students s WHERE s.student_id = ?', [$id]);
  if (!$cur) { fail('Student not found.', 404); }
  $b = body();
  $name = inStr($b, 'full_name', true, 100);
  $email = inEmail($b, 'email', true);
  $phone = inPhone($b);
  $classId = inInt($b, 'class_id');
  if ($classId && !val('SELECT 1 FROM classes WHERE class_id = ?', [$classId])) { fail('The selected class does not exist.', 422); }
  $enrolled = inDate($b, 'enrollment_date') ?? date('Y-m-d');
  $status = inEnum($b, 'status', ['Active', 'Inactive'], 'Active');
  assertUniqueContact($email, $phone, (int) $cur['user_id']);
  transaction(function () use ($cur, $id, $name, $email, $phone, $classId, $enrolled, $status) {
    q('UPDATE users SET full_name = ?, email = ?, phone = ?, status = ? WHERE user_id = ?', [$name, $email, $phone, $status, $cur['user_id']]);
    q('UPDATE students SET class_id = ?, enrollment_date = ? WHERE student_id = ?', [$classId, $enrolled, $id]);
    if ($classId) { syncEnrollment($id, $classId, $enrolled); }
  });
  out(['student' => oneStudent($id)]);
});

/* ================= parents ================= */

route('GET', 'parents', function (array $m) {
  auth(['Admin']);
  out(['parents' => parentRows()]);
});

route('POST', 'parents', function (array $m) {
  auth(['Admin']);
  $b = body();
  $name = inStr($b, 'full_name', true, 100);
  $email = inEmail($b, 'email');
  $phone = inPhone($b);
  $occupation = inStr($b, 'occupation', false, 100);
  $children = is_array($b['children'] ?? null) ? $b['children'] : [];
  $result = transaction(function () use ($name, $email, $phone, $occupation, $children) {
    $acc = createAccount('Parent', $name, $email, $phone);
    q('INSERT INTO parents (user_id, occupation) VALUES (?, ?)', [$acc['user_id'], $occupation]);
    $parentId = lastId();
    foreach ($children as $c) {
      $sid = (int) ($c['student_id'] ?? 0);
      if ($sid) { linkParent($sid, $parentId, relationshipOf($c['relationship'] ?? '')); }
    }
    return [$parentId, $acc];
  });
  out(['parent' => oneParent($result[0]), 'credentials' => $result[1]], 201);
});

route('PUT', 'parents/(\d+)', function (array $m) {
  auth(['Admin']);
  $id = (int) $m[0];
  $cur = row('SELECT parent_id, user_id FROM parents WHERE parent_id = ?', [$id]);
  if (!$cur) { fail('Parent not found.', 404); }
  $b = body();
  $name = inStr($b, 'full_name', true, 100);
  $email = inEmail($b, 'email', true);
  $phone = inPhone($b);
  $status = inEnum($b, 'status', ['Active', 'Inactive'], 'Active');
  assertUniqueContact($email, $phone, (int) $cur['user_id']);
  q('UPDATE users SET full_name = ?, email = ?, phone = ?, status = ? WHERE user_id = ?', [$name, $email, $phone, $status, $cur['user_id']]);
  q('UPDATE parents SET occupation = ? WHERE parent_id = ?', [inStr($b, 'occupation', false, 100), $id]);
  out(['parent' => oneParent($id)]);
});

route('POST', 'parents/(\d+)/children', function (array $m) {
  auth(['Admin']);
  $b = body();
  linkParent(inInt($b, 'student_id', true), (int) $m[0], relationshipOf($b['relationship'] ?? ''));
  out(['parent' => oneParent((int) $m[0])]);
});

route('DELETE', 'parents/(\d+)/children/(\d+)', function (array $m) {
  auth(['Admin']);
  q('DELETE FROM student_parents WHERE parent_id = ? AND student_id = ?', [(int) $m[0], (int) $m[1]]);
  out(['parent' => oneParent((int) $m[0])]);
});

/* ================= teachers ================= */

route('GET', 'teachers', function (array $m) {
  auth(['Admin']);
  out(['teachers' => teacherRows()]);
});

route('POST', 'teachers', function (array $m) {
  auth(['Admin']);
  $b = body();
  $name = inStr($b, 'full_name', true, 100);
  $email = inEmail($b, 'email');
  $phone = inPhone($b);
  $hire = inDate($b, 'hire_date') ?? date('Y-m-d');
  $result = transaction(function () use ($name, $email, $phone, $hire) {
    $acc = createAccount('Teacher', $name, $email, $phone);
    q('INSERT INTO teachers (user_id, employee_number, hire_date) VALUES (?, ?, ?)', [$acc['user_id'], $acc['login_code'], $hire]);
    return [lastId(), $acc];
  });
  out(['teacher' => teacherRows(['t.teacher_id = ?'], [$result[0]])[0], 'credentials' => $result[1]], 201);
});

route('PUT', 'teachers/(\d+)', function (array $m) {
  auth(['Admin']);
  $id = (int) $m[0];
  $cur = row('SELECT teacher_id, user_id FROM teachers WHERE teacher_id = ?', [$id]);
  if (!$cur) { fail('Teacher not found.', 404); }
  $b = body();
  $name = inStr($b, 'full_name', true, 100);
  $email = inEmail($b, 'email', true);
  $phone = inPhone($b);
  $status = inEnum($b, 'status', ['Active', 'Inactive'], 'Active');
  assertUniqueContact($email, $phone, (int) $cur['user_id']);
  q('UPDATE users SET full_name = ?, email = ?, phone = ?, status = ? WHERE user_id = ?', [$name, $email, $phone, $status, $cur['user_id']]);
  q('UPDATE teachers SET hire_date = ? WHERE teacher_id = ?', [inDate($b, 'hire_date'), $id]);
  out(['teacher' => teacherRows(['t.teacher_id = ?'], [$id])[0]]);
});

/* ================= user accounts (admin) ================= */

route('GET', 'users', function (array $m) {
  auth(['Admin']);
  $where = ''; $p = [];
  $role = $_GET['role'] ?? '';
  if (in_array($role, ['Admin', 'Teacher', 'Student', 'Parent'], true)) { $where = ' WHERE r.role_name = ?'; $p[] = $role; }
  out(['users' => rows("SELECT u.user_id, u.full_name, u.email, u.login_code, u.phone, u.status, u.must_change_password, u.created_at, r.role_name AS role
                        FROM users u JOIN roles r ON r.role_id = u.role_id $where
                        ORDER BY FIELD(r.role_name, 'Admin', 'Teacher', 'Parent', 'Student'), u.full_name", $p)]);
});

route('POST', 'users', function (array $m) {
  auth(['Admin']);
  $b = body();
  // Students, teachers and parents are registered from their own pages (they need extra records).
  $acc = transaction(fn () => createAccount('Admin', inStr($b, 'full_name', true, 100), inEmail($b, 'email'), inPhone($b)));
  out(['credentials' => $acc], 201);
});

route('PUT', 'users/(\d+)/status', function (array $m) {
  $u = auth(['Admin']);
  $id = (int) $m[0];
  $b = body();
  $status = inEnum($b, 'status', ['Active', 'Inactive']);
  if ($status === null) { fail("The field 'status' is required.", 422); }
  if ($id === $u['user_id'] && $status !== 'Active') { fail('You cannot deactivate your own account.', 422); }
  q('UPDATE users SET status = ? WHERE user_id = ?', [$status, $id]);
  out(['message' => 'Status updated.']);
});

route('POST', 'users/(\d+)/reset-password', function (array $m) {
  auth(['Admin']);
  out(['credentials' => newCredentials((int) $m[0])]);
});
