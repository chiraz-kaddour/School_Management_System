import {
  activeYearId, assertUniqueContact, createAccount, db, Db, fail, inDate, inEmail, inEnum, inInt, inPhone, inStr, marks,
  newCredentials, out, q, round1, route, row, rows, Row, syncAuthEmail, today, transaction, val,
} from "../lib/core.ts";

/* ================= helpers ================= */

async function studentRows(where: string[] = [], params: unknown[] = []): Promise<Row[]> {
  const list = await rows(
    `SELECT s.student_id, s.user_id, s.student_number, s.class_id, s.enrollment_date,
            u.full_name, u.email, u.login_code, u.phone, u.status, c.class_name
     FROM students s
     JOIN users u ON u.user_id = s.user_id
     LEFT JOIN classes c ON c.class_id = s.class_id`
    + (where.length ? ` WHERE ${where.join(" AND ")}` : "") + " ORDER BY u.full_name", params);
  if (!list.length) return [];
  const ids = list.map((s) => Number(s.student_id));
  const inn = marks(ids);

  const links = await rows(
    `SELECT sp.student_id, sp.relationship, p.parent_id, pu.full_name
     FROM student_parents sp
     JOIN parents p ON p.parent_id = sp.parent_id
     JOIN users pu ON pu.user_id = p.user_id
     WHERE sp.student_id IN (${inn}) ORDER BY pu.full_name`, ids);
  const byStudent: Record<number, Row[]> = {};
  for (const l of links) {
    (byStudent[Number(l.student_id)] ??= []).push({ parent_id: Number(l.parent_id), full_name: l.full_name, relationship: l.relationship });
  }
  const att = await rows(
    `SELECT student_id, COUNT(*) AS total, COUNT(*) FILTER (WHERE status IN ('Present','Late')) AS attended
     FROM attendance WHERE student_id IN (${inn}) GROUP BY student_id`, ids);
  const rate: Record<number, number | null> = {};
  for (const a of att) rate[Number(a.student_id)] = a.total > 0 ? round1(Number(a.attended) * 100 / Number(a.total)) : null;

  for (const s of list) {
    s.student_id = Number(s.student_id);
    s.user_id = Number(s.user_id);
    s.class_id = s.class_id === null ? null : Number(s.class_id);
    s.parents = byStudent[s.student_id] ?? [];
    s.attendance_rate = rate[s.student_id] ?? null;
  }
  return list;
}

async function oneStudent(studentId: number): Promise<Row> {
  const list = await studentRows(["s.student_id = ?"], [studentId]);
  if (!list.length) fail("Student not found.", 404);
  return list[0];
}

async function syncEnrollment(d: Db, studentId: number, classId: number, date: string): Promise<void> {
  const year = await activeYearId(d);
  if (!year) return;
  await d.run(
    `INSERT INTO enrollments (student_id, academic_year_id, class_id, enrollment_date, status) VALUES (?, ?, ?, ?, 'Active')
     ON CONFLICT (student_id, academic_year_id) DO UPDATE SET class_id = EXCLUDED.class_id, status = 'Active'`,
    [studentId, year, classId, date]);
}

async function linkParent(d: Db, studentId: number, parentId: number, relationship: string | null): Promise<void> {
  if (!await d.val("SELECT 1 FROM parents WHERE parent_id = ?", [parentId])) fail("Parent not found.", 422);
  if (!await d.val("SELECT 1 FROM students WHERE student_id = ?", [studentId])) fail("Student not found.", 422);
  await d.run(
    `INSERT INTO student_parents (student_id, parent_id, relationship) VALUES (?, ?, ?)
     ON CONFLICT (student_id, parent_id) DO UPDATE SET relationship = EXCLUDED.relationship`,
    [studentId, parentId, relationship]);
}

function relationshipOf(v: unknown): string | null {
  const s = String(v ?? "").trim();
  return s === "" ? null : [...s].slice(0, 50).join("");
}

