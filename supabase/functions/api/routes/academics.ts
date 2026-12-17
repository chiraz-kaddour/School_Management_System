import { fail, inDate, inEnum, inInt, inStr, inTime, out, q, route, row, rows, Row, transaction, val } from "../lib/core.ts";

export const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/* ================= lookups used by every form ================= */

route("GET", "meta", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const data: Row = {
    classes: await rows("SELECT class_id, class_name, grade_level, section, capacity, room_number FROM classes ORDER BY class_name"),
    subjects: await rows("SELECT subject_id, subject_name, subject_code FROM subjects ORDER BY subject_name"),
    academic_years: await rows("SELECT academic_year_id, year_name, start_date, end_date, status FROM academic_years ORDER BY start_date DESC"),
    teachers: await rows("SELECT t.teacher_id, u.full_name, t.employee_number FROM teachers t JOIN users u ON u.user_id = t.user_id WHERE u.status = 'Active' ORDER BY u.full_name"),
  };
  if (u.role === "Teacher") {
    // teachers only need their own classes in forms
    const mine = (await rows("SELECT DISTINCT class_id FROM class_subjects WHERE teacher_id = ?", [u.teacher_id])).map((r) => Number(r.class_id));
    data.classes = data.classes.filter((cl: Row) => mine.includes(Number(cl.class_id)));
  }
  return out(data);
});

/* ================= classes ================= */

route("GET", "classes", async (c) => {
  await c.auth(["Admin"]);
  return out({
    classes: await rows(
      `SELECT c.class_id, c.class_name, c.grade_level, c.section, c.capacity, c.room_number,
              (SELECT COUNT(*) FROM students s WHERE s.class_id = c.class_id) AS student_count
       FROM classes c ORDER BY c.class_name`),
  });
});

function classFields(b: Row): unknown[] {
  return [inStr(b, "class_name", true, 50), inStr(b, "grade_level", false, 30), inStr(b, "section", false, 10), inInt(b, "capacity", false), inStr(b, "room_number", false, 30)];
}

route("POST", "classes", async (c) => {
  await c.auth(["Admin"]);
  const id = await val("INSERT INTO classes (class_name, grade_level, section, capacity, room_number) VALUES (?, ?, ?, ?, ?) RETURNING class_id", classFields(await c.body()));
  return out({ class_id: Number(id) }, 201);
});

route("PUT", "classes/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const f = classFields(await c.body());
  f.push(parseInt(m[0], 10));
  await q("UPDATE classes SET class_name = ?, grade_level = ?, section = ?, capacity = ?, room_number = ? WHERE class_id = ?", f);
  return out({ message: "Class updated." });
});

route("DELETE", "classes/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  await q("DELETE FROM classes WHERE class_id = ?", [parseInt(m[0], 10)]);
  return out({ message: "Class deleted." });
});

/* ================= subjects ================= */

route("GET", "subjects", async (c) => {
  await c.auth(["Admin"]);
  return out({ subjects: await rows("SELECT subject_id, subject_name, subject_code, description FROM subjects ORDER BY subject_name") });
});

function subjectFields(b: Row): unknown[] {
  const code = inStr(b, "subject_code", true, 20).toUpperCase();
  return [inStr(b, "subject_name", true, 100), code, inStr(b, "description", false, 1000)];
}

route("POST", "subjects", async (c) => {
  await c.auth(["Admin"]);
  const id = await val("INSERT INTO subjects (subject_name, subject_code, description) VALUES (?, ?, ?) RETURNING subject_id", subjectFields(await c.body()));
  return out({ subject_id: Number(id) }, 201);
});

route("PUT", "subjects/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const f = subjectFields(await c.body());
  f.push(parseInt(m[0], 10));
  await q("UPDATE subjects SET subject_name = ?, subject_code = ?, description = ? WHERE subject_id = ?", f);
  return out({ message: "Subject updated." });
});

route("DELETE", "subjects/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  await q("DELETE FROM subjects WHERE subject_id = ?", [parseInt(m[0], 10)]);
  return out({ message: "Subject deleted." });
});

/* ================= academic years ================= */

route("GET", "academic-years", async (c) => {
  await c.auth(["Admin"]);
  return out({ academic_years: await rows("SELECT academic_year_id, year_name, start_date, end_date, status FROM academic_years ORDER BY start_date DESC") });
});

