import { fail, inDateTime, inEnum, inInt, inStr, out, q, route, rows, transaction, val, Row } from "../lib/core.ts";

/* ================= announcements ================= */

route("GET", "announcements", async (c) => {
  const u = await c.auth();
  if (u.role === "Admin") {
    return out({
      announcements: await rows(
        `SELECT a.announcement_id, a.title, a.content, a.published_at, a.priority, a.status,
                (SELECT COUNT(*) FROM announcement_recipients r WHERE r.announcement_id = a.announcement_id) AS recipient_count
         FROM announcements a ORDER BY a.published_at DESC NULLS LAST, a.announcement_id DESC`),
    });
  }
  return out({
    announcements: await rows(
      `SELECT a.announcement_id, a.title, a.content, a.published_at, a.priority, a.status, r.read_at
       FROM announcement_recipients r JOIN announcements a ON a.announcement_id = r.announcement_id
       WHERE r.user_id = ? AND a.status = 'Published' ORDER BY a.published_at DESC NULLS LAST`, [u.user_id]),
  });
});

route("POST", "announcements", async (c) => {
  await c.auth(["Admin"]);
  const b = await c.body();
  const title = inStr(b, "title", true, 150);
  const content = inStr(b, "content", true, 5000);
  const priority = inEnum(b, "priority", ["Low", "Normal", "High"], "Normal");
  const audience = inEnum(b, "audience", ["All", "Teachers", "Students", "Parents", "Class"], "All");
  const classId = inInt(b, "class_id", false);

  // Build the list of recipients (an inner SELECT returning user_id)
  let target = "";
  let tp: unknown[] = [];
  if (audience === "All") {
    target = "SELECT user_id FROM users WHERE status = 'Active'";
  } else if (audience === "Class") {
    if (!classId || !await val("SELECT 1 FROM classes WHERE class_id = ?", [classId])) fail("Choose a class.", 422);
    target = `SELECT s.user_id FROM students s WHERE s.class_id = ?
              UNION SELECT p.user_id FROM parents p JOIN student_parents sp ON sp.parent_id = p.parent_id JOIN students s ON s.student_id = sp.student_id WHERE s.class_id = ?
              UNION SELECT t.user_id FROM teachers t JOIN class_subjects cs ON cs.teacher_id = t.teacher_id WHERE cs.class_id = ?`;
    tp = [classId, classId, classId];
  } else {
    const roleName = ({ Teachers: "Teacher", Students: "Student", Parents: "Parent" } as Record<string, string>)[audience!];
    target = "SELECT u.user_id FROM users u JOIN roles r ON r.role_id = u.role_id WHERE r.role_name = ? AND u.status = 'Active'";
    tp = [roleName];
  }

  const [id, count] = await transaction(async (t) => {
    const id = Number(await t.val("INSERT INTO announcements (title, content, published_at, priority, status) VALUES (?, ?, now(), ?, 'Published') RETURNING announcement_id", [title, content, priority]));
    await t.run(`INSERT INTO announcement_recipients (announcement_id, user_id) SELECT ?::int, x.user_id FROM (${target}) x`, [id, ...tp]);
    const r = await t.run(
      `INSERT INTO notifications (user_id, title, message, type, is_read) SELECT x.user_id, ?::text, ?::text, 'Announcement', false FROM (${target}) x`,
      [[...title].slice(0, 150).join(""), [...content].slice(0, 300).join(""), ...tp]);
    return [id, r.count] as const;
  });
  return out({ announcement_id: id, recipients: count, message: `Published to ${count} user(s).` }, 201);
});

route("DELETE", "announcements/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  await q("DELETE FROM announcements WHERE announcement_id = ?", [parseInt(m[0], 10)]);
  return out({ message: "Announcement deleted." });
});

route("POST", "announcements/(\\d+)/read", async (c, m) => {
  const u = await c.auth();
  await q("UPDATE announcement_recipients SET read_at = now() WHERE announcement_id = ? AND user_id = ? AND read_at IS NULL", [parseInt(m[0], 10), u.user_id]);
  return out({ message: "Marked as read." });
});

/* ================= events ================= */

route("GET", "events", async (c) => {
  const u = await c.auth();
  const where = u.role === "Admin" ? "" : " WHERE status = 'Scheduled'";
  return out({ events: await rows(`SELECT event_id, title, description, location, start_datetime, end_datetime, status FROM events ${where} ORDER BY start_datetime DESC`) });
});

function eventInput(b: Row): unknown[] {
  const start = inDateTime(b, "start_datetime", true);
  const end = inDateTime(b, "end_datetime", false);
  if (end !== null && end < start) fail("The end must be after the start.", 422);
  return [inStr(b, "title", true, 150), inStr(b, "description", false, 3000), inStr(b, "location", false, 150), start, end,
    inEnum(b, "status", ["Scheduled", "Cancelled", "Completed"], "Scheduled")];
}

route("POST", "events", async (c) => {
  await c.auth(["Admin"]);
  const id = await val("INSERT INTO events (title, description, location, start_datetime, end_datetime, status) VALUES (?, ?, ?, ?, ?, ?) RETURNING event_id", eventInput(await c.body()));
  return out({ event_id: Number(id) }, 201);
});

route("PUT", "events/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const f = eventInput(await c.body());
  f.push(parseInt(m[0], 10));
  await q("UPDATE events SET title = ?, description = ?, location = ?, start_datetime = ?, end_datetime = ?, status = ? WHERE event_id = ?", f);
  return out({ message: "Event updated." });
});

route("DELETE", "events/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  await q("DELETE FROM events WHERE event_id = ?", [parseInt(m[0], 10)]);
  return out({ message: "Event deleted." });
});

/* ================= notifications (bell icon) ================= */

route("GET", "notifications", async (c) => {
  const u = await c.auth();
  const items = await rows("SELECT notification_id, title, message, type, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC, notification_id DESC LIMIT 40", [u.user_id]);
  for (const n of items) n.is_read = !!n.is_read;
  const unread = Number(await val("SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = false", [u.user_id]));
  return out({ notifications: items, unread });
});

route("GET", "notifications/count", async (c) => {
  const u = await c.auth();
  return out({ unread: Number(await val("SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = false", [u.user_id])) });
});

route("POST", "notifications/read", async (c) => {
  const u = await c.auth();
  const b = await c.body();
  if (b.all) await q("UPDATE notifications SET is_read = true WHERE user_id = ?", [u.user_id]);
  else await q("UPDATE notifications SET is_read = true WHERE user_id = ? AND notification_id = ?", [u.user_id, inInt(b, "id", true)]);
  return out({ message: "Done." });
});
