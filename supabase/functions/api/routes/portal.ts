import { fail, inInt, inStr, out, q, resolveStudentId, round1, round2, route, row, rows, val } from "../lib/core.ts";
import { timetableRows } from "./academics.ts";

/* Read-only data for one student: used by the Parent and Student portals
   (Admin and Teachers can open the same views for the students they are allowed to see). */

const PORTAL_ROLES = ["Parent", "Student", "Admin", "Teacher"];

route("GET", "parent/children", async (c) => {
  const u = await c.auth(["Parent"]);
  return out({
    children: await rows(
      `SELECT s.student_id, s.student_number, us.full_name, s.class_id, c.class_name, sp.relationship
       FROM student_parents sp
       JOIN students s ON s.student_id = sp.student_id
       JOIN users us ON us.user_id = s.user_id
       LEFT JOIN classes c ON c.class_id = s.class_id
       WHERE sp.parent_id = ? AND us.status = 'Active' ORDER BY us.full_name`, [u.parent_id]),
  });
});

route("GET", "portal/profile", async (c) => {
  const u = await c.auth(PORTAL_ROLES);
  const sid = await resolveStudentId(c, u);
  const s = await row(
    `SELECT s.student_id, s.student_number, s.enrollment_date, s.class_id, us.full_name, us.email, us.phone, c.class_name, c.grade_level, c.room_number
     FROM students s JOIN users us ON us.user_id = s.user_id LEFT JOIN classes c ON c.class_id = s.class_id WHERE s.student_id = ?`, [sid]);
  const parents = await rows(
    `SELECT pu.full_name, pu.phone, pu.email, sp.relationship
     FROM student_parents sp JOIN parents p ON p.parent_id = sp.parent_id JOIN users pu ON pu.user_id = p.user_id
     WHERE sp.student_id = ? ORDER BY pu.full_name`, [sid]);
  const year = await row("SELECT year_name FROM academic_years WHERE status = 'Active' ORDER BY start_date DESC LIMIT 1");
  return out({ student: s, parents, academic_year: year?.year_name ?? null });
});

route("GET", "portal/timetable", async (c) => {
  const u = await c.auth(PORTAL_ROLES);
  const sid = await resolveStudentId(c, u);
  const classId = Number(await val("SELECT class_id FROM students WHERE student_id = ?", [sid]) ?? 0);
  if (!classId) return out({ class_name: null, slots: [] });
  return out({ class_name: await val("SELECT class_name FROM classes WHERE class_id = ?", [classId]), slots: await timetableRows(["cs.class_id = ?"], [classId]) });
});

route("GET", "portal/attendance", async (c) => {
  const u = await c.auth(PORTAL_ROLES);
  const sid = await resolveStudentId(c, u);
  const items = await rows("SELECT attendance_date, status, notes FROM attendance WHERE student_id = ? ORDER BY attendance_date DESC LIMIT 200", [sid]);
  const sum: Record<string, number> = { Present: 0, Absent: 0, Late: 0, Excused: 0 };
  for (const r of await rows("SELECT status, COUNT(*) AS n FROM attendance WHERE student_id = ? GROUP BY status", [sid])) sum[r.status] = Number(r.n);
  const total = Object.values(sum).reduce((a, b) => a + b, 0);
  return out({ summary: sum, total, rate: total ? round1((sum.Present + sum.Late) * 100 / total) : null, items });
});