function yearFields(b: Row): unknown[] {
  const start = inDate(b, "start_date", true);
  const end = inDate(b, "end_date", true);
  if (end <= start) fail("The end date must be after the start date.", 422);
  return [inStr(b, "year_name", true, 20), start, end, inEnum(b, "status", ["Planned", "Active", "Completed"], "Planned")];
}

route("POST", "academic-years", async (c) => {
  await c.auth(["Admin"]);
  const f = yearFields(await c.body());
  await transaction(async (t) => {
    if (f[3] === "Active") await t.run("UPDATE academic_years SET status = 'Completed' WHERE status = 'Active'");
    await t.run("INSERT INTO academic_years (year_name, start_date, end_date, status) VALUES (?, ?, ?, ?)", f);
  });
  return out({ message: "Academic year created." }, 201);
});

route("PUT", "academic-years/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const f = yearFields(await c.body());
  const id = parseInt(m[0], 10);
  await transaction(async (t) => {
    if (f[3] === "Active") await t.run("UPDATE academic_years SET status = 'Completed' WHERE status = 'Active' AND academic_year_id <> ?", [id]);
    await t.run("UPDATE academic_years SET year_name = ?, start_date = ?, end_date = ?, status = ? WHERE academic_year_id = ?", [...f, id]);
  });
  return out({ message: "Academic year updated." });
});

/* ================= teaching assignments (class_subjects) ================= */

route("GET", "class-subjects", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const where: string[] = [];
  const p: unknown[] = [];
  if (u.role === "Teacher") { where.push("cs.teacher_id = ?"); p.push(u.teacher_id); }
  else if (parseInt(c.query.teacher_id ?? "0", 10)) { where.push("cs.teacher_id = ?"); p.push(parseInt(c.query.teacher_id, 10)); }
  if (parseInt(c.query.class_id ?? "0", 10)) { where.push("cs.class_id = ?"); p.push(parseInt(c.query.class_id, 10)); }
  return out({
    class_subjects: await rows(
      `SELECT cs.class_subject_id, cs.class_id, c.class_name, cs.subject_id, s.subject_name, cs.teacher_id, tu.full_name AS teacher_name
       FROM class_subjects cs
       JOIN classes c ON c.class_id = cs.class_id
       JOIN subjects s ON s.subject_id = cs.subject_id
       JOIN teachers t ON t.teacher_id = cs.teacher_id
       JOIN users tu ON tu.user_id = t.user_id`
      + (where.length ? ` WHERE ${where.join(" AND ")}` : "") + " ORDER BY c.class_name, s.subject_name", p),
  });
});

route("POST", "class-subjects", async (c) => {
  await c.auth(["Admin"]);
  const b = await c.body();
  const id = await val("INSERT INTO class_subjects (class_id, subject_id, teacher_id) VALUES (?, ?, ?) RETURNING class_subject_id",
    [inInt(b, "class_id", true), inInt(b, "subject_id", true), inInt(b, "teacher_id", true)]);
  return out({ class_subject_id: Number(id) }, 201);
});

route("DELETE", "class-subjects/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  await q("DELETE FROM class_subjects WHERE class_subject_id = ?", [parseInt(m[0], 10)]);
  return out({ message: "Assignment removed." });
});

/* ================= timetable ================= */

const DAY_ORDER = "CASE t.day_of_week WHEN 'Sunday' THEN 1 WHEN 'Monday' THEN 2 WHEN 'Tuesday' THEN 3 WHEN 'Wednesday' THEN 4 WHEN 'Thursday' THEN 5 WHEN 'Friday' THEN 6 ELSE 7 END";

export async function timetableRows(where: string[], params: unknown[]): Promise<Row[]> {
  const list = await rows(
    `SELECT t.timetable_id, t.class_subject_id, t.day_of_week,
            to_char(t.start_time, 'HH24:MI') AS start_time, to_char(t.end_time, 'HH24:MI') AS end_time, t.room_number,
            cs.class_id, c.class_name, cs.subject_id, s.subject_name, cs.teacher_id, tu.full_name AS teacher_name
     FROM timetables t
     JOIN class_subjects cs ON cs.class_subject_id = t.class_subject_id
     JOIN classes c ON c.class_id = cs.class_id
     JOIN subjects s ON s.subject_id = cs.subject_id
     JOIN teachers te ON te.teacher_id = cs.teacher_id
     JOIN users tu ON tu.user_id = te.user_id`
    + (where.length ? ` WHERE ${where.join(" AND ")}` : "") + ` ORDER BY ${DAY_ORDER}, t.start_time`, params);
  for (const r of list) {
    r.timetable_id = Number(r.timetable_id);
    r.class_subject_id = Number(r.class_subject_id);
    r.class_id = Number(r.class_id);
    r.teacher_id = Number(r.teacher_id);
  }
  return list;
}

