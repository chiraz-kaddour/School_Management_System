import {
  fail, inDateTime, inDecimal, inEnum, inInt, inStr, notifyUser, out, q, route, row, rows, Row, teacherOwnsClassSubject, transaction, val, db,
} from "../lib/core.ts";

/* Exams, grades, assignments and submissions.
   Admin can manage everything; a teacher can manage only the subjects/classes assigned to them. */

async function assertCanManageClassSubject(u: Row, classSubjectId: number): Promise<void> {
  if (!await val("SELECT 1 FROM class_subjects WHERE class_subject_id = ?", [classSubjectId])) fail("The selected class/subject does not exist.", 422);
  if (u.role === "Teacher" && !await teacherOwnsClassSubject(u, classSubjectId)) fail("You can only manage your own classes and subjects.", 403);
}

async function examRow(examId: number): Promise<Row> {
  const e = await row(
    `SELECT e.*, cs.class_id, cs.teacher_id, c.class_name, s.subject_name
     FROM exams e JOIN class_subjects cs ON cs.class_subject_id = e.class_subject_id
     JOIN classes c ON c.class_id = cs.class_id JOIN subjects s ON s.subject_id = cs.subject_id
     WHERE e.exam_id = ?`, [examId]);
  if (!e) fail("Exam not found.", 404);
  return e;
}
function assertCanManageExam(u: Row, exam: Row): void {
  if (u.role === "Teacher" && Number(exam.teacher_id) !== Number(u.teacher_id)) fail("You can only manage your own exams.", 403);
}

/* ================= exams ================= */

route("GET", "exams", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const where: string[] = [];
  const p: unknown[] = [];
  if (u.role === "Teacher") { where.push("cs.teacher_id = ?"); p.push(u.teacher_id); }
  if (parseInt(c.query.class_id ?? "0", 10)) { where.push("cs.class_id = ?"); p.push(parseInt(c.query.class_id, 10)); }
  return out({
    exams: await rows(
      `SELECT e.exam_id, e.class_subject_id, e.title, e.exam_date, e.duration_minutes, e.total_marks, e.description,
              cs.class_id, c.class_name, s.subject_name, tu.full_name AS teacher_name,
              (SELECT COUNT(*) FROM grades g WHERE g.exam_id = e.exam_id) AS graded_count,
              (SELECT COUNT(*) FROM students st WHERE st.class_id = cs.class_id) AS student_count
       FROM exams e
       JOIN class_subjects cs ON cs.class_subject_id = e.class_subject_id
       JOIN classes c ON c.class_id = cs.class_id
       JOIN subjects s ON s.subject_id = cs.subject_id
       JOIN teachers t ON t.teacher_id = cs.teacher_id
       JOIN users tu ON tu.user_id = t.user_id`
      + (where.length ? ` WHERE ${where.join(" AND ")}` : "") + " ORDER BY e.exam_date DESC", p),
  });
});

function examInput(b: Row): [string, string, number | null, number, string | null] {
  const total = inDecimal(b, "total_marks", true);
  if (total <= 0 || total > 9999) fail("Total marks must be between 1 and 9999.", 422);
  return [inStr(b, "title", true, 150), inDateTime(b, "exam_date", true), inInt(b, "duration_minutes", false), total, inStr(b, "description", false, 2000)];
}

route("POST", "exams", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const b = await c.body();
  const cs = inInt(b, "class_subject_id", true);
  await assertCanManageClassSubject(u, cs);
  const [title, date, dur, total, desc] = examInput(b);
  const id = await val("INSERT INTO exams (class_subject_id, title, exam_date, duration_minutes, total_marks, description) VALUES (?, ?, ?, ?, ?, ?) RETURNING exam_id",
    [cs, title, date, dur, total, desc]);
  return out({ exam_id: Number(id) }, 201);
});

route("PUT", "exams/(\\d+)", async (c, m) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const exam = await examRow(parseInt(m[0], 10));
  assertCanManageExam(u, exam);
  const [title, date, dur, total, desc] = examInput(await c.body());
  await q("UPDATE exams SET title = ?, exam_date = ?, duration_minutes = ?, total_marks = ?, description = ? WHERE exam_id = ?",
    [title, date, dur, total, desc, exam.exam_id]);
  return out({ message: "Exam updated." });
});

