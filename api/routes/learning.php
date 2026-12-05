<?php
if (!defined('WAHIBA_API')) { exit; }

/* Exams, grades, assignments and submissions.
   Admin can manage everything; a teacher can manage only the subjects/classes assigned to them. */

function assertCanManageClassSubject(array $u, int $classSubjectId): void {
  if (!val('SELECT 1 FROM class_subjects WHERE class_subject_id = ?', [$classSubjectId])) { fail('The selected class/subject does not exist.', 422); }
  if ($u['role'] === 'Teacher' && !teacherOwnsClassSubject($u, $classSubjectId)) { fail('You can only manage your own classes and subjects.', 403); }
}

function examRow(int $examId): array {
  $e = row('SELECT e.*, cs.class_id, cs.teacher_id, c.class_name, s.subject_name
            FROM exams e JOIN class_subjects cs ON cs.class_subject_id = e.class_subject_id
            JOIN classes c ON c.class_id = cs.class_id JOIN subjects s ON s.subject_id = cs.subject_id
            WHERE e.exam_id = ?', [$examId]);
  if (!$e) { fail('Exam not found.', 404); }
  return $e;
}
function assertCanManageExam(array $u, array $exam): void {
  if ($u['role'] === 'Teacher' && (int) $exam['teacher_id'] !== (int) $u['teacher_id']) { fail('You can only manage your own exams.', 403); }
}

/* ================= exams ================= */

route('GET', 'exams', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $where = []; $p = [];
  if ($u['role'] === 'Teacher') { $where[] = 'cs.teacher_id = ?'; $p[] = $u['teacher_id']; }
  if ((int) ($_GET['class_id'] ?? 0)) { $where[] = 'cs.class_id = ?'; $p[] = (int) $_GET['class_id']; }
  out(['exams' => rows('SELECT e.exam_id, e.class_subject_id, e.title, e.exam_date, e.duration_minutes, e.total_marks, e.description,
                               cs.class_id, c.class_name, s.subject_name, tu.full_name AS teacher_name,
                               (SELECT COUNT(*) FROM grades g WHERE g.exam_id = e.exam_id) AS graded_count,
                               (SELECT COUNT(*) FROM students st WHERE st.class_id = cs.class_id) AS student_count
                        FROM exams e
                        JOIN class_subjects cs ON cs.class_subject_id = e.class_subject_id
                        JOIN classes c ON c.class_id = cs.class_id
                        JOIN subjects s ON s.subject_id = cs.subject_id
                        JOIN teachers t ON t.teacher_id = cs.teacher_id
                        JOIN users tu ON tu.user_id = t.user_id'
                        . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY e.exam_date DESC', $p)]);
});

function examInput(array $b): array {
  $total = inDecimal($b, 'total_marks', true);
  if ($total <= 0 || $total > 9999) { fail('Total marks must be between 1 and 9999.', 422); }
  return [inStr($b, 'title', true, 150), inDateTime($b, 'exam_date', true), inInt($b, 'duration_minutes'), $total, inStr($b, 'description', false, 2000)];
}

route('POST', 'exams', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $b = body();
  $cs = inInt($b, 'class_subject_id', true);
  assertCanManageClassSubject($u, $cs);
  [$title, $date, $dur, $total, $desc] = examInput($b);
  q('INSERT INTO exams (class_subject_id, title, exam_date, duration_minutes, total_marks, description) VALUES (?, ?, ?, ?, ?, ?)', [$cs, $title, $date, $dur, $total, $desc]);
  out(['exam_id' => lastId()], 201);
});

route('PUT', 'exams/(\d+)', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $exam = examRow((int) $m[0]);
  assertCanManageExam($u, $exam);
  [$title, $date, $dur, $total, $desc] = examInput(body());
  q('UPDATE exams SET title = ?, exam_date = ?, duration_minutes = ?, total_marks = ?, description = ? WHERE exam_id = ?', [$title, $date, $dur, $total, $desc, $exam['exam_id']]);
  out(['message' => 'Exam updated.']);
});

route('DELETE', 'exams/(\d+)', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $exam = examRow((int) $m[0]);
  assertCanManageExam($u, $exam);
  q('DELETE FROM exams WHERE exam_id = ?', [$exam['exam_id']]);
  out(['message' => 'Exam deleted.']);
});

