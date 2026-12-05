<?php
if (!defined('WAHIBA_API')) { exit; }

route('GET', 'dashboard', function (array $m) {
  $u = auth(['Admin', 'Teacher']);

  if ($u['role'] === 'Admin') {
    $days = rows("SELECT attendance_date,
                         COALESCE(SUM(status = 'Present'), 0) AS present, COALESCE(SUM(status = 'Absent'), 0) AS absent,
                         COALESCE(SUM(status = 'Late'), 0) AS late, COALESCE(SUM(status = 'Excused'), 0) AS excused
                  FROM attendance WHERE attendance_date >= DATE_SUB(CURDATE(), INTERVAL 14 DAY)
                  GROUP BY attendance_date ORDER BY attendance_date DESC LIMIT 5");
    foreach ($days as &$d) { foreach (['present', 'absent', 'late', 'excused'] as $k) { $d[$k] = (int) $d[$k]; } }
    unset($d);
    out(['role' => 'Admin',
      'counts' => [
        'students' => (int) val("SELECT COUNT(*) FROM students s JOIN users u ON u.user_id = s.user_id WHERE u.status = 'Active'"),
        'teachers' => (int) val("SELECT COUNT(*) FROM teachers t JOIN users u ON u.user_id = t.user_id WHERE u.status = 'Active'"),
        'parents' => (int) val("SELECT COUNT(*) FROM parents p JOIN users u ON u.user_id = p.user_id WHERE u.status = 'Active'"),
        'classes' => (int) val('SELECT COUNT(*) FROM classes'),
        'unassigned_students' => (int) val('SELECT COUNT(*) FROM students WHERE class_id IS NULL'),
      ],
      'students_per_class' => rows('SELECT c.class_name, c.capacity, COUNT(s.student_id) AS students FROM classes c LEFT JOIN students s ON s.class_id = c.class_id GROUP BY c.class_id, c.class_name, c.capacity ORDER BY c.class_name'),
      'attendance_days' => array_reverse($days),
      'recent_accounts' => rows("SELECT u.full_name, u.login_code, u.created_at, r.role_name AS role FROM users u JOIN roles r ON r.role_id = u.role_id ORDER BY u.user_id DESC LIMIT 5"),
      'announcements' => rows("SELECT announcement_id, title, published_at, priority FROM announcements WHERE status = 'Published' ORDER BY published_at DESC LIMIT 3"),
    ]);
  }

  // Teacher
  $tid = $u['teacher_id'];
  $today = date('l');
  out(['role' => 'Teacher',
    'counts' => [
      'classes' => (int) val('SELECT COUNT(DISTINCT class_id) FROM class_subjects WHERE teacher_id = ?', [$tid]),
      'students' => (int) val('SELECT COUNT(*) FROM students WHERE class_id IN (SELECT class_id FROM class_subjects WHERE teacher_id = ?)', [$tid]),
      'lessons_today' => (int) val('SELECT COUNT(*) FROM timetables t JOIN class_subjects cs ON cs.class_subject_id = t.class_subject_id WHERE cs.teacher_id = ? AND t.day_of_week = ?', [$tid, $today]),
      'weekly_hours' => round((float) val('SELECT COALESCE(SUM(TIME_TO_SEC(TIMEDIFF(t.end_time, t.start_time))), 0) / 3600 FROM timetables t JOIN class_subjects cs ON cs.class_subject_id = t.class_subject_id WHERE cs.teacher_id = ?', [$tid]), 1),
    ],
    'today' => $today,
    'lessons_today' => timetableRows(['cs.teacher_id = ?', 't.day_of_week = ?'], [$tid, $today]),
    'announcements' => rows("SELECT a.announcement_id, a.title, a.published_at, a.priority FROM announcement_recipients r JOIN announcements a ON a.announcement_id = r.announcement_id WHERE r.user_id = ? AND a.status = 'Published' ORDER BY a.published_at DESC LIMIT 3", [$u['user_id']]),
  ]);
});

route('GET', 'reports', function (array $m) {
  auth(['Admin']);
  $att = row("SELECT COUNT(*) AS total, COALESCE(SUM(status = 'Present'), 0) AS present, COALESCE(SUM(status = 'Absent'), 0) AS absent,
                     COALESCE(SUM(status = 'Late'), 0) AS late, COALESCE(SUM(status = 'Excused'), 0) AS excused FROM attendance");
  foreach ($att as $k => $v) { $att[$k] = (int) $v; }
  $att['rate'] = $att['total'] ? round(($att['present'] + $att['late']) * 100 / $att['total'], 1) : null;
  out([
    'enrollment' => rows('SELECT c.class_name, c.capacity, COUNT(s.student_id) AS students FROM classes c LEFT JOIN students s ON s.class_id = c.class_id GROUP BY c.class_id, c.class_name, c.capacity ORDER BY c.class_name'),
    'teacher_workload' => rows("SELECT u.full_name, t.teacher_id,
                                       (SELECT COUNT(*) FROM class_subjects cs WHERE cs.teacher_id = t.teacher_id) AS assignments,
                                       (SELECT COALESCE(SUM(TIME_TO_SEC(TIMEDIFF(tt.end_time, tt.start_time))), 0) / 3600 FROM timetables tt JOIN class_subjects cs2 ON cs2.class_subject_id = tt.class_subject_id WHERE cs2.teacher_id = t.teacher_id) AS weekly_hours
                                FROM teachers t JOIN users u ON u.user_id = t.user_id ORDER BY u.full_name"),
    'attendance' => $att,
    'grades_by_class' => rows('SELECT c.class_name, COUNT(g.grade_id) AS grades, ROUND(AVG(g.marks_obtained / e.total_marks * 20), 2) AS average_out_of_20
                               FROM classes c
                               LEFT JOIN class_subjects cs ON cs.class_id = c.class_id
                               LEFT JOIN exams e ON e.class_subject_id = cs.class_subject_id AND e.total_marks > 0
                               LEFT JOIN grades g ON g.exam_id = e.exam_id
                               GROUP BY c.class_id, c.class_name ORDER BY c.class_name'),
  ]);
});