async function parentRows(where: string[] = [], params: unknown[] = []): Promise<Row[]> {
  const list = await rows(
    `SELECT p.parent_id, p.user_id, p.occupation, u.full_name, u.email, u.login_code, u.phone, u.status
     FROM parents p JOIN users u ON u.user_id = p.user_id`
    + (where.length ? ` WHERE ${where.join(" AND ")}` : "") + " ORDER BY u.full_name", params);
  if (!list.length) return [];
  const ids = list.map((p) => Number(p.parent_id));
  const kids = await rows(
    `SELECT sp.parent_id, sp.relationship, s.student_id, s.student_number, su.full_name, c.class_name
     FROM student_parents sp
     JOIN students s ON s.student_id = sp.student_id
     JOIN users su ON su.user_id = s.user_id
     LEFT JOIN classes c ON c.class_id = s.class_id
     WHERE sp.parent_id IN (${marks(ids)}) ORDER BY su.full_name`, ids);
  const by: Record<number, Row[]> = {};
  for (const k of kids) {
    (by[Number(k.parent_id)] ??= []).push({
      student_id: Number(k.student_id), full_name: k.full_name, student_number: k.student_number, class_name: k.class_name, relationship: k.relationship,
    });
  }
  for (const p of list) {
    p.parent_id = Number(p.parent_id);
    p.user_id = Number(p.user_id);
    p.children = by[p.parent_id] ?? [];
  }
  return list;
}

async function oneParent(parentId: number): Promise<Row> {
  const list = await parentRows(["p.parent_id = ?"], [parentId]);
  if (!list.length) fail("Parent not found.", 404);
  return list[0];
}

async function teacherRows(where: string[] = [], params: unknown[] = []): Promise<Row[]> {
  const list = await rows(
    `SELECT t.teacher_id, t.user_id, t.employee_number, t.hire_date, u.full_name, u.email, u.login_code, u.phone, u.status
     FROM teachers t JOIN users u ON u.user_id = t.user_id`
    + (where.length ? ` WHERE ${where.join(" AND ")}` : "") + " ORDER BY u.full_name", params);
  if (!list.length) return [];
  const ids = list.map((t) => Number(t.teacher_id));
  const inn = marks(ids);
  const as = await rows(
    `SELECT cs.class_subject_id, cs.teacher_id, cs.class_id, c.class_name, cs.subject_id, s.subject_name
     FROM class_subjects cs JOIN classes c ON c.class_id = cs.class_id JOIN subjects s ON s.subject_id = cs.subject_id
     WHERE cs.teacher_id IN (${inn}) ORDER BY c.class_name, s.subject_name`, ids);
  const by: Record<number, Row[]> = {};
  for (const a of as) {
    (by[Number(a.teacher_id)] ??= []).push({
      class_subject_id: Number(a.class_subject_id), class_id: Number(a.class_id), class_name: a.class_name,
      subject_id: Number(a.subject_id), subject_name: a.subject_name,
    });
  }
  const hours = await rows(
    `SELECT cs.teacher_id, SUM(EXTRACT(EPOCH FROM (t.end_time - t.start_time))) / 3600 AS hours
     FROM timetables t JOIN class_subjects cs ON cs.class_subject_id = t.class_subject_id
     WHERE cs.teacher_id IN (${inn}) GROUP BY cs.teacher_id`, ids);
  const h: Record<number, number> = {};
  for (const x of hours) h[Number(x.teacher_id)] = round1(Number(x.hours));
  for (const t of list) {
    t.teacher_id = Number(t.teacher_id);
    t.user_id = Number(t.user_id);
    t.assignments = by[t.teacher_id] ?? [];
    t.weekly_hours = h[t.teacher_id] ?? 0;
  }
  return list;
}

/* ================= students ================= */

route("GET", "students", async (c) => {
  const u = await c.auth(["Admin", "Teacher"]);
  const where: string[] = [];
  const p: unknown[] = [];
  if (u.role === "Teacher") {
    where.push("s.class_id IN (SELECT cs.class_id FROM class_subjects cs WHERE cs.teacher_id = ?)");
    p.push(u.teacher_id);
  }
  const classId = parseInt(c.query.class_id ?? "0", 10) || 0;
  if (classId) { where.push("s.class_id = ?"); p.push(classId); }
  if (c.query.unassigned === "1") where.push("s.class_id IS NULL");
  const status = c.query.status ?? "";
  if (["Active", "Inactive"].includes(status)) { where.push("u.status = ?"); p.push(status); }
  const search = (c.query.search ?? "").trim();
  if (search !== "") {
    const like = `%${search}%`;
    where.push("(u.full_name ILIKE ? OR s.student_number ILIKE ? OR u.email ILIKE ?)");
    p.push(like, like, like);
  }
  return out({ students: await studentRows(where, p) });
});