route("DELETE", "exams/(\\d+)", async (c, m) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const exam = await examRow(parseInt(m[0], 10));
  assertCanManageExam(u, exam);
  await q("DELETE FROM exams WHERE exam_id = ?", [exam.exam_id]);
  return out({ message: "Exam deleted." });
});

route("GET", "exams/(\\d+)/grades", async (c, m) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const exam = await examRow(parseInt(m[0], 10));
  assertCanManageExam(u, exam);
  const students = await rows(
    `SELECT s.student_id, s.student_number, us.full_name, g.marks_obtained, g.remarks
     FROM students s JOIN users us ON us.user_id = s.user_id
     LEFT JOIN grades g ON g.student_id = s.student_id AND g.exam_id = ?
     WHERE s.class_id = ? AND us.status = 'Active' ORDER BY us.full_name`, [exam.exam_id, exam.class_id]);
  for (const s of students) s.student_id = Number(s.student_id);
  return out({
    exam: { exam_id: Number(exam.exam_id), title: exam.title, class_name: exam.class_name, subject_name: exam.subject_name, total_marks: Number(exam.total_marks) },
    students,
  });
});

route("POST", "exams/(\\d+)/grades", async (c, m) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const exam = await examRow(parseInt(m[0], 10));
  assertCanManageExam(u, exam);
  const b = await c.body();
  const grades: Row[] = Array.isArray(b.grades) ? b.grades : [];
  const total = Number(exam.total_marks);
  const valid = new Set((await rows("SELECT student_id FROM students WHERE class_id = ?", [exam.class_id])).map((s) => Number(s.student_id)));
  let saved = 0;
  await transaction(async (t) => {
    for (const g of grades) {
      const sid = parseInt(String(g?.student_id ?? 0), 10) || 0;
      if (!valid.has(sid)) continue;
      const raw = g.marks_obtained ?? "";
      if (raw === "" || raw === null) continue; // blank = not graded
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0 || n > total) fail(`Marks must be between 0 and ${total}.`, 422);
      let remarks: string | null = g.remarks !== undefined && g.remarks !== null ? [...String(g.remarks).trim()].slice(0, 500).join("") : null;
      if (remarks === "") remarks = null;
      await t.run(
        `INSERT INTO grades (exam_id, student_id, marks_obtained, remarks) VALUES (?, ?, ?, ?)
         ON CONFLICT (exam_id, student_id) DO UPDATE SET marks_obtained = EXCLUDED.marks_obtained, remarks = EXCLUDED.remarks, graded_at = now()`,
        [exam.exam_id, sid, n, remarks]);
      saved++;
    }
  });
  return out({ message: `Grades saved for ${saved} student(s).`, saved });
});

/* ================= assignments ================= */

route("GET", "assignments", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const where: string[] = [];
  const p: unknown[] = [];
  if (u.role === "Teacher") { where.push("cs.teacher_id = ?"); p.push(u.teacher_id); }
  if (parseInt(c.query.class_id ?? "0", 10)) { where.push("cs.class_id = ?"); p.push(parseInt(c.query.class_id, 10)); }
  return out({
    assignments: await rows(
      `SELECT a.assignment_id, a.class_subject_id, a.title, a.description, a.assigned_date, a.due_date, a.total_marks, a.status,
              cs.class_id, c.class_name, s.subject_name,
              (SELECT COUNT(*) FROM submissions sb WHERE sb.assignment_id = a.assignment_id) AS submission_count,
              (SELECT COUNT(*) FROM students st WHERE st.class_id = cs.class_id) AS student_count
       FROM assignments a
       JOIN class_subjects cs ON cs.class_subject_id = a.class_subject_id
       JOIN classes c ON c.class_id = cs.class_id
       JOIN subjects s ON s.subject_id = cs.subject_id`
      + (where.length ? ` WHERE ${where.join(" AND ")}` : "") + " ORDER BY a.due_date DESC NULLS LAST", p),
  });
});

function assignmentInput(b: Row): [string, string | null, string | null, number | null, string | null] {
  return [inStr(b, "title", true, 150), inStr(b, "description", false, 5000), inDateTime(b, "due_date", false), inDecimal(b, "total_marks", false),
    inEnum(b, "status", ["Draft", "Published", "Closed"], "Draft")];
}
async function assignmentRow(id: number): Promise<Row> {
  const a = await row("SELECT a.*, cs.class_id, cs.teacher_id FROM assignments a JOIN class_subjects cs ON cs.class_subject_id = a.class_subject_id WHERE a.assignment_id = ?", [id]);
  if (!a) fail("Assignment not found.", 404);
  return a;
}