route('GET', 'exams/(\d+)/grades', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $exam = examRow((int) $m[0]);
  assertCanManageExam($u, $exam);
  $students = rows("SELECT s.student_id, s.student_number, us.full_name, g.marks_obtained, g.remarks
                    FROM students s JOIN users us ON us.user_id = s.user_id
                    LEFT JOIN grades g ON g.student_id = s.student_id AND g.exam_id = ?
                    WHERE s.class_id = ? AND us.status = 'Active' ORDER BY us.full_name", [$exam['exam_id'], $exam['class_id']]);
  foreach ($students as &$s) { $s['student_id'] = (int) $s['student_id']; }
  unset($s);
  out(['exam' => ['exam_id' => (int) $exam['exam_id'], 'title' => $exam['title'], 'class_name' => $exam['class_name'], 'subject_name' => $exam['subject_name'], 'total_marks' => (float) $exam['total_marks']], 'students' => $students]);
});

route('POST', 'exams/(\d+)/grades', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $exam = examRow((int) $m[0]);
  assertCanManageExam($u, $exam);
  $b = body();
  $grades = is_array($b['grades'] ?? null) ? $b['grades'] : [];
  $total = (float) $exam['total_marks'];
  $valid = [];
  foreach (rows('SELECT student_id FROM students WHERE class_id = ?', [$exam['class_id']]) as $s) { $valid[(int) $s['student_id']] = true; }
  $saved = 0;
  transaction(function () use ($grades, $valid, $total, $exam, &$saved) {
    foreach ($grades as $g) {
      $sid = (int) ($g['student_id'] ?? 0);
      if (!isset($valid[$sid])) { continue; }
      $raw = $g['marks_obtained'] ?? '';
      if ($raw === '' || $raw === null) { continue; } // blank = not graded
      if (!is_numeric($raw) || (float) $raw < 0 || (float) $raw > $total) { fail("Marks must be between 0 and $total.", 422); }
      $remarks = isset($g['remarks']) ? mb_substr(trim((string) $g['remarks']), 0, 500) : null;
      if ($remarks === '') { $remarks = null; }
      q('INSERT INTO grades (exam_id, student_id, marks_obtained, remarks) VALUES (?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE marks_obtained = ?, remarks = ?, graded_at = NOW()', [$exam['exam_id'], $sid, (float) $raw, $remarks, (float) $raw, $remarks]);
      $saved++;
    }
  });
  out(['message' => "Grades saved for $saved student(s).", 'saved' => $saved]);
});

/* ================= assignments ================= */

route('GET', 'assignments', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $where = []; $p = [];
  if ($u['role'] === 'Teacher') { $where[] = 'cs.teacher_id = ?'; $p[] = $u['teacher_id']; }
  if ((int) ($_GET['class_id'] ?? 0)) { $where[] = 'cs.class_id = ?'; $p[] = (int) $_GET['class_id']; }
  out(['assignments' => rows("SELECT a.assignment_id, a.class_subject_id, a.title, a.description, a.assigned_date, a.due_date, a.total_marks, a.status,
                                     cs.class_id, c.class_name, s.subject_name,
                                     (SELECT COUNT(*) FROM submissions sb WHERE sb.assignment_id = a.assignment_id) AS submission_count,
                                     (SELECT COUNT(*) FROM students st WHERE st.class_id = cs.class_id) AS student_count
                              FROM assignments a
                              JOIN class_subjects cs ON cs.class_subject_id = a.class_subject_id
                              JOIN classes c ON c.class_id = cs.class_id
                              JOIN subjects s ON s.subject_id = cs.subject_id"
                              . ($where ? ' WHERE ' . implode(' AND ', $where) : '') . ' ORDER BY a.due_date DESC', $p)]);
});

function assignmentInput(array $b): array {
  return [inStr($b, 'title', true, 150), inStr($b, 'description', false, 5000), inDateTime($b, 'due_date'), inDecimal($b, 'total_marks'), inEnum($b, 'status', ['Draft', 'Published', 'Closed'], 'Draft')];
}
function assignmentRow(int $id): array {
  $a = row('SELECT a.*, cs.class_id, cs.teacher_id FROM assignments a JOIN class_subjects cs ON cs.class_subject_id = a.class_subject_id WHERE a.assignment_id = ?', [$id]);
  if (!$a) { fail('Assignment not found.', 404); }
  return $a;
}

