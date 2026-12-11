import { out, round1, route, row, rows, val, weekdayName } from "../lib/core.ts";
import { timetableRows } from "./academics.ts";

const HOURS = "COALESCE(SUM(EXTRACT(EPOCH FROM (t.end_time - t.start_time))), 0) / 3600";

// Finance card of the admin dashboard. Returns null (card hidden) if the finance migration has not been run yet.
async function financeSummary() {
  try {
    return await row(
        `SELECT (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'Completed' AND paid_on >= date_trunc('month', CURRENT_DATE)) AS collected_this_month,
                COALESCE(SUM(balance), 0) AS outstanding,
                COALESCE(SUM(balance) FILTER (WHERE status = 'Overdue'), 0) AS overdue,
                COUNT(*) FILTER (WHERE status = 'Overdue') AS overdue_invoices
         FROM (SELECT (i.amount - i.discount - COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.invoice_id = i.invoice_id AND p.status = 'Completed'), 0)) AS balance,
                      CASE WHEN i.due_date < CURRENT_DATE THEN 'Overdue' ELSE 'Open' END AS status
               FROM invoices i WHERE i.status = 'Open') x WHERE balance > 0`);
  } catch (e) {
    console.error("Finance summary unavailable (was the finance migration run?):", (e as Error).message);
    return null;
  }
}

route("GET", "dashboard", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);

  if (u.role === "Admin") {
    const days = await rows(
      `SELECT attendance_date,
              COUNT(*) FILTER (WHERE status = 'Present') AS present, COUNT(*) FILTER (WHERE status = 'Absent') AS absent,
              COUNT(*) FILTER (WHERE status = 'Late') AS late, COUNT(*) FILTER (WHERE status = 'Excused') AS excused
       FROM attendance WHERE attendance_date >= CURRENT_DATE - 14
       GROUP BY attendance_date ORDER BY attendance_date DESC LIMIT 5`);
    return out({
      role: "Admin",
      counts: {
        students: Number(await val("SELECT COUNT(*) FROM students s JOIN users u ON u.user_id = s.user_id WHERE u.status = 'Active'")),
        teachers: Number(await val("SELECT COUNT(*) FROM teachers t JOIN users u ON u.user_id = t.user_id WHERE u.status = 'Active'")),
        parents: Number(await val("SELECT COUNT(*) FROM parents p JOIN users u ON u.user_id = p.user_id WHERE u.status = 'Active'")),
        classes: Number(await val("SELECT COUNT(*) FROM classes")),
        unassigned_students: Number(await val("SELECT COUNT(*) FROM students WHERE class_id IS NULL")),
      },
      students_per_class: await rows("SELECT c.class_name, c.capacity, COUNT(s.student_id) AS students FROM classes c LEFT JOIN students s ON s.class_id = c.class_id GROUP BY c.class_id, c.class_name, c.capacity ORDER BY c.class_name"),
      attendance_days: days.reverse(),
      recent_accounts: await rows("SELECT u.full_name, u.login_code, u.created_at, r.role_name AS role FROM users u JOIN roles r ON r.role_id = u.role_id ORDER BY u.user_id DESC LIMIT 5"),
      announcements: await rows("SELECT announcement_id, title, published_at, priority FROM announcements WHERE status = 'Published' ORDER BY published_at DESC NULLS LAST LIMIT 3"),
      finance: await financeSummary(),
    });
  }

  // Teacher
  const tid = u.teacher_id;
  const today = weekdayName();
  return out({
    role: "Teacher",
    counts: {
      classes: Number(await val("SELECT COUNT(DISTINCT class_id) FROM class_subjects WHERE teacher_id = ?", [tid])),
      students: Number(await val("SELECT COUNT(*) FROM students WHERE class_id IN (SELECT class_id FROM class_subjects WHERE teacher_id = ?)", [tid])),
      lessons_today: Number(await val("SELECT COUNT(*) FROM timetables t JOIN class_subjects cs ON cs.class_subject_id = t.class_subject_id WHERE cs.teacher_id = ? AND t.day_of_week = ?", [tid, today])),
      weekly_hours: round1(Number(await val(`SELECT ${HOURS} FROM timetables t JOIN class_subjects cs ON cs.class_subject_id = t.class_subject_id WHERE cs.teacher_id = ?`, [tid]))),
    },
    today,
    lessons_today: await timetableRows(["cs.teacher_id = ?", "t.day_of_week = ?"], [tid, today]),
    announcements: await rows("SELECT a.announcement_id, a.title, a.published_at, a.priority FROM announcement_recipients r JOIN announcements a ON a.announcement_id = r.announcement_id WHERE r.user_id = ? AND a.status = 'Published' ORDER BY a.published_at DESC NULLS LAST LIMIT 3", [u.user_id]),
  });
});

route("GET", "reports", async (c) => {
  await c.auth(["Admin"]);
  const att = (await row(
    `SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE status = 'Present') AS present, COUNT(*) FILTER (WHERE status = 'Absent') AS absent,
            COUNT(*) FILTER (WHERE status = 'Late') AS late, COUNT(*) FILTER (WHERE status = 'Excused') AS excused FROM attendance`))!;
  for (const k of Object.keys(att)) att[k] = Number(att[k]);
  att.rate = att.total ? round1((att.present + att.late) * 100 / att.total) : null;
  return out({
    enrollment: await rows("SELECT c.class_name, c.capacity, COUNT(s.student_id) AS students FROM classes c LEFT JOIN students s ON s.class_id = c.class_id GROUP BY c.class_id, c.class_name, c.capacity ORDER BY c.class_name"),
    teacher_workload: await rows(
      `SELECT u.full_name, t.teacher_id,
              (SELECT COUNT(*) FROM class_subjects cs WHERE cs.teacher_id = t.teacher_id) AS assignments,
              (SELECT ROUND((COALESCE(SUM(EXTRACT(EPOCH FROM (tt.end_time - tt.start_time))), 0) / 3600)::numeric, 1)
                 FROM timetables tt JOIN class_subjects cs2 ON cs2.class_subject_id = tt.class_subject_id WHERE cs2.teacher_id = t.teacher_id) AS weekly_hours
       FROM teachers t JOIN users u ON u.user_id = t.user_id ORDER BY u.full_name`),
    attendance: att,
    grades_by_class: await rows(
      `SELECT c.class_name, COUNT(g.grade_id) AS grades, ROUND(AVG(g.marks_obtained / e.total_marks * 20), 2) AS average_out_of_20
       FROM classes c
       LEFT JOIN class_subjects cs ON cs.class_id = c.class_id
       LEFT JOIN exams e ON e.class_subject_id = cs.class_subject_id AND e.total_marks > 0
       LEFT JOIN grades g ON g.exam_id = e.exam_id
       GROUP BY c.class_id, c.class_name ORDER BY c.class_name`),
  });
});