async function timetableConflict(classSubjectId: number, day: string, start: string, end: string, room: string | null, ignoreId: number): Promise<string | null> {
  const cs = await row("SELECT class_id, teacher_id FROM class_subjects WHERE class_subject_id = ?", [classSubjectId]);
  if (!cs) fail("The selected subject/teacher assignment does not exist.", 422);
  const clash = await rows(
    `SELECT t.room_number, cs.class_id, cs.teacher_id, c.class_name, tu.full_name AS teacher_name,
            to_char(t.start_time, 'HH24:MI') AS s, to_char(t.end_time, 'HH24:MI') AS e
     FROM timetables t
     JOIN class_subjects cs ON cs.class_subject_id = t.class_subject_id
     JOIN classes c ON c.class_id = cs.class_id
     JOIN teachers te ON te.teacher_id = cs.teacher_id
     JOIN users tu ON tu.user_id = te.user_id
     WHERE t.day_of_week = ? AND t.start_time < ?::time AND t.end_time > ?::time AND t.timetable_id <> ?`,
    [day, `${end}:00`, `${start}:00`, ignoreId]);
  for (const x of clash) {
    if (Number(x.class_id) === Number(cs.class_id)) return `Class ${x.class_name} already has a lesson on ${day} from ${x.s} to ${x.e}.`;
    if (Number(x.teacher_id) === Number(cs.teacher_id)) return `${x.teacher_name} already teaches ${x.class_name} on ${day} from ${x.s} to ${x.e}.`;
    if (room !== null && x.room_number !== null && String(x.room_number).toLowerCase() === room.toLowerCase()) {
      return `Room ${room} is already used by ${x.class_name} on ${day} from ${x.s} to ${x.e}.`;
    }
  }
  return null;
}

function slotInput(b: Row): [number, string, string, string, string | null] {
  const day = inEnum(b, "day_of_week", DAYS);
  if (day === null) fail("The field 'day_of_week' is required.", 422);
  const start = inTime(b, "start_time", true);
  const end = inTime(b, "end_time", true);
  if (end <= start) fail("The end time must be after the start time.", 422);
  return [inInt(b, "class_subject_id", true), day, start, end, inStr(b, "room_number", false, 30)];
}

route("GET", "timetable", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const where: string[] = [];
  const p: unknown[] = [];
  if (u.role === "Teacher") { where.push("cs.teacher_id = ?"); p.push(u.teacher_id); }
  else if (parseInt(c.query.teacher_id ?? "0", 10)) { where.push("cs.teacher_id = ?"); p.push(parseInt(c.query.teacher_id, 10)); }
  if (parseInt(c.query.class_id ?? "0", 10)) { where.push("cs.class_id = ?"); p.push(parseInt(c.query.class_id, 10)); }
  if (!where.length) fail("Choose a class or a teacher.", 422);
  return out({ slots: await timetableRows(where, p) });
});

route("POST", "timetable", async (c) => {
  await c.auth(["Admin"]);
  const [cs, day, start, end, room] = slotInput(await c.body());
  const msg = await timetableConflict(cs, day, start, end, room, 0);
  if (msg) fail(msg, 409);
  const id = await val("INSERT INTO timetables (class_subject_id, day_of_week, start_time, end_time, room_number) VALUES (?, ?, ?::time, ?::time, ?) RETURNING timetable_id",
    [cs, day, `${start}:00`, `${end}:00`, room]);
  return out({ timetable_id: Number(id) }, 201);
});

route("PUT", "timetable/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  const [cs, day, start, end, room] = slotInput(await c.body());
  const msg = await timetableConflict(cs, day, start, end, room, id);
  if (msg) fail(msg, 409);
  await q("UPDATE timetables SET class_subject_id = ?, day_of_week = ?, start_time = ?::time, end_time = ?::time, room_number = ? WHERE timetable_id = ?",
    [cs, day, `${start}:00`, `${end}:00`, room, id]);
  return out({ message: "Lesson updated." });
});

route("DELETE", "timetable/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  await q("DELETE FROM timetables WHERE timetable_id = ?", [parseInt(m[0], 10)]);
  return out({ message: "Lesson removed." });
});
