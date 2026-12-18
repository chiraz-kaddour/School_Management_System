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