route("POST", "students", async (c) => {
  await c.auth(["Admin"]);
  const b = await c.body();
  const name = inStr(b, "full_name", true, 100);
  const email = inEmail(b, "email", false);
  const phone = inPhone(b);
  const classId = inInt(b, "class_id", false);
  if (classId && !await val("SELECT 1 FROM classes WHERE class_id = ?", [classId])) fail("The selected class does not exist.", 422);
  const enrolled = inDate(b, "enrollment_date", false) ?? today();
  const links: Row[] = Array.isArray(b.parents) ? b.parents : [];

  const [studentId, acc] = await transaction(async (t) => {
    const acc = await createAccount(t, "Student", name, email, phone);
    const studentId = Number(await t.val(
      "INSERT INTO students (user_id, student_number, class_id, enrollment_date) VALUES (?, ?, ?, ?) RETURNING student_id",
      [acc.user_id, acc.login_code, classId, enrolled]));
    if (classId) await syncEnrollment(t, studentId, classId, enrolled);
    for (const l of links) {
      const pid = parseInt(String(l?.parent_id ?? 0), 10) || 0;
      if (pid) await linkParent(t, studentId, pid, relationshipOf(l.relationship));
    }
    return [studentId, acc] as const;
  });
  return out({ student: await oneStudent(studentId), credentials: acc }, 201);
});

route("PUT", "students/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  const cur = await row("SELECT s.student_id, s.user_id, s.class_id FROM students s WHERE s.student_id = ?", [id]);
  if (!cur) fail("Student not found.", 404);
  const b = await c.body();
  const name = inStr(b, "full_name", true, 100);
  const email = inEmail(b, "email", true);
  const phone = inPhone(b);
  const classId = inInt(b, "class_id", false);
  if (classId && !await val("SELECT 1 FROM classes WHERE class_id = ?", [classId])) fail("The selected class does not exist.", 422);
  const enrolled = inDate(b, "enrollment_date", false) ?? today();
  const status = inEnum(b, "status", ["Active", "Inactive"], "Active");
  await assertUniqueContact(db(), email, phone, Number(cur.user_id));
  await transaction(async (t) => {
    await t.run("UPDATE users SET full_name = ?, email = ?, phone = ?, status = ? WHERE user_id = ?", [name, email, phone, status, cur.user_id]);
    await t.run("UPDATE students SET class_id = ?, enrollment_date = ? WHERE student_id = ?", [classId, enrolled, id]);
    if (classId) await syncEnrollment(t, id, classId, enrolled);
    await syncAuthEmail(t, Number(cur.user_id), email);
  });
  return out({ student: await oneStudent(id) });
});

/* ================= parents ================= */

route("GET", "parents", async (c) => {
  await c.auth(["Admin"]);
  return out({ parents: await parentRows() });
});

route("POST", "parents", async (c) => {
  await c.auth(["Admin"]);
  const b = await c.body();
  const name = inStr(b, "full_name", true, 100);
  const email = inEmail(b, "email", false);
  const phone = inPhone(b);
  const occupation = inStr(b, "occupation", false, 100);
  const children: Row[] = Array.isArray(b.children) ? b.children : [];
  const [parentId, acc] = await transaction(async (t) => {
    const acc = await createAccount(t, "Parent", name, email, phone);
    const parentId = Number(await t.val("INSERT INTO parents (user_id, occupation) VALUES (?, ?) RETURNING parent_id", [acc.user_id, occupation]));
    for (const ch of children) {
      const sid = parseInt(String(ch?.student_id ?? 0), 10) || 0;
      if (sid) await linkParent(t, sid, parentId, relationshipOf(ch.relationship));
    }
    return [parentId, acc] as const;
  });
  return out({ parent: await oneParent(parentId), credentials: acc }, 201);
});

route("PUT", "parents/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  const cur = await row("SELECT parent_id, user_id FROM parents WHERE parent_id = ?", [id]);
  if (!cur) fail("Parent not found.", 404);
  const b = await c.body();
  const name = inStr(b, "full_name", true, 100);
  const email = inEmail(b, "email", true);
  const phone = inPhone(b);
  const status = inEnum(b, "status", ["Active", "Inactive"], "Active");
  const occupation = inStr(b, "occupation", false, 100);
  await assertUniqueContact(db(), email, phone, Number(cur.user_id));
  await transaction(async (t) => {
    await t.run("UPDATE users SET full_name = ?, email = ?, phone = ?, status = ? WHERE user_id = ?", [name, email, phone, status, cur.user_id]);
    await t.run("UPDATE parents SET occupation = ? WHERE parent_id = ?", [occupation, id]);
    await syncAuthEmail(t, Number(cur.user_id), email);
  });
  return out({ parent: await oneParent(id) });
});