route("POST", "assignments", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const b = await c.body();
  const cs = inInt(b, "class_subject_id", true);
  await assertCanManageClassSubject(u, cs);
  const [title, desc, due, total, status] = assignmentInput(b);
  const id = await val("INSERT INTO assignments (class_subject_id, title, description, due_date, total_marks, status) VALUES (?, ?, ?, ?, ?, ?) RETURNING assignment_id",
    [cs, title, desc, due, total, status]);
  return out({ assignment_id: Number(id) }, 201);
});

route("PUT", "assignments/(\\d+)", async (c, m) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const a = await assignmentRow(parseInt(m[0], 10));
  if (u.role === "Teacher" && Number(a.teacher_id) !== Number(u.teacher_id)) fail("You can only manage your own assignments.", 403);
  const [title, desc, due, total, status] = assignmentInput(await c.body());
  await q("UPDATE assignments SET title = ?, description = ?, due_date = ?, total_marks = ?, status = ? WHERE assignment_id = ?",
    [title, desc, due, total, status, a.assignment_id]);
  return out({ message: "Assignment updated." });
});

route("DELETE", "assignments/(\\d+)", async (c, m) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const a = await assignmentRow(parseInt(m[0], 10));
  if (u.role === "Teacher" && Number(a.teacher_id) !== Number(u.teacher_id)) fail("You can only manage your own assignments.", 403);
  await q("DELETE FROM assignments WHERE assignment_id = ?", [a.assignment_id]);
  return out({ message: "Assignment deleted." });
});

route("GET", "assignments/(\\d+)/submissions", async (c, m) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const a = await assignmentRow(parseInt(m[0], 10));
  if (u.role === "Teacher" && Number(a.teacher_id) !== Number(u.teacher_id)) fail("You can only view your own assignments.", 403);
  const list = await rows(
    `SELECT s.student_id, s.student_number, us.full_name, sb.submission_id, sb.submission_text, sb.submitted_at, sb.status, sb.feedback, sb.grade
     FROM students s JOIN users us ON us.user_id = s.user_id
     LEFT JOIN submissions sb ON sb.student_id = s.student_id AND sb.assignment_id = ?
     WHERE s.class_id = ? AND us.status = 'Active' ORDER BY us.full_name`, [a.assignment_id, a.class_id]);
  for (const r of list) { r.student_id = Number(r.student_id); r.submission_id = r.submission_id === null ? null : Number(r.submission_id); }
  return out({
    assignment: { assignment_id: Number(a.assignment_id), title: a.title, total_marks: a.total_marks === null ? null : Number(a.total_marks) },
    submissions: list,
  });
});

route("PUT", "submissions/(\\d+)", async (c, m) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const s = await row(
    `SELECT sb.submission_id, sb.student_id, a.assignment_id, a.title, a.total_marks, cs.teacher_id
     FROM submissions sb JOIN assignments a ON a.assignment_id = sb.assignment_id
     JOIN class_subjects cs ON cs.class_subject_id = a.class_subject_id WHERE sb.submission_id = ?`, [parseInt(m[0], 10)]);
  if (!s) fail("Submission not found.", 404);
  if (u.role === "Teacher" && Number(s.teacher_id) !== Number(u.teacher_id)) fail("You can only grade your own assignments.", 403);
  const b = await c.body();
  const grade = inDecimal(b, "grade", true);
  if (grade < 0 || (s.total_marks !== null && grade > Number(s.total_marks))) fail(`The grade must be between 0 and ${s.total_marks ?? "the total marks"}.`, 422);
  await q("UPDATE submissions SET grade = ?, feedback = ?, status = 'Graded' WHERE submission_id = ?", [grade, inStr(b, "feedback", false, 2000), s.submission_id]);
  const stu = await val("SELECT user_id FROM students WHERE student_id = ?", [s.student_id]);
  if (stu) await notifyUser(db(), Number(stu), "Assignment graded", `Your work "${s.title}" has been graded.`, "Assignment");
  return out({ message: "Grade saved." });
});