route("GET", "portal/results", async (c) => {
  const u = await c.auth(PORTAL_ROLES);
  const sid = await resolveStudentId(c, u);
  const items = await rows(
    `SELECT e.exam_id, e.title AS exam, e.exam_date, s.subject_name, g.marks_obtained, e.total_marks, g.remarks
     FROM grades g JOIN exams e ON e.exam_id = g.exam_id
     JOIN class_subjects cs ON cs.class_subject_id = e.class_subject_id
     JOIN subjects s ON s.subject_id = cs.subject_id
     WHERE g.student_id = ? ORDER BY e.exam_date DESC`, [sid]);
  let sum = 0, n = 0;
  for (const i of items) {
    i.marks_obtained = Number(i.marks_obtained);
    i.total_marks = i.total_marks === null ? null : Number(i.total_marks);
    if (i.total_marks) { i.score_out_of_20 = round2(i.marks_obtained / i.total_marks * 20); sum += i.score_out_of_20; n++; }
    else i.score_out_of_20 = null;
  }
  return out({ items, average_out_of_20: n ? round2(sum / n) : null });
});

route("GET", "portal/exams", async (c) => {
  const u = await c.auth(PORTAL_ROLES);
  const sid = await resolveStudentId(c, u);
  return out({
    items: await rows(
      `SELECT e.exam_id, e.title, e.exam_date, e.duration_minutes, e.total_marks, e.description, s.subject_name, c.class_name
       FROM students st
       JOIN class_subjects cs ON cs.class_id = st.class_id
       JOIN exams e ON e.class_subject_id = cs.class_subject_id
       JOIN subjects s ON s.subject_id = cs.subject_id
       JOIN classes c ON c.class_id = cs.class_id
       WHERE st.student_id = ? ORDER BY e.exam_date DESC`, [sid]),
  });
});

route("GET", "portal/assignments", async (c) => {
  const u = await c.auth(PORTAL_ROLES);
  const sid = await resolveStudentId(c, u);
  return out({
    items: await rows(
      `SELECT a.assignment_id, a.title, a.description, a.assigned_date, a.due_date, a.total_marks, a.status AS assignment_status,
              s.subject_name, sb.submission_id, sb.submission_text, sb.submitted_at, sb.status AS submission_status, sb.grade, sb.feedback
       FROM students st
       JOIN class_subjects cs ON cs.class_id = st.class_id
       JOIN assignments a ON a.class_subject_id = cs.class_subject_id
       JOIN subjects s ON s.subject_id = cs.subject_id
       LEFT JOIN submissions sb ON sb.assignment_id = a.assignment_id AND sb.student_id = st.student_id
       WHERE st.student_id = ? AND a.status IN ('Published','Closed') ORDER BY a.due_date DESC NULLS LAST`, [sid]),
  });
});

// A student hands in (or updates) their own work
route("POST", "portal/submit", async (c) => {
  const u = await c.auth(["Student"]);
  const b = await c.body();
  const aid = inInt(b, "assignment_id", true);
  const text = inStr(b, "submission_text", true, 10000);
  const a = await row(
    `SELECT a.assignment_id, a.status, (a.due_date IS NOT NULL AND a.due_date < now()) AS is_late
     FROM assignments a
     JOIN class_subjects cs ON cs.class_subject_id = a.class_subject_id
     JOIN students st ON st.class_id = cs.class_id WHERE a.assignment_id = ? AND st.student_id = ?`, [aid, u.student_id]);
  if (!a) fail("This assignment is not available for you.", 404);
  if (a.status !== "Published") fail("This assignment is no longer open for submissions.", 422);
  const existing = await row("SELECT submission_id, status FROM submissions WHERE assignment_id = ? AND student_id = ?", [aid, u.student_id]);
  if (existing && existing.status === "Graded") fail("This work has already been graded and cannot be changed.", 422);
  const status = a.is_late ? "Late" : "Submitted";
  await q(
    `INSERT INTO submissions (assignment_id, student_id, submission_text, submitted_at, status) VALUES (?, ?, ?, now(), ?)
     ON CONFLICT (assignment_id, student_id) DO UPDATE SET submission_text = EXCLUDED.submission_text, submitted_at = now(), status = EXCLUDED.status`,
    [aid, u.student_id, text, status]);
  return out({ message: a.is_late ? "Submitted (marked as late)." : "Submitted successfully." });
});
