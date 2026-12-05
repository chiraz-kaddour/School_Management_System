<?php
if (!defined('WAHIBA_API')) { exit; }

const ATT_STATUSES = ['Present', 'Absent', 'Late', 'Excused'];

function assertClassAccess(array $u, int $classId): void {
  if (!val('SELECT 1 FROM classes WHERE class_id = ?', [$classId])) { fail('Class not found.', 404); }
  if ($u['role'] === 'Teacher' && !teacherTeachesClass($u, $classId)) { fail('You do not teach this class.', 403); }
}

// Roll call sheet for one class and one day (one attendance record per student per day)
route('GET', 'attendance/roll', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $classId = (int) ($_GET['class_id'] ?? 0);
  $date = $_GET['date'] ?? date('Y-m-d');
  if (!$classId) { fail('Choose a class.', 422); }
  $d = DateTime::createFromFormat('Y-m-d', $date);
  if (!$d || $d->format('Y-m-d') !== $date) { fail('Invalid date.', 422); }
  assertClassAccess($u, $classId);
  $students = rows("SELECT s.student_id, s.student_number, us.full_name, a.status, a.notes
                    FROM students s
                    JOIN users us ON us.user_id = s.user_id
                    LEFT JOIN attendance a ON a.student_id = s.student_id AND a.attendance_date = ?
                    WHERE s.class_id = ? AND us.status = 'Active' ORDER BY us.full_name", [$date, $classId]);
  foreach ($students as &$s) { $s['student_id'] = (int) $s['student_id']; }
  unset($s);
  out(['class_id' => $classId, 'date' => $date, 'students' => $students]);
});

route('POST', 'attendance/roll', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $b = body();
  $classId = inInt($b, 'class_id', true);
  $date = inDate($b, 'date', true);
  if ($date > date('Y-m-d')) { fail('You cannot record attendance for a future date.', 422); }
  assertClassAccess($u, $classId);
  $records = is_array($b['records'] ?? null) ? $b['records'] : [];
  if (!$records) { fail('There are no attendance records to save.', 422); }

  $classStudents = rows('SELECT s.student_id, us.full_name FROM students s JOIN users us ON us.user_id = s.user_id WHERE s.class_id = ?', [$classId]);
  $names = [];
  foreach ($classStudents as $cs) { $names[(int) $cs['student_id']] = $cs['full_name']; }

  $saved = 0;
  transaction(function () use ($records, $names, $classId, $date, $u, &$saved) {
    foreach ($records as $r) {
      $sid = (int) ($r['student_id'] ?? 0);
      $status = $r['status'] ?? '';
      if (!isset($names[$sid]) || !in_array($status, ATT_STATUSES, true)) { continue; }
      $notes = isset($r['notes']) ? mb_substr(trim((string) $r['notes']), 0, 500) : null;
      if ($notes === '') { $notes = null; }
      $before = val('SELECT status FROM attendance WHERE student_id = ? AND attendance_date = ?', [$sid, $date]);
      q('INSERT INTO attendance (student_id, class_id, attendance_date, status, notes, recorded_by) VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE class_id = ?, status = ?, notes = ?, recorded_by = ?',
        [$sid, $classId, $date, $status, $notes, $u['user_id'], $classId, $status, $notes, $u['user_id']]);
      $saved++;
      if ($status === 'Absent' && $before !== 'Absent') {
        foreach (rows('SELECT p.user_id FROM student_parents sp JOIN parents p ON p.parent_id = sp.parent_id WHERE sp.student_id = ?', [$sid]) as $par) {
          notifyUser((int) $par['user_id'], 'Absence alert', $names[$sid] . ' was marked absent on ' . $date . '.', 'Absence Alert');
        }
      }
    }
  });
  out(['message' => "Attendance saved for $saved student(s).", 'saved' => $saved]);
});

// Per-student totals and the latest days for one class (Admin: any class, Teacher: own classes)
route('GET', 'attendance/summary', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $classId = (int) ($_GET['class_id'] ?? 0);
  if (!$classId) { fail('Choose a class.', 422); }
  assertClassAccess($u, $classId);
  $students = rows("SELECT s.student_id, s.student_number, us.full_name,
                           COUNT(a.attendance_id) AS total,
                           COALESCE(SUM(a.status = 'Present'), 0) AS present,
                           COALESCE(SUM(a.status = 'Absent'), 0) AS absent,
                           COALESCE(SUM(a.status = 'Late'), 0) AS late,
                           COALESCE(SUM(a.status = 'Excused'), 0) AS excused
                    FROM students s
                    JOIN users us ON us.user_id = s.user_id
                    LEFT JOIN attendance a ON a.student_id = s.student_id
                    WHERE s.class_id = ?
                    GROUP BY s.student_id, s.student_number, us.full_name
                    ORDER BY us.full_name", [$classId]);
  foreach ($students as &$s) {
    foreach (['student_id', 'total', 'present', 'absent', 'late', 'excused'] as $k) { $s[$k] = (int) $s[$k]; }
    $s['rate'] = $s['total'] > 0 ? round(($s['present'] + $s['late']) * 100 / $s['total'], 1) : null;
  }
  unset($s);
  $days = rows("SELECT attendance_date,
                       COALESCE(SUM(status = 'Present'), 0) AS present, COALESCE(SUM(status = 'Absent'), 0) AS absent,
                       COALESCE(SUM(status = 'Late'), 0) AS late, COALESCE(SUM(status = 'Excused'), 0) AS excused
                FROM attendance WHERE class_id = ? AND attendance_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
                GROUP BY attendance_date ORDER BY attendance_date DESC", [$classId]);
  foreach ($days as &$d) { foreach (['present', 'absent', 'late', 'excused'] as $k) { $d[$k] = (int) $d[$k]; } }
  unset($d);
  out(['students' => $students, 'days' => $days]);
});