route('POST', 'assignments', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $b = body();
  $cs = inInt($b, 'class_subject_id', true);
  assertCanManageClassSubject($u, $cs);
  [$title, $desc, $due, $total, $status] = assignmentInput($b);
  q('INSERT INTO assignments (class_subject_id, title, description, due_date, total_marks, status) VALUES (?, ?, ?, ?, ?, ?)', [$cs, $title, $desc, $due, $total, $status]);
  out(['assignment_id' => lastId()], 201);
});

route('PUT', 'assignments/(\d+)', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $a = assignmentRow((int) $m[0]);
  if ($u['role'] === 'Teacher' && (int) $a['teacher_id'] !== (int) $u['teacher_id']) { fail('You can only manage your own assignments.', 403); }
  [$title, $desc, $due, $total, $status] = assignmentInput(body());
  q('UPDATE assignments SET title = ?, description = ?, due_date = ?, total_marks = ?, status = ? WHERE assignment_id = ?', [$title, $desc, $due, $total, $status, $a['assignment_id']]);
  out(['message' => 'Assignment updated.']);
});

route('DELETE', 'assignments/(\d+)', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $a = assignmentRow((int) $m[0]);
  if ($u['role'] === 'Teacher' && (int) $a['teacher_id'] !== (int) $u['teacher_id']) { fail('You can only manage your own assignments.', 403); }
  q('DELETE FROM assignments WHERE assignment_id = ?', [$a['assignment_id']]);
  out(['message' => 'Assignment deleted.']);
});

route('GET', 'assignments/(\d+)/submissions', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $a = assignmentRow((int) $m[0]);
  if ($u['role'] === 'Teacher' && (int) $a['teacher_id'] !== (int) $u['teacher_id']) { fail('You can only view your own assignments.', 403); }
  $list = rows("SELECT s.student_id, s.student_number, us.full_name, sb.submission_id, sb.submission_text, sb.submitted_at, sb.status, sb.feedback, sb.grade
                FROM students s JOIN users us ON us.user_id = s.user_id
                LEFT JOIN submissions sb ON sb.student_id = s.student_id AND sb.assignment_id = ?
                WHERE s.class_id = ? AND us.status = 'Active' ORDER BY us.full_name", [$a['assignment_id'], $a['class_id']]);
  foreach ($list as &$r) { $r['student_id'] = (int) $r['student_id']; $r['submission_id'] = $r['submission_id'] === null ? null : (int) $r['submission_id']; }
  unset($r);
  out(['assignment' => ['assignment_id' => (int) $a['assignment_id'], 'title' => $a['title'], 'total_marks' => $a['total_marks'] === null ? null : (float) $a['total_marks']], 'submissions' => $list]);
});

route('PUT', 'submissions/(\d+)', function (array $m) {
  $u = auth(['Admin', 'Teacher']);
  $s = row('SELECT sb.submission_id, sb.student_id, a.assignment_id, a.title, a.total_marks, cs.teacher_id
            FROM submissions sb JOIN assignments a ON a.assignment_id = sb.assignment_id
            JOIN class_subjects cs ON cs.class_subject_id = a.class_subject_id WHERE sb.submission_id = ?', [(int) $m[0]]);
  if (!$s) { fail('Submission not found.', 404); }
  if ($u['role'] === 'Teacher' && (int) $s['teacher_id'] !== (int) $u['teacher_id']) { fail('You can only grade your own assignments.', 403); }
  $b = body();
  $grade = inDecimal($b, 'grade', true);
  if ($grade < 0 || ($s['total_marks'] !== null && $grade > (float) $s['total_marks'])) { fail('The grade must be between 0 and ' . ($s['total_marks'] ?? 'the total marks') . '.', 422); }
  q("UPDATE submissions SET grade = ?, feedback = ?, status = 'Graded' WHERE submission_id = ?", [$grade, inStr($b, 'feedback', false, 2000), $s['submission_id']]);
  $stu = val('SELECT user_id FROM students WHERE student_id = ?', [$s['student_id']]);
  if ($stu) { notifyUser((int) $stu, 'Assignment graded', 'Your work "' . $s['title'] . '" has been graded.', 'Assignment'); }
  out(['message' => 'Grade saved.']);
});