route("POST", "parents/(\\d+)/children", async (c, m) => {
  await c.auth(["Admin"]);
  const b = await c.body();
  await linkParent(db(), inInt(b, "student_id", true), parseInt(m[0], 10), relationshipOf(b.relationship));
  return out({ parent: await oneParent(parseInt(m[0], 10)) });
});

route("DELETE", "parents/(\\d+)/children/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  await q("DELETE FROM student_parents WHERE parent_id = ? AND student_id = ?", [parseInt(m[0], 10), parseInt(m[1], 10)]);
  return out({ parent: await oneParent(parseInt(m[0], 10)) });
});

/* ================= teachers ================= */

route("GET", "teachers", async (c) => {
  await c.auth(["Admin"]);
  return out({ teachers: await teacherRows() });
});

route("POST", "teachers", async (c) => {
  await c.auth(["Admin"]);
  const b = await c.body();
  const name = inStr(b, "full_name", true, 100);
  const email = inEmail(b, "email", false);
  const phone = inPhone(b);
  const hire = inDate(b, "hire_date", false) ?? today();
  const [teacherId, acc] = await transaction(async (t) => {
    const acc = await createAccount(t, "Teacher", name, email, phone);
    const teacherId = Number(await t.val(
      "INSERT INTO teachers (user_id, employee_number, hire_date) VALUES (?, ?, ?) RETURNING teacher_id", [acc.user_id, acc.login_code, hire]));
    return [teacherId, acc] as const;
  });
  return out({ teacher: (await teacherRows(["t.teacher_id = ?"], [teacherId]))[0], credentials: acc }, 201);
});

route("PUT", "teachers/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  const cur = await row("SELECT teacher_id, user_id FROM teachers WHERE teacher_id = ?", [id]);
  if (!cur) fail("Teacher not found.", 404);
  const b = await c.body();
  const name = inStr(b, "full_name", true, 100);
  const email = inEmail(b, "email", true);
  const phone = inPhone(b);
  const status = inEnum(b, "status", ["Active", "Inactive"], "Active");
  const hire = inDate(b, "hire_date", false);
  await assertUniqueContact(db(), email, phone, Number(cur.user_id));
  await transaction(async (t) => {
    await t.run("UPDATE users SET full_name = ?, email = ?, phone = ?, status = ? WHERE user_id = ?", [name, email, phone, status, cur.user_id]);
    await t.run("UPDATE teachers SET hire_date = ? WHERE teacher_id = ?", [hire, id]);
    await syncAuthEmail(t, Number(cur.user_id), email);
  });
  return out({ teacher: (await teacherRows(["t.teacher_id = ?"], [id]))[0] });
});

/* ================= user accounts (admin) ================= */

route("GET", "users", async (c) => {
  await c.auth(["Admin"]);
  let where = "";
  const p: unknown[] = [];
  const role = c.query.role ?? "";
  if (["Admin", "Teacher", "Student", "Parent"].includes(role)) { where = " WHERE r.role_name = ?"; p.push(role); }
  return out({
    users: await rows(
      `SELECT u.user_id, u.full_name, u.email, u.login_code, u.phone, u.status, u.must_change_password, u.created_at, r.role_name AS role
       FROM users u JOIN roles r ON r.role_id = u.role_id ${where}
       ORDER BY CASE r.role_name WHEN 'Admin' THEN 1 WHEN 'Teacher' THEN 2 WHEN 'Parent' THEN 3 ELSE 4 END, u.full_name`, p),
  });
});

route("POST", "users", async (c) => {
  await c.auth(["Admin"]);
  const b = await c.body();
  // Students, teachers and parents are registered from their own pages (they need extra records).
  const name = inStr(b, "full_name", true, 100);
  const email = inEmail(b, "email", false);
  const phone = inPhone(b);
  const acc = await transaction((t) => createAccount(t, "Admin", name, email, phone));
  return out({ credentials: acc }, 201);
});

route("PUT", "users/(\\d+)/status", async (c, m) => {
  const u = await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  const b = await c.body();
  const status = inEnum(b, "status", ["Active", "Inactive"]);
  if (status === null) fail("The field 'status' is required.", 422);
  if (id === u.user_id && status !== "Active") fail("You cannot deactivate your own account.", 422);
  await q("UPDATE users SET status = ? WHERE user_id = ?", [status, id]);
  return out({ message: "Status updated." });
});

route("POST", "users/(\\d+)/reset-password", async (c, m) => {
  await c.auth(["Admin"]);
  const creds = await transaction((t) => newCredentials(t, parseInt(m[0], 10)));
  return out({ credentials: creds });
});
