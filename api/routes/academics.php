<?php
if (!defined('WAHIBA_API')) { exit; }

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/* ================= lookups used by every form ================= */

route('GET', 'meta', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $data = [
    'classes' => rows('SELECT class_id, class_name, grade_level, section, capacity, room_number FROM classes ORDER BY class_name'),
    'subjects' => rows('SELECT subject_id, subject_name, subject_code FROM subjects ORDER BY subject_name'),
    'academic_years' => rows('SELECT academic_year_id, year_name, start_date, end_date, status FROM academic_years ORDER BY start_date DESC'),
    'teachers' => rows("SELECT t.teacher_id, u.full_name, t.employee_number FROM teachers t JOIN users u ON u.user_id = t.user_id WHERE u.status = 'Active' ORDER BY u.full_name"),
  ];
  if ($u['role'] === 'Teacher') {
    // teachers only need their own classes in forms
    $mine = array_map('intval', array_column(rows('SELECT DISTINCT class_id FROM class_subjects WHERE teacher_id = ?', [$u['teacher_id']]), 'class_id'));
    $data['classes'] = array_values(array_filter($data['classes'], fn ($c) => in_array((int) $c['class_id'], $mine, true)));
  }
  out($data);
});

/* ================= classes ================= */

route('GET', 'classes', function (array $m) {
  auth(['Admin']);
  out(['classes' => rows('SELECT c.class_id, c.class_name, c.grade_level, c.section, c.capacity, c.room_number,
                                 (SELECT COUNT(*) FROM students s WHERE s.class_id = c.class_id) AS student_count
                          FROM classes c ORDER BY c.class_name')]);
});

function classFields(array $b): array {
  return [inStr($b, 'class_name', true, 50), inStr($b, 'grade_level', false, 30), inStr($b, 'section', false, 10), inInt($b, 'capacity'), inStr($b, 'room_number', false, 30)];
}

route('POST', 'classes', function (array $m) {
  auth(['Admin']);
  q('INSERT INTO classes (class_name, grade_level, section, capacity, room_number) VALUES (?, ?, ?, ?, ?)', classFields(body()));
  out(['class_id' => lastId()], 201);
});

route('PUT', 'classes/(\d+)', function (array $m) {
  auth(['Admin']);
  $f = classFields(body());
  $f[] = (int) $m[0];
  q('UPDATE classes SET class_name = ?, grade_level = ?, section = ?, capacity = ?, room_number = ? WHERE class_id = ?', $f);
  out(['message' => 'Class updated.']);
});

route('DELETE', 'classes/(\d+)', function (array $m) {
  auth(['Admin']);
  q('DELETE FROM classes WHERE class_id = ?', [(int) $m[0]]);
  out(['message' => 'Class deleted.']);
});

/* ================= subjects ================= */

route('GET', 'subjects', function (array $m) {
  auth(['Admin']);
  out(['subjects' => rows('SELECT subject_id, subject_name, subject_code, description FROM subjects ORDER BY subject_name')]);
});

function subjectFields(array $b): array {
  $code = strtoupper(inStr($b, 'subject_code', true, 20));
  return [inStr($b, 'subject_name', true, 100), $code, inStr($b, 'description', false, 1000)];
}

route('POST', 'subjects', function (array $m) {
  auth(['Admin']);
  q('INSERT INTO subjects (subject_name, subject_code, description) VALUES (?, ?, ?)', subjectFields(body()));
  out(['subject_id' => lastId()], 201);
});

route('PUT', 'subjects/(\d+)', function (array $m) {
  auth(['Admin']);
  $f = subjectFields(body());
  $f[] = (int) $m[0];
  q('UPDATE subjects SET subject_name = ?, subject_code = ?, description = ? WHERE subject_id = ?', $f);
  out(['message' => 'Subject updated.']);
});

route('DELETE', 'subjects/(\d+)', function (array $m) {
  auth(['Admin']);
  q('DELETE FROM subjects WHERE subject_id = ?', [(int) $m[0]]);
  out(['message' => 'Subject deleted.']);
});

/* ================= academic years ================= */

route('GET', 'academic-years', function (array $m) {
  auth(['Admin']);
  out(['academic_years' => rows('SELECT academic_year_id, year_name, start_date, end_date, status FROM academic_years ORDER BY start_date DESC')]);
});

function yearFields(array $b): array {
  $start = inDate($b, 'start_date', true);
  $end = inDate($b, 'end_date', true);
  if ($end <= $start) { fail('The end date must be after the start date.', 422); }
  return [inStr($b, 'year_name', true, 20), $start, $end, inEnum($b, 'status', ['Planned', 'Active', 'Completed'], 'Planned')];
}

route('POST', 'academic-years', function (array $m) {
  auth(['Admin']);
  $f = yearFields(body());
  transaction(function () use ($f) {
    if ($f[3] === 'Active') { q("UPDATE academic_years SET status = 'Completed' WHERE status = 'Active'"); }
    q('INSERT INTO academic_years (year_name, start_date, end_date, status) VALUES (?, ?, ?, ?)', $f);
  });
  out(['message' => 'Academic year created.'], 201);
});

route('PUT', 'academic-years/(\d+)', function (array $m) {
  auth(['Admin']);
  $f = yearFields(body());
  $id = (int) $m[0];
  transaction(function () use ($f, $id) {
    if ($f[3] === 'Active') { q("UPDATE academic_years SET status = 'Completed' WHERE status = 'Active' AND academic_year_id <> ?", [$id]); }
    $f[] = $id;
    q('UPDATE academic_years SET year_name = ?, start_date = ?, end_date = ?, status = ? WHERE academic_year_id = ?', $f);
  });
  out(['message' => 'Academic year updated.']);
});

/* ================= teaching assignments (class_subjects) ================= */

route('GET', 'class-subjects', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $where = []; $p = [];
  if ($u['role'] === 'Teacher') { $where[] = 'cs.teacher_id = ?'; $p[] = $u['teacher_id']; }
  elseif ((int) ($_GET['teacher_id'] ?? 0)) { $where[] = 'cs.teacher_id = ?'; $p[] = (int) $_GET['teacher_id']; }
  if ((int) ($_GET['class_id'] ?? 0)) { $where[] = 'cs.class_id = ?'; $p[] = (int) $_GET['class_id']; }
  out(['class_subjects' => rows('SELECT cs.class_subject_id, cs.class_id, c.class_name, cs.subject_id, s.subject_name, cs.teacher_id, tu.full_name AS teacher_name
                                 FROM class_subjects cs
                                 JOIN classes c ON c.class_id = cs.class_id
                                 JOIN subjects s ON s.subject_id = cs.subject_id
                                 JOIN teachers t ON t.teacher_id = cs.teacher_id
                                 JOIN users tu ON tu.user_id = t.user_id'
                                 . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY c.class_name, s.subject_name', $p)]);
});

route('POST', 'class-subjects', function (array $m) {
  auth(['Admin']);
  $b = body();
  q('INSERT INTO class_subjects (class_id, subject_id, teacher_id) VALUES (?, ?, ?)', [inInt($b, 'class_id', true), inInt($b, 'subject_id', true), inInt($b, 'teacher_id', true)]);
  out(['class_subject_id' => lastId()], 201);
});

route('DELETE', 'class-subjects/(\d+)', function (array $m) {
  auth(['Admin']);
  q('DELETE FROM class_subjects WHERE class_subject_id = ?', [(int) $m[0]]);
  out(['message' => 'Assignment removed.']);
});

/* ================= timetable ================= */

function timetableRows(array $where, array $params): array {
  $list = rows("SELECT t.timetable_id, t.class_subject_id, t.day_of_week,
                       TIME_FORMAT(t.start_time, '%H:%i') AS start_time, TIME_FORMAT(t.end_time, '%H:%i') AS end_time, t.room_number,
                       cs.class_id, c.class_name, cs.subject_id, s.subject_name, cs.teacher_id, tu.full_name AS teacher_name
                FROM timetables t
                JOIN class_subjects cs ON cs.class_subject_id = t.class_subject_id
                JOIN classes c ON c.class_id = cs.class_id
                JOIN subjects s ON s.subject_id = cs.subject_id
                JOIN teachers te ON te.teacher_id = cs.teacher_id
                JOIN users tu ON tu.user_id = te.user_id"
             . ($where ? ' WHERE ' . implode(' AND ', $where) : '')
             . " ORDER BY FIELD(t.day_of_week, 'Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'), t.start_time", $params);
  foreach ($list as &$r) {
    $r['timetable_id'] = (int) $r['timetable_id'];
    $r['class_subject_id'] = (int) $r['class_subject_id'];
    $r['class_id'] = (int) $r['class_id'];
    $r['teacher_id'] = (int) $r['teacher_id'];
  }
  unset($r);
  return $list;
}

function timetableConflict(int $classSubjectId, string $day, string $start, string $end, ?string $room, int $ignoreId): ?string {
  $cs = row('SELECT class_id, teacher_id FROM class_subjects WHERE class_subject_id = ?', [$classSubjectId]);
  if (!$cs) { fail('The selected subject/teacher assignment does not exist.', 422); }
  $clash = rows("SELECT t.room_number, cs.class_id, cs.teacher_id, c.class_name, tu.full_name AS teacher_name,
                        TIME_FORMAT(t.start_time, '%H:%i') AS s, TIME_FORMAT(t.end_time, '%H:%i') AS e
                 FROM timetables t
                 JOIN class_subjects cs ON cs.class_subject_id = t.class_subject_id
                 JOIN classes c ON c.class_id = cs.class_id
                 JOIN teachers te ON te.teacher_id = cs.teacher_id
                 JOIN users tu ON tu.user_id = te.user_id
                 WHERE t.day_of_week = ? AND t.start_time < ? AND t.end_time > ? AND t.timetable_id <> ?",
                [$day, $end . ':00', $start . ':00', $ignoreId]);
  foreach ($clash as $c) {
    if ((int) $c['class_id'] === (int) $cs['class_id']) { return "Class {$c['class_name']} already has a lesson on $day from {$c['s']} to {$c['e']}."; }
    if ((int) $c['teacher_id'] === (int) $cs['teacher_id']) { return "{$c['teacher_name']} already teaches {$c['class_name']} on $day from {$c['s']} to {$c['e']}."; }
    if ($room !== null && $c['room_number'] !== null && strcasecmp($c['room_number'], $room) === 0) { return "Room $room is already used by {$c['class_name']} on $day from {$c['s']} to {$c['e']}."; }
  }
  return null;
}

function slotInput(array $b): array {
  $day = inEnum($b, 'day_of_week', DAYS);
  if ($day === null) { fail("The field 'day_of_week' is required.", 422); }
  $start = inTime($b, 'start_time', true);
  $end = inTime($b, 'end_time', true);
  if ($end <= $start) { fail('The end time must be after the start time.', 422); }
  return [inInt($b, 'class_subject_id', true), $day, $start, $end, inStr($b, 'room_number', false, 30)];
}

route('GET', 'timetable', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $where = []; $p = [];
  if ($u['role'] === 'Teacher') {
    $where[] = 'cs.teacher_id = ?'; $p[] = $u['teacher_id'];
  } elseif ((int) ($_GET['teacher_id'] ?? 0)) {
    $where[] = 'cs.teacher_id = ?'; $p[] = (int) $_GET['teacher_id'];
  }
  if ((int) ($_GET['class_id'] ?? 0)) { $where[] = 'cs.class_id = ?'; $p[] = (int) $_GET['class_id']; }
  if (!$where) { fail('Choose a class or a teacher.', 422); }
  out(['slots' => timetableRows($where, $p)]);
});

route('POST', 'timetable', function (array $m) {
  auth(['Admin']);
  [$cs, $day, $start, $end, $room] = slotInput(body());
  $msg = timetableConflict($cs, $day, $start, $end, $room, 0);
  if ($msg) { fail($msg, 409); }
  q('INSERT INTO timetables (class_subject_id, day_of_week, start_time, end_time, room_number) VALUES (?, ?, ?, ?, ?)', [$cs, $day, $start . ':00', $end . ':00', $room]);
  out(['timetable_id' => lastId()], 201);
});

route('PUT', 'timetable/(\d+)', function (array $m) {
  auth(['Admin']);
  $id = (int) $m[0];
  [$cs, $day, $start, $end, $room] = slotInput(body());
  $msg = timetableConflict($cs, $day, $start, $end, $room, $id);
  if ($msg) { fail($msg, 409); }
  q('UPDATE timetables SET class_subject_id = ?, day_of_week = ?, start_time = ?, end_time = ?, room_number = ? WHERE timetable_id = ?', [$cs, $day, $start . ':00', $end . ':00', $room, $id]);
  out(['message' => 'Lesson updated.']);
});

route('DELETE', 'timetable/(\d+)', function (array $m) {
  auth(['Admin']);
  q('DELETE FROM timetables WHERE timetable_id = ?', [(int) $m[0]]);
  out(['message' => 'Lesson removed.']);
});
