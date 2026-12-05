<?php
if (!defined('WAHIBA_API')) { exit; }

/* ================= announcements ================= */

route('GET', 'announcements', function (array $m) {
  $u = auth();
  if ($u['role'] === 'Admin') {
    out(['announcements' => rows('SELECT a.announcement_id, a.title, a.content, a.published_at, a.priority, a.status,
                                         (SELECT COUNT(*) FROM announcement_recipients r WHERE r.announcement_id = a.announcement_id) AS recipient_count
                                  FROM announcements a ORDER BY a.published_at DESC, a.announcement_id DESC')]);
  }
  out(['announcements' => rows("SELECT a.announcement_id, a.title, a.content, a.published_at, a.priority, a.status, r.read_at
                                FROM announcement_recipients r JOIN announcements a ON a.announcement_id = r.announcement_id
                                WHERE r.user_id = ? AND a.status = 'Published' ORDER BY a.published_at DESC", [$u['user_id']])]);
});

route('POST', 'announcements', function (array $m) {
  auth(['Admin']);
  $b = body();
  $title = inStr($b, 'title', true, 150);
  $content = inStr($b, 'content', true, 5000);
  $priority = inEnum($b, 'priority', ['Low', 'Normal', 'High'], 'Normal');
  $audience = inEnum($b, 'audience', ['All', 'Teachers', 'Students', 'Parents', 'Class'], 'All');
  $classId = inInt($b, 'class_id');

  // Build the list of recipients (an inner SELECT returning user_id)
  $target = ''; $tp = [];
  if ($audience === 'All') {
    $target = "SELECT user_id FROM users WHERE status = 'Active'";
  } elseif ($audience === 'Class') {
    if (!$classId || !val('SELECT 1 FROM classes WHERE class_id = ?', [$classId])) { fail('Choose a class.', 422); }
    $target = 'SELECT s.user_id FROM students s WHERE s.class_id = ?
               UNION SELECT p.user_id FROM parents p JOIN student_parents sp ON sp.parent_id = p.parent_id JOIN students s ON s.student_id = sp.student_id WHERE s.class_id = ?
               UNION SELECT t.user_id FROM teachers t JOIN class_subjects cs ON cs.teacher_id = t.teacher_id WHERE cs.class_id = ?';
    $tp = [$classId, $classId, $classId];
  } else {
    $roleName = ['Teachers' => 'Teacher', 'Students' => 'Student', 'Parents' => 'Parent'][$audience];
    $target = "SELECT u.user_id FROM users u JOIN roles r ON r.role_id = u.role_id WHERE r.role_name = ? AND u.status = 'Active'";
    $tp = [$roleName];
  }

  $result = transaction(function () use ($title, $content, $priority, $target, $tp) {
    q("INSERT INTO announcements (title, content, published_at, priority, status) VALUES (?, ?, NOW(), ?, 'Published')", [$title, $content, $priority]);
    $id = lastId();
    q("INSERT INTO announcement_recipients (announcement_id, user_id) SELECT $id, x.user_id FROM ($target) x", $tp);
    $count = q("INSERT INTO notifications (user_id, title, message, type, is_read) SELECT x.user_id, ?, ?, 'Announcement', 0 FROM ($target) x",
               array_merge([mb_substr($title, 0, 150), mb_substr($content, 0, 300)], $tp))->rowCount();
    return [$id, $count];
  });
  out(['announcement_id' => $result[0], 'recipients' => $result[1], 'message' => "Published to {$result[1]} user(s)."], 201);
});

route('DELETE', 'announcements/(\d+)', function (array $m) {
  auth(['Admin']);
  q('DELETE FROM announcements WHERE announcement_id = ?', [(int) $m[0]]);
  out(['message' => 'Announcement deleted.']);
});

route('POST', 'announcements/(\d+)/read', function (array $m) {
  $u = auth();
  q('UPDATE announcement_recipients SET read_at = NOW() WHERE announcement_id = ? AND user_id = ? AND read_at IS NULL', [(int) $m[0], $u['user_id']]);
  out(['message' => 'Marked as read.']);
});

/* ================= events ================= */

route('GET', 'events', function (array $m) {
  $u = auth();
  $where = $u['role'] === 'Admin' ? '' : " WHERE status = 'Scheduled'";
  out(['events' => rows("SELECT event_id, title, description, location, start_datetime, end_datetime, status FROM events $where ORDER BY start_datetime DESC")]);
});

function eventInput(array $b): array {
  $start = inDateTime($b, 'start_datetime', true);
  $end = inDateTime($b, 'end_datetime');
  if ($end !== null && $end < $start) { fail('The end must be after the start.', 422); }
  return [inStr($b, 'title', true, 150), inStr($b, 'description', false, 3000), inStr($b, 'location', false, 150), $start, $end, inEnum($b, 'status', ['Scheduled', 'Cancelled', 'Completed'], 'Scheduled')];
}

route('POST', 'events', function (array $m) {
  auth(['Admin']);
  q('INSERT INTO events (title, description, location, start_datetime, end_datetime, status) VALUES (?, ?, ?, ?, ?, ?)', eventInput(body()));
  out(['event_id' => lastId()], 201);
});

route('PUT', 'events/(\d+)', function (array $m) {
  auth(['Admin']);
  $f = eventInput(body());
  $f[] = (int) $m[0];
  q('UPDATE events SET title = ?, description = ?, location = ?, start_datetime = ?, end_datetime = ?, status = ? WHERE event_id = ?', $f);
  out(['message' => 'Event updated.']);
});

route('DELETE', 'events/(\d+)', function (array $m) {
  auth(['Admin']);
  q('DELETE FROM events WHERE event_id = ?', [(int) $m[0]]);
  out(['message' => 'Event deleted.']);
});

/* ================= notifications (bell icon) ================= */

route('GET', 'notifications', function (array $m) {
  $u = auth();
  $items = rows('SELECT notification_id, title, message, type, is_read, created_at FROM notifications WHERE user_id = ? ORDER BY created_at DESC, notification_id DESC LIMIT 40', [$u['user_id']]);
  foreach ($items as &$n) { $n['is_read'] = (bool) $n['is_read']; }
  unset($n);
  $unread = (int) val('SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0', [$u['user_id']]);
  out(['notifications' => $items, 'unread' => $unread]);
});

route('GET', 'notifications/count', function (array $m) {
  $u = auth();
  out(['unread' => (int) val('SELECT COUNT(*) FROM notifications WHERE user_id = ? AND is_read = 0', [$u['user_id']])]);
});

route('POST', 'notifications/read', function (array $m) {
  $u = auth();
  $b = body();
  if (!empty($b['all'])) {
    q('UPDATE notifications SET is_read = 1 WHERE user_id = ?', [$u['user_id']]);
  } else {
    q('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND notification_id = ?', [$u['user_id'], inInt($b, 'id', true)]);
  }
  out(['message' => 'Done.']);
});
