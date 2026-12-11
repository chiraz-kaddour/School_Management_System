import { fail, inDate, inInt, isValidDate, notifyUser, out, rows, Row, round1, route, teacherTeachesClass, today, transaction, val } from "../lib/core.ts";

const ATT_STATUSES = ["Present", "Absent", "Late", "Excused"];

async function assertClassAccess(u: Row, classId: number): Promise<void> {
  if (!await val("SELECT 1 FROM classes WHERE class_id = ?", [classId])) fail("Class not found.", 404);
  if (u.role === "Teacher" && !await teacherTeachesClass(u, classId)) fail("You do not teach this class.", 403);
}

// Roll call sheet for one class and one day (one attendance record per student per day)
route("GET", "attendance/roll", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const classId = parseInt(c.query.class_id ?? "0", 10) || 0;
  const date = c.query.date || today();
  if (!classId) fail("Choose a class.", 422);
  if (!isValidDate(date)) fail("Invalid date.", 422);
  await assertClassAccess(u, classId);
  const students = await rows(
    `SELECT s.student_id, s.student_number, us.full_name, a.status, a.notes
     FROM students s
     JOIN users us ON us.user_id = s.user_id
     LEFT JOIN attendance a ON a.student_id = s.student_id AND a.attendance_date = ?
     WHERE s.class_id = ? AND us.status = 'Active' ORDER BY us.full_name`, [date, classId]);
  for (const s of students) s.student_id = Number(s.student_id);
  return out({ class_id: classId, date, students });
});

route("POST", "attendance/roll", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const b = await c.body();
  const classId = inInt(b, "class_id", true);
  const date = inDate(b, "date", true);
  if (date > today()) fail("You cannot record attendance for a future date.", 422);
  await assertClassAccess(u, classId);
  const records: Row[] = Array.isArray(b.records) ? b.records : [];
  if (!records.length) fail("There are no attendance records to save.", 422);

  const names: Record<number, string> = {};
  for (const s of await rows("SELECT s.student_id, us.full_name FROM students s JOIN users us ON us.user_id = s.user_id WHERE s.class_id = ?", [classId])) {
    names[Number(s.student_id)] = s.full_name;
  }

  let saved = 0;
  await transaction(async (t) => {
    for (const r of records) {
      const sid = parseInt(String(r?.student_id ?? 0), 10) || 0;
      const status = r?.status ?? "";
      if (!(sid in names) || !ATT_STATUSES.includes(status)) continue;
      let notes: string | null = r.notes !== undefined && r.notes !== null ? [...String(r.notes).trim()].slice(0, 500).join("") : null;
      if (notes === "") notes = null;
      const before = await t.val("SELECT status FROM attendance WHERE student_id = ? AND attendance_date = ?", [sid, date]);
      await t.run(
        `INSERT INTO attendance (student_id, class_id, attendance_date, status, notes, recorded_by) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (student_id, attendance_date) DO UPDATE
           SET class_id = EXCLUDED.class_id, status = EXCLUDED.status, notes = EXCLUDED.notes, recorded_by = EXCLUDED.recorded_by`,
        [sid, classId, date, status, notes, u.user_id]);
      saved++;
      if (status === "Absent" && before !== "Absent") {
        for (const par of await t.rows("SELECT p.user_id FROM student_parents sp JOIN parents p ON p.parent_id = sp.parent_id WHERE sp.student_id = ?", [sid])) {
          await notifyUser(t, Number(par.user_id), "Absence alert", `${names[sid]} was marked absent on ${date}.`, "Absence Alert");
        }
      }
    }
  });
  return out({ message: `Attendance saved for ${saved} student(s).`, saved });
});

// Per-student totals and the latest days for one class (Admin: any class, Teacher: own classes)
route("GET", "attendance/summary", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const classId = parseInt(c.query.class_id ?? "0", 10) || 0;
  if (!classId) fail("Choose a class.", 422);
  await assertClassAccess(u, classId);
  const students = await rows(
    `SELECT s.student_id, s.student_number, us.full_name,
            COUNT(a.attendance_id) AS total,
            COUNT(*) FILTER (WHERE a.status = 'Present') AS present,
            COUNT(*) FILTER (WHERE a.status = 'Absent') AS absent,
            COUNT(*) FILTER (WHERE a.status = 'Late') AS late,
            COUNT(*) FILTER (WHERE a.status = 'Excused') AS excused
     FROM students s
     JOIN users us ON us.user_id = s.user_id
     LEFT JOIN attendance a ON a.student_id = s.student_id
     WHERE s.class_id = ?
     GROUP BY s.student_id, s.student_number, us.full_name
     ORDER BY us.full_name`, [classId]);
  for (const s of students) {
    for (const k of ["student_id", "total", "present", "absent", "late", "excused"]) s[k] = Number(s[k]);
    s.rate = s.total > 0 ? round1((s.present + s.late) * 100 / s.total) : null;
  }
  const days = await rows(
    `SELECT attendance_date,
            COUNT(*) FILTER (WHERE status = 'Present') AS present, COUNT(*) FILTER (WHERE status = 'Absent') AS absent,
            COUNT(*) FILTER (WHERE status = 'Late') AS late, COUNT(*) FILTER (WHERE status = 'Excused') AS excused
     FROM attendance WHERE class_id = ? AND attendance_date >= CURRENT_DATE - 30
     GROUP BY attendance_date ORDER BY attendance_date DESC`, [classId]);
  return out({ students, days });
});
