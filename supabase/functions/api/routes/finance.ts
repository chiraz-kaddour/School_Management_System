// Finance module: fee types, invoices, payments, receipts, outstanding balances, expenses, teacher salaries, statistics.
// Admin manages everything. Parents/Students can read their own (linked) student's account. Teachers read their own salary.
import {
  activeYearId, Db, db, fail, inDate, inDecimal, inEnum, inInt, inStr, marks, notifyUser, out, q, resolveStudentId, round1, route, row,
  rows, Row, today, transaction, val,
} from "../lib/core.ts";

export const PAYMENT_METHODS = ["Cash", "Bank transfer", "CCP", "BaridiMob", "Cheque", "Card"];
export const SALARY_METHODS = ["Cash", "Bank transfer", "CCP", "Cheque"];
export const EXPENSE_CATEGORIES = ["Rent", "Utilities", "Supplies", "Maintenance", "Equipment", "Transport", "Marketing", "Taxes", "Other"];

const MAX_MONEY = 999_999_999;
const money2 = (n: number) => Math.round(n * 100) / 100;
const moneyText = (n: number) => `${new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(Number(n)).replace(/[\u202f\u00a0]/g, " ")} DA`;

function amountIn(b: Row, key: string, required: true, allowZero?: boolean): number;
function amountIn(b: Row, key: string, required: false, allowZero?: boolean): number | null;
function amountIn(b: Row, key: string, required: boolean, allowZero = false): number | null {
  const v = inDecimal(b, key, required as true);
  if (v === null) return null;
  if (v < 0 || (!allowZero && v === 0)) fail(`The field '${key}' must be ${allowZero ? "zero or more" : "greater than zero"}.`, 422);
  if (v > MAX_MONEY) fail(`The field '${key}' is too large.`, 422);
  return money2(v);
}

/** "2026-03" -> "2026-03-01" */
function inPeriod(b: Row, key = "period"): string {
  const v = inStr(b, key, true, 7);
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(v)) fail("The period must look like 2026-03.", 422);
  return `${v}-01`;
}

/** Next document number such as INV-2026-0001. Call inside a transaction after taking the lock. */
async function nextNumber(d: Db, table: string, column: string, prefix: string): Promise<number> {
  const year = today().slice(0, 4);
  const max = await d.val(
    `SELECT MAX(CAST(split_part(${column}, '-', 3) AS integer)) FROM ${table} WHERE ${column} LIKE ? AND split_part(${column}, '-', 3) ~ '^[0-9]+$'`,
    [`${prefix}-${year}-%`]);
  return Number(max) || 0;
}
const docNumber = (prefix: string, n: number) => `${prefix}-${today().slice(0, 4)}-${String(n).padStart(4, "0")}`;

/* ------------------------------------------------------------------ */
/* Reusable SQL (computed paid / balance / status)                     */
/* ------------------------------------------------------------------ */
const INVOICE_SQL = `
  SELECT i.invoice_id, i.invoice_number, i.student_id, su.full_name AS student_name, s.student_number, c.class_name, s.class_id,
         i.fee_type_id, ft.name AS fee_type, i.description, i.amount, i.discount,
         (i.amount - i.discount) AS net, COALESCE(p.paid, 0) AS paid, (i.amount - i.discount - COALESCE(p.paid, 0)) AS balance,
         i.issue_date, i.due_date, i.notes, ay.year_name,
         CASE WHEN i.status = 'Cancelled' THEN 'Cancelled'
              WHEN COALESCE(p.paid, 0) >= i.amount - i.discount THEN 'Paid'
              WHEN i.due_date < CURRENT_DATE THEN 'Overdue'
              WHEN COALESCE(p.paid, 0) > 0 THEN 'Partial'
              ELSE 'Unpaid' END AS status
  FROM invoices i
  JOIN students s ON s.student_id = i.student_id
  JOIN users su ON su.user_id = s.user_id
  LEFT JOIN classes c ON c.class_id = s.class_id
  LEFT JOIN fee_types ft ON ft.fee_type_id = i.fee_type_id
  LEFT JOIN academic_years ay ON ay.academic_year_id = i.academic_year_id
  LEFT JOIN (SELECT invoice_id, SUM(amount) AS paid FROM payments WHERE status = 'Completed' GROUP BY invoice_id) p ON p.invoice_id = i.invoice_id`;

const PAYMENT_SQL = `
  SELECT p.payment_id, p.receipt_number, p.invoice_id, i.invoice_number, i.description, p.student_id, su.full_name AS student_name,
         s.student_number, c.class_name, p.amount, p.method, p.paid_on, p.reference, p.notes, p.status, p.void_reason,
         ru.full_name AS recorded_by_name, p.created_at,
         (i.amount - i.discount - COALESCE((SELECT SUM(p2.amount) FROM payments p2 WHERE p2.invoice_id = i.invoice_id AND p2.status = 'Completed'), 0)) AS invoice_balance
  FROM payments p
  JOIN invoices i ON i.invoice_id = p.invoice_id
  JOIN students s ON s.student_id = p.student_id
  JOIN users su ON su.user_id = s.user_id
  LEFT JOIN classes c ON c.class_id = s.class_id
  LEFT JOIN users ru ON ru.user_id = p.recorded_by`;

const SALARY_SQL = `
  SELECT sp.salary_payment_id, sp.slip_number, sp.teacher_id, tu.full_name AS teacher_name, t.employee_number,
         to_char(sp.period, 'YYYY-MM') AS period, sp.base_amount, sp.bonus, sp.deductions, sp.net_amount,
         sp.status, sp.method, sp.paid_on, sp.reference, sp.notes
  FROM salary_payments sp
  JOIN teachers t ON t.teacher_id = sp.teacher_id
  JOIN users tu ON tu.user_id = t.user_id`;

async function recipientsOf(d: Db, studentIds: number[]): Promise<number[]> {
  if (!studentIds.length) return [];
  const list = await d.rows(
    `SELECT s.user_id FROM students s WHERE s.student_id IN (${marks(studentIds)})
     UNION SELECT p.user_id FROM student_parents sp JOIN parents p ON p.parent_id = sp.parent_id WHERE sp.student_id IN (${marks(studentIds)})`,
    [...studentIds, ...studentIds]);
  return list.map((r) => Number(r.user_id));
}

/* ================= fee types ================= */

route("GET", "finance/fee-types", async (c) => {
  await c.auth(["Admin"]);
  return out({
    fee_types: await rows(
      `SELECT ft.fee_type_id, ft.name, ft.description, ft.default_amount, ft.is_active, (SELECT COUNT(*) FROM invoices i WHERE i.fee_type_id = ft.fee_type_id) AS invoice_count
       FROM fee_types ft ORDER BY ft.is_active DESC, ft.name`),
    payment_methods: PAYMENT_METHODS, salary_methods: SALARY_METHODS, expense_categories: EXPENSE_CATEGORIES,
  });
});

function feeTypeInput(b: Row): unknown[] {
  return [inStr(b, "name", true, 100), inStr(b, "description", false, 500), amountIn(b, "default_amount", false, true) ?? 0, b.is_active === false ? false : true];
}
route("POST", "finance/fee-types", async (c) => {
  await c.auth(["Admin"]);
  const id = await val("INSERT INTO fee_types (name, description, default_amount, is_active) VALUES (?, ?, ?, ?) RETURNING fee_type_id", feeTypeInput(await c.body()));
  return out({ fee_type_id: Number(id) }, 201);
});
route("PUT", "finance/fee-types/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const f = feeTypeInput(await c.body());
  const r = await q("UPDATE fee_types SET name = ?, description = ?, default_amount = ?, is_active = ? WHERE fee_type_id = ?", [...f, parseInt(m[0], 10)]);
  if (!r.count) fail("Fee type not found.", 404);
  return out({ message: "Fee type updated." });
});
route("DELETE", "finance/fee-types/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  if (await val("SELECT 1 FROM invoices WHERE fee_type_id = ? LIMIT 1", [id])) fail("This fee type already has invoices. Deactivate it instead of deleting it.", 409);
  await q("DELETE FROM fee_types WHERE fee_type_id = ?", [id]);
  return out({ message: "Fee type deleted." });
});

/* ================= invoices ================= */

route("GET", "finance/invoices", async (c) => {
  await c.auth(["Admin"]);
  const where: string[] = [];
  const p: unknown[] = [];
  const status = c.query.status ?? "";
  if (["Paid", "Partial", "Unpaid", "Overdue", "Cancelled"].includes(status)) { where.push("v.status = ?"); p.push(status); }
  else if (status === "Open") where.push("v.status IN ('Unpaid','Partial','Overdue')");
  for (const [k, col] of [["class_id", "v.class_id"], ["student_id", "v.student_id"], ["fee_type_id", "v.fee_type_id"]] as const) {
    const n = parseInt(c.query[k] ?? "0", 10) || 0;
    if (n) { where.push(`${col} = ?`); p.push(n); }
  }
  if (c.query.from) { where.push("v.issue_date >= ?"); p.push(inDate({ d: c.query.from }, "d", true)); }
  if (c.query.to) { where.push("v.issue_date <= ?"); p.push(inDate({ d: c.query.to }, "d", true)); }
  const search = (c.query.search ?? "").trim();
  if (search) { where.push("(v.student_name ILIKE ? OR v.invoice_number ILIKE ? OR v.student_number ILIKE ? OR v.description ILIKE ?)"); const l = `%${search}%`; p.push(l, l, l, l); }
  const list = await rows(`SELECT * FROM (${INVOICE_SQL}) v ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY v.issue_date DESC, v.invoice_id DESC LIMIT 1000`, p);
  const totals = { net: 0, paid: 0, balance: 0 };
  for (const r of list) if (r.status !== "Cancelled") { totals.net += Number(r.net); totals.paid += Number(r.paid); totals.balance += Number(r.balance); }
  return out({ invoices: list, totals: { net: money2(totals.net), paid: money2(totals.paid), balance: money2(totals.balance) }, truncated: list.length === 1000 });
});

// Create one invoice (target=student), one per student of a class (target=class) or for every active student (target=all).
route("POST", "finance/invoices", async (c) => {
  const u = await c.auth(["Admin"]);
  const b = await c.body();
  const target = inEnum(b, "target", ["student", "class", "all"], "student")!;
  const feeTypeId = inInt(b, "fee_type_id", false);
  const fee = feeTypeId ? await row("SELECT name, default_amount FROM fee_types WHERE fee_type_id = ?", [feeTypeId]) : null;
  if (feeTypeId && !fee) fail("The selected fee type does not exist.", 422);
  const description = inStr(b, "description", false, 200) ?? fee?.name ?? fail("Enter a description or choose a fee type.", 422);
  const amount = amountIn(b, "amount", false) ?? (fee && Number(fee.default_amount) > 0 ? Number(fee.default_amount) : fail("Enter the amount.", 422));
  const discount = amountIn(b, "discount", false, true) ?? 0;
  if (discount > amount) fail("The discount cannot be more than the amount.", 422);
  const issue = inDate(b, "issue_date", false) ?? today();
  const due = inDate(b, "due_date", true);
  if (due < issue) fail("The due date cannot be before the issue date.", 422);
  const notes = inStr(b, "notes", false, 1000);

  let students: number[];
  if (target === "student") {
    const sid = inInt(b, "student_id", true);
    if (!await val("SELECT 1 FROM students WHERE student_id = ?", [sid])) fail("Student not found.", 404);
    students = [sid];
  } else if (target === "class") {
    const cid = inInt(b, "class_id", true);
    if (!await val("SELECT 1 FROM classes WHERE class_id = ?", [cid])) fail("Class not found.", 404);
    students = (await rows("SELECT s.student_id FROM students s JOIN users u ON u.user_id = s.user_id WHERE s.class_id = ? AND u.status = 'Active' ORDER BY s.student_id", [cid])).map((r) => Number(r.student_id));
  } else {
    students = (await rows("SELECT s.student_id FROM students s JOIN users u ON u.user_id = s.user_id WHERE u.status = 'Active' ORDER BY s.student_id")).map((r) => Number(r.student_id));
  }
  if (!students.length) fail("There are no active students for this selection.", 422);

  const year = await activeYearId();
  const result = await transaction(async (t) => {
    await t.run("SELECT pg_advisory_xact_lock(7002)");
    let skipped = 0;
    let todo = students;
    if (target !== "student") {
      const have = new Set((await t.rows(
        `SELECT student_id FROM invoices WHERE status = 'Open' AND description = ? AND fee_type_id IS NOT DISTINCT FROM ? AND student_id IN (${marks(students)})`,
        [description, feeTypeId, ...students])).map((r) => Number(r.student_id)));
      todo = students.filter((s) => !have.has(s));
      skipped = students.length - todo.length;
    }
    let n = await nextNumber(t, "invoices", "invoice_number", "INV");
    for (const sid of todo) {
      await t.run(
        `INSERT INTO invoices (invoice_number, student_id, academic_year_id, fee_type_id, description, amount, discount, issue_date, due_date, notes, created_by)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [docNumber("INV", ++n), sid, year, feeTypeId, description, amount, discount, issue, due, notes, u.user_id]);
    }
    if (todo.length) {
      const msg = `${description}: ${moneyText(amount - discount)}, due ${due}`;
      await t.run(
        `INSERT INTO notifications (user_id, title, message, type, is_read)
         SELECT r.user_id, 'New invoice', ?::text || ' (' || r.student_name || ')', 'Invoice', false FROM (
           SELECT s.user_id, su.full_name AS student_name FROM students s JOIN users su ON su.user_id = s.user_id WHERE s.student_id IN (${marks(todo)})
           UNION
           SELECT p.user_id, su.full_name FROM student_parents sp JOIN parents p ON p.parent_id = sp.parent_id
             JOIN students s ON s.student_id = sp.student_id JOIN users su ON su.user_id = s.user_id WHERE s.student_id IN (${marks(todo)})
         ) r`, [msg, ...todo, ...todo]);
    }
    return { created: todo.length, skipped };
  });
  const message = result.created
    ? `${result.created} invoice(s) created.${result.skipped ? ` ${result.skipped} student(s) already had this invoice and were skipped.` : ""}`
    : "Nothing created: every selected student already has this invoice.";
  return out({ ...result, message }, result.created ? 201 : 200);
});

route("PUT", "finance/invoices/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  const cur = await row("SELECT invoice_id, status, issue_date FROM invoices WHERE invoice_id = ?", [id]);
  if (!cur) fail("Invoice not found.", 404);
  if (cur.status === "Cancelled") fail("A cancelled invoice cannot be edited.", 409);
  const b = await c.body();
  const description = inStr(b, "description", true, 200);
  const amount = amountIn(b, "amount", true);
  const discount = amountIn(b, "discount", false, true) ?? 0;
  if (discount > amount) fail("The discount cannot be more than the amount.", 422);
  const due = inDate(b, "due_date", true);
  const tooLow = await val("SELECT (?::numeric - ?::numeric) < COALESCE(SUM(amount), 0) FROM payments WHERE invoice_id = ? AND status = 'Completed'", [amount, discount, id]);
  if (tooLow) fail("The amount to pay cannot be lower than what has already been paid. Void a payment first.", 422);
  await q("UPDATE invoices SET description = ?, amount = ?, discount = ?, due_date = ?, notes = ? WHERE invoice_id = ?", [description, amount, discount, due, inStr(b, "notes", false, 1000), id]);
  return out({ message: "Invoice updated." });
});

route("POST", "finance/invoices/(\\d+)/cancel", async (c, m) => {
  await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  const b = await c.body();
  const reason = inStr(b, "reason", false, 200);
  const cur = await row("SELECT invoice_id, status FROM invoices WHERE invoice_id = ?", [id]);
  if (!cur) fail("Invoice not found.", 404);
  if (cur.status === "Cancelled") fail("This invoice is already cancelled.", 409);
  if (await val("SELECT 1 FROM payments WHERE invoice_id = ? AND status = 'Completed' LIMIT 1", [id])) fail("This invoice has payments. Void the payments first, then cancel it.", 409);
  await q("UPDATE invoices SET status = 'Cancelled', notes = CASE WHEN ?::text IS NULL THEN notes ELSE COALESCE(notes || E'\\n', '') || 'Cancelled: ' || ?::text END WHERE invoice_id = ?", [reason, reason, id]);
  return out({ message: "Invoice cancelled." });
});

/* ================= payments ================= */

route("GET", "finance/payments", async (c) => {
  await c.auth(["Admin"]);
  const where: string[] = [];
  const p: unknown[] = [];
  const status = c.query.status ?? "";
  if (["Completed", "Voided"].includes(status)) { where.push("p.status = ?"); p.push(status); }
  if (PAYMENT_METHODS.includes(c.query.method ?? "")) { where.push("p.method = ?"); p.push(c.query.method); }
  const sid = parseInt(c.query.student_id ?? "0", 10) || 0;
  if (sid) { where.push("p.student_id = ?"); p.push(sid); }
  if (c.query.from) { where.push("p.paid_on >= ?"); p.push(inDate({ d: c.query.from }, "d", true)); }
  if (c.query.to) { where.push("p.paid_on <= ?"); p.push(inDate({ d: c.query.to }, "d", true)); }
  const search = (c.query.search ?? "").trim();
  if (search) { where.push("(su.full_name ILIKE ? OR p.receipt_number ILIKE ? OR i.invoice_number ILIKE ? OR p.reference ILIKE ?)"); const l = `%${search}%`; p.push(l, l, l, l); }
  const list = await rows(`${PAYMENT_SQL} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY p.paid_on DESC, p.payment_id DESC LIMIT 1000`, p);
  const total = list.filter((r) => r.status === "Completed").reduce((a, r) => a + Number(r.amount), 0);
  return out({ payments: list, total: money2(total), truncated: list.length === 1000 });
});

route("POST", "finance/payments", async (c) => {
  const u = await c.auth(["Admin"]);
  const b = await c.body();
  const invoiceId = inInt(b, "invoice_id", true);
  const amount = amountIn(b, "amount", true);
  const method = inEnum(b, "method", PAYMENT_METHODS, "Cash")!;
  const paidOn = inDate(b, "paid_on", false) ?? today();
  if (paidOn > today()) fail("The payment date cannot be in the future.", 422);
  const reference = inStr(b, "reference", false, 100);
  const notes = inStr(b, "notes", false, 500);

  const paymentId = await transaction(async (t) => {
    await t.run("SELECT pg_advisory_xact_lock(7003)");
    const inv = await t.row("SELECT invoice_id, student_id, status, description, issue_date FROM invoices WHERE invoice_id = ? FOR UPDATE", [invoiceId]);
    if (!inv) fail("Invoice not found.", 404);
    if (inv.status === "Cancelled") fail("This invoice is cancelled, so it cannot receive payments.", 409);
    const balance = Number(await t.val("SELECT i.amount - i.discount - COALESCE((SELECT SUM(amount) FROM payments WHERE invoice_id = i.invoice_id AND status = 'Completed'), 0) FROM invoices i WHERE i.invoice_id = ?", [invoiceId]));
    if (balance <= 0) fail("This invoice is already fully paid.", 409);
    if (amount > balance) fail(`The amount (${moneyText(amount)}) is more than the remaining balance (${moneyText(balance)}).`, 422);
    const n = await nextNumber(t, "payments", "receipt_number", "RCT");
    const id = Number(await t.val(
      `INSERT INTO payments (receipt_number, invoice_id, student_id, amount, method, paid_on, reference, notes, recorded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING payment_id`,
      [docNumber("RCT", n + 1), invoiceId, inv.student_id, amount, method, paidOn, reference, notes, u.user_id]));
    const name = await t.val("SELECT su.full_name FROM students s JOIN users su ON su.user_id = s.user_id WHERE s.student_id = ?", [inv.student_id]);
    for (const uid of await recipientsOf(t, [Number(inv.student_id)])) {
      await notifyUser(t, uid, "Payment received", `${moneyText(amount)} received for "${inv.description}" (${name}). ${balance - amount > 0 ? `Remaining: ${moneyText(balance - amount)}.` : "Fully paid, thank you."}`, "Payment");
    }
    return id;
  });
  return out({ payment: await row(`${PAYMENT_SQL} WHERE p.payment_id = ?`, [paymentId]), message: "Payment recorded." }, 201);
});

route("POST", "finance/payments/(\\d+)/void", async (c, m) => {
  await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  const reason = inStr(await c.body(), "reason", true, 255);
  const cur = await row("SELECT payment_id, status, student_id, amount FROM payments WHERE payment_id = ?", [id]);
  if (!cur) fail("Payment not found.", 404);
  if (cur.status === "Voided") fail("This payment is already voided.", 409);
  await transaction(async (t) => {
    await t.run("UPDATE payments SET status = 'Voided', void_reason = ?, voided_at = now() WHERE payment_id = ?", [reason, id]);
    for (const uid of await recipientsOf(t, [Number(cur.student_id)])) {
      await notifyUser(t, uid, "Payment cancelled", `A payment of ${moneyText(Number(cur.amount))} was cancelled by the administration. Reason: ${reason}`, "Payment");
    }
  });
  return out({ message: "Payment voided." });
});

/* ================= a student's account (Admin, linked Parent, the Student) ================= */

async function accountOf(studentId: number, includeVoided: boolean): Promise<Row> {
  const invoices = await rows(`SELECT * FROM (${INVOICE_SQL}) v WHERE v.student_id = ? ORDER BY v.due_date DESC, v.invoice_id DESC`, [studentId]);
  const payments = await rows(`${PAYMENT_SQL} WHERE p.student_id = ? ${includeVoided ? "" : "AND p.status = 'Completed'"} ORDER BY p.paid_on DESC, p.payment_id DESC`, [studentId]);
  const live = invoices.filter((i) => i.status !== "Cancelled");
  const sum = (f: (i: Row) => number) => money2(live.reduce((a, i) => a + f(i), 0));
  const upcoming = live.filter((i) => Number(i.balance) > 0).sort((a, b) => String(a.due_date).localeCompare(String(b.due_date)))[0] ?? null;
  const byFee: Record<string, { fee_type: string; billed: number; paid: number }> = {};
  for (const i of live) {
    const k = i.fee_type ?? "Other";
    byFee[k] ??= { fee_type: k, billed: 0, paid: 0 };
    byFee[k].billed = money2(byFee[k].billed + Number(i.net));
    byFee[k].paid = money2(byFee[k].paid + Number(i.paid));
  }
  const student = await row(
    `SELECT s.student_id, s.student_number, su.full_name, c.class_name FROM students s JOIN users su ON su.user_id = s.user_id LEFT JOIN classes c ON c.class_id = s.class_id WHERE s.student_id = ?`, [studentId]);
  return {
    student,
    summary: {
      billed: sum((i) => Number(i.net)), paid: sum((i) => Number(i.paid)), balance: sum((i) => Number(i.balance)),
      overdue: sum((i) => (i.status === "Overdue" ? Number(i.balance) : 0)),
      overdue_count: live.filter((i) => i.status === "Overdue").length,
      next_due: upcoming ? { invoice_id: upcoming.invoice_id, description: upcoming.description, due_date: upcoming.due_date, balance: Number(upcoming.balance), status: upcoming.status } : null,
    },
    by_fee_type: Object.values(byFee),
    invoices, payments,
  };
}

route("GET", "finance/student", async (c) => {
  const u = await c.auth(["Admin", "Parent", "Student"]);
  const sid = await resolveStudentId(c, u);
  return out(await accountOf(sid, u.role === "Admin"));
});

// For a parent: the money situation of every linked child on one screen
route("GET", "finance/family", async (c) => {
  const u = await c.auth(["Parent"]);
  const kids = await rows(
    `SELECT s.student_id, su.full_name, c.class_name,
            COALESCE(SUM(v.net), 0) AS billed, COALESCE(SUM(v.paid), 0) AS paid, COALESCE(SUM(v.balance), 0) AS balance,
            COALESCE(SUM(v.balance) FILTER (WHERE v.status = 'Overdue'), 0) AS overdue
     FROM student_parents sp
     JOIN students s ON s.student_id = sp.student_id
     JOIN users su ON su.user_id = s.user_id
     LEFT JOIN classes c ON c.class_id = s.class_id
     LEFT JOIN (SELECT * FROM (${INVOICE_SQL}) x WHERE x.status <> 'Cancelled') v ON v.student_id = s.student_id
     WHERE sp.parent_id = ? AND su.status = 'Active'
     GROUP BY s.student_id, su.full_name, c.class_name ORDER BY su.full_name`, [u.parent_id]);
  const t = { billed: 0, paid: 0, balance: 0, overdue: 0 };
  for (const k of kids) { t.billed += Number(k.billed); t.paid += Number(k.paid); t.balance += Number(k.balance); t.overdue += Number(k.overdue); }
  return out({ children: kids, totals: { billed: money2(t.billed), paid: money2(t.paid), balance: money2(t.balance), overdue: money2(t.overdue) } });
});

/* ================= outstanding balances + reminders ================= */

async function outstandingRows(onlyOverdue: boolean, classId: number, studentIds: number[] = []): Promise<Row[]> {
  const where = ["v.status IN ('Unpaid','Partial','Overdue')"];
  const p: unknown[] = [];
  if (classId) { where.push("v.class_id = ?"); p.push(classId); }
  if (studentIds.length) { where.push(`v.student_id IN (${marks(studentIds)})`); p.push(...studentIds); }
  const list = await rows(
    `SELECT v.student_id, v.student_name, v.student_number, v.class_name,
            SUM(v.balance) AS balance, COALESCE(SUM(v.balance) FILTER (WHERE v.status = 'Overdue'), 0) AS overdue,
            COUNT(*) AS invoices, COUNT(*) FILTER (WHERE v.status = 'Overdue') AS overdue_invoices, MIN(v.due_date) AS oldest_due
     FROM (${INVOICE_SQL}) v WHERE ${where.join(" AND ")}
     GROUP BY v.student_id, v.student_name, v.student_number, v.class_name
     ${onlyOverdue ? "HAVING COUNT(*) FILTER (WHERE v.status = 'Overdue') > 0" : ""}
     ORDER BY overdue DESC, balance DESC, v.student_name`, p);
  if (list.length) {
    const ids = list.map((r) => Number(r.student_id));
    const parents = await rows(
      `SELECT sp.student_id, pu.full_name, pu.phone FROM student_parents sp JOIN parents pa ON pa.parent_id = sp.parent_id JOIN users pu ON pu.user_id = pa.user_id
       WHERE sp.student_id IN (${marks(ids)}) ORDER BY pu.full_name`, ids);
    for (const r of list) r.parents = parents.filter((x) => Number(x.student_id) === Number(r.student_id)).map((x) => ({ full_name: x.full_name, phone: x.phone }));
  }
  return list;
}

route("GET", "finance/outstanding", async (c) => {
  await c.auth(["Admin"]);
  const list = await outstandingRows(c.query.only_overdue === "1", parseInt(c.query.class_id ?? "0", 10) || 0);
  const tot = list.reduce((a, r) => ({ balance: a.balance + Number(r.balance), overdue: a.overdue + Number(r.overdue) }), { balance: 0, overdue: 0 });
  return out({ students: list, totals: { balance: money2(tot.balance), overdue: money2(tot.overdue), students: list.length } });
});

// Sends a "payment reminder" notification to the parents and the student for every overdue account (max once every 3 days per person).
route("POST", "finance/reminders", async (c) => {
  await c.auth(["Admin"]);
  const b = await c.body();
  const ids: number[] = Array.isArray(b.student_ids) ? b.student_ids.map((x: unknown) => parseInt(String(x), 10)).filter((x: number) => x > 0) : [];
  const list = await outstandingRows(true, 0, ids);
  let sent = 0, skipped = 0;
  await transaction(async (t) => {
    for (const s of list) {
      const text = `${s.student_name} has ${s.overdue_invoices} overdue invoice(s) totalling ${moneyText(Number(s.overdue))}. Please settle the payment as soon as possible.`;
      for (const uid of await recipientsOf(t, [Number(s.student_id)])) {
        const recent = await t.val("SELECT 1 FROM notifications WHERE user_id = ? AND type = 'Payment Reminder' AND created_at > now() - INTERVAL '3 days' AND message LIKE ? LIMIT 1", [uid, `${s.student_name}%`]);
        if (recent) { skipped++; continue; }
        await notifyUser(t, uid, "Payment reminder", text, "Payment Reminder");
        sent++;
      }
    }
  });
  return out({ students: list.length, sent, skipped, message: list.length ? `Reminders sent for ${list.length} student account(s) (${sent} notification(s))${skipped ? `; ${skipped} skipped because they were reminded in the last 3 days` : ""}.` : "No overdue accounts to remind." });
});

/* ================= expenses ================= */

function expenseInput(b: Row): unknown[] {
  const date = inDate(b, "expense_date", false) ?? today();
  if (date > today()) fail("The expense date cannot be in the future.", 422);
  return [inEnum(b, "category", EXPENSE_CATEGORIES) ?? fail("Choose a category.", 422), inStr(b, "description", true, 200), amountIn(b, "amount", true), date, inStr(b, "reference", false, 100)];
}

route("GET", "finance/expenses", async (c) => {
  await c.auth(["Admin"]);
  const where: string[] = [];
  const p: unknown[] = [];
  if (EXPENSE_CATEGORIES.includes(c.query.category ?? "")) { where.push("e.category = ?"); p.push(c.query.category); }
  if (c.query.from) { where.push("e.expense_date >= ?"); p.push(inDate({ d: c.query.from }, "d", true)); }
  if (c.query.to) { where.push("e.expense_date <= ?"); p.push(inDate({ d: c.query.to }, "d", true)); }
  const search = (c.query.search ?? "").trim();
  if (search) { where.push("(e.description ILIKE ? OR e.reference ILIKE ?)"); p.push(`%${search}%`, `%${search}%`); }
  const list = await rows(
    `SELECT e.expense_id, e.category, e.description, e.amount, e.expense_date, e.reference, ru.full_name AS recorded_by_name
     FROM expenses e LEFT JOIN users ru ON ru.user_id = e.recorded_by ${where.length ? "WHERE " + where.join(" AND ") : ""}
     ORDER BY e.expense_date DESC, e.expense_id DESC LIMIT 1000`, p);
  const byCat: Record<string, number> = {};
  for (const r of list) byCat[r.category] = money2((byCat[r.category] ?? 0) + Number(r.amount));
  return out({
    expenses: list, total: money2(list.reduce((a, r) => a + Number(r.amount), 0)),
    by_category: Object.entries(byCat).map(([category, total]) => ({ category, total })).sort((a, b) => b.total - a.total),
  });
});
route("POST", "finance/expenses", async (c) => {
  const u = await c.auth(["Admin"]);
  const f = expenseInput(await c.body());
  const id = await val("INSERT INTO expenses (category, description, amount, expense_date, reference, recorded_by) VALUES (?, ?, ?, ?, ?, ?) RETURNING expense_id", [...f, u.user_id]);
  return out({ expense_id: Number(id) }, 201);
});
route("PUT", "finance/expenses/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const f = expenseInput(await c.body());
  const r = await q("UPDATE expenses SET category = ?, description = ?, amount = ?, expense_date = ?, reference = ? WHERE expense_id = ?", [...f, parseInt(m[0], 10)]);
  if (!r.count) fail("Expense not found.", 404);
  return out({ message: "Expense updated." });
});
route("DELETE", "finance/expenses/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  await q("DELETE FROM expenses WHERE expense_id = ?", [parseInt(m[0], 10)]);
  return out({ message: "Expense deleted." });
});

/* ================= teacher salaries ================= */

route("GET", "finance/teachers", async (c) => {
  await c.auth(["Admin"]);
  return out({
    teachers: await rows(
      `SELECT t.teacher_id, u.full_name, t.employee_number, t.monthly_salary, u.status FROM teachers t JOIN users u ON u.user_id = t.user_id ORDER BY u.full_name`),
  });
});

route("PUT", "finance/teachers/(\\d+)/salary", async (c, m) => {
  await c.auth(["Admin"]);
  const salary = amountIn(await c.body(), "monthly_salary", true, true);
  const r = await q("UPDATE teachers SET monthly_salary = ? WHERE teacher_id = ?", [salary, parseInt(m[0], 10)]);
  if (!r.count) fail("Teacher not found.", 404);
  return out({ message: "Monthly salary saved." });
});

route("GET", "finance/salaries", async (c) => {
  await c.auth(["Admin"]);
  const where: string[] = [];
  const p: unknown[] = [];
  if (c.query.period) { where.push("sp.period = ?"); p.push(inPeriod({ period: c.query.period })); }
  if (["Pending", "Paid"].includes(c.query.status ?? "")) { where.push("sp.status = ?"); p.push(c.query.status); }
  const tid = parseInt(c.query.teacher_id ?? "0", 10) || 0;
  if (tid) { where.push("sp.teacher_id = ?"); p.push(tid); }
  const list = await rows(`${SALARY_SQL} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY sp.period DESC, tu.full_name LIMIT 1000`, p);
  const t = { paid: 0, pending: 0 };
  for (const r of list) { if (r.status === "Paid") t.paid += Number(r.net_amount); else t.pending += Number(r.net_amount); }
  return out({ salaries: list, totals: { paid: money2(t.paid), pending: money2(t.pending) } });
});

// Creates a Pending slip for every active teacher that has a monthly salary (teachers who already have one for that month are skipped)
route("POST", "finance/salaries/generate", async (c) => {
  const u = await c.auth(["Admin"]);
  const period = inPeriod(await c.body());
  const created = await transaction(async (t) => {
    await t.run("SELECT pg_advisory_xact_lock(7004)");
    const todo = await t.rows(
      `SELECT t.teacher_id, t.monthly_salary FROM teachers t JOIN users u ON u.user_id = t.user_id
       WHERE u.status = 'Active' AND t.monthly_salary IS NOT NULL AND t.monthly_salary > 0
         AND NOT EXISTS (SELECT 1 FROM salary_payments sp WHERE sp.teacher_id = t.teacher_id AND sp.period = ?) ORDER BY t.teacher_id`, [period]);
    let n = await nextNumber(t, "salary_payments", "slip_number", "SAL");
    for (const r of todo) {
      await t.run("INSERT INTO salary_payments (slip_number, teacher_id, period, base_amount, status, recorded_by) VALUES (?, ?, ?, ?, 'Pending', ?)",
        [docNumber("SAL", ++n), r.teacher_id, period, r.monthly_salary, u.user_id]);
    }
    return todo.length;
  });
  return out({ created, message: created ? `${created} salary slip(s) created.` : "Nothing to create: every active teacher with a salary already has a slip for this month (or no salary is set)." }, created ? 201 : 200);
});

route("POST", "finance/salaries", async (c) => {
  const u = await c.auth(["Admin"]);
  const b = await c.body();
  const tid = inInt(b, "teacher_id", true);
  if (!await val("SELECT 1 FROM teachers WHERE teacher_id = ?", [tid])) fail("Teacher not found.", 404);
  const period = inPeriod(b);
  const base = amountIn(b, "base_amount", true, true);
  const bonus = amountIn(b, "bonus", false, true) ?? 0;
  const ded = amountIn(b, "deductions", false, true) ?? 0;
  if (ded > base + bonus) fail("The deductions cannot be more than the salary plus bonus.", 422);
  const id = await transaction(async (t) => {
    await t.run("SELECT pg_advisory_xact_lock(7004)");
    if (await t.val("SELECT 1 FROM salary_payments WHERE teacher_id = ? AND period = ?", [tid, period])) fail("This teacher already has a salary slip for this month.", 409);
    const n = await nextNumber(t, "salary_payments", "slip_number", "SAL");
    return Number(await t.val(
      "INSERT INTO salary_payments (slip_number, teacher_id, period, base_amount, bonus, deductions, status, notes, recorded_by) VALUES (?, ?, ?, ?, ?, ?, 'Pending', ?, ?) RETURNING salary_payment_id",
      [docNumber("SAL", n + 1), tid, period, base, bonus, ded, inStr(b, "notes", false, 500), u.user_id]));
  });
  return out({ salary_payment_id: id }, 201);
});

async function salaryRow(id: number): Promise<Row> {
  const r = await row(`${SALARY_SQL} WHERE sp.salary_payment_id = ?`, [id]);
  if (!r) fail("Salary slip not found.", 404);
  return r;
}

route("PUT", "finance/salaries/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  const cur = await salaryRow(id);
  if (cur.status !== "Pending") fail("A paid salary slip cannot be edited. Reopen it first.", 409);
  const b = await c.body();
  const base = amountIn(b, "base_amount", true, true);
  const bonus = amountIn(b, "bonus", false, true) ?? 0;
  const ded = amountIn(b, "deductions", false, true) ?? 0;
  if (ded > base + bonus) fail("The deductions cannot be more than the salary plus bonus.", 422);
  await q("UPDATE salary_payments SET base_amount = ?, bonus = ?, deductions = ?, notes = ? WHERE salary_payment_id = ?", [base, bonus, ded, inStr(b, "notes", false, 500), id]);
  return out({ message: "Salary slip updated." });
});

route("POST", "finance/salaries/(\\d+)/pay", async (c, m) => {
  await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  const cur = await salaryRow(id);
  if (cur.status === "Paid") fail("This salary is already marked as paid.", 409);
  const b = await c.body();
  const method = inEnum(b, "method", SALARY_METHODS, "Bank transfer")!;
  const paidOn = inDate(b, "paid_on", false) ?? today();
  if (paidOn > today()) fail("The payment date cannot be in the future.", 422);
  await transaction(async (t) => {
    await t.run("UPDATE salary_payments SET status = 'Paid', method = ?, paid_on = ?, reference = ? WHERE salary_payment_id = ?", [method, paidOn, inStr(b, "reference", false, 100), id]);
    const uid = await t.val("SELECT user_id FROM teachers WHERE teacher_id = ?", [cur.teacher_id]);
    if (uid) await notifyUser(t, Number(uid), "Salary paid", `Your salary for ${cur.period} (${moneyText(Number(cur.net_amount))}) was paid by ${method}.`, "Salary");
  });
  return out({ message: "Salary marked as paid." });
});

route("POST", "finance/salaries/(\\d+)/reopen", async (c, m) => {
  await c.auth(["Admin"]);
  const id = parseInt(m[0], 10);
  const cur = await salaryRow(id);
  if (cur.status !== "Paid") fail("This salary slip is not paid.", 409);
  await q("UPDATE salary_payments SET status = 'Pending', method = NULL, paid_on = NULL, reference = NULL WHERE salary_payment_id = ?", [id]);
  return out({ message: "Salary slip reopened." });
});

route("DELETE", "finance/salaries/(\\d+)", async (c, m) => {
  await c.auth(["Admin"]);
  const cur = await salaryRow(parseInt(m[0], 10));
  if (cur.status !== "Pending") fail("Only pending salary slips can be deleted. Reopen it first.", 409);
  await q("DELETE FROM salary_payments WHERE salary_payment_id = ?", [cur.salary_payment_id]);
  return out({ message: "Salary slip deleted." });
});

// A teacher's own salary history
route("GET", "finance/my-salary", async (c) => {
  const u = await c.auth(["Teacher"]);
  const info = await row("SELECT t.employee_number, t.monthly_salary, t.hire_date FROM teachers t WHERE t.teacher_id = ?", [u.teacher_id]);
  const list = await rows(`${SALARY_SQL} WHERE sp.teacher_id = ? ORDER BY sp.period DESC`, [u.teacher_id]);
  const year = today().slice(0, 4);
  let paidYear = 0, pending = 0, paidTotal = 0;
  for (const r of list) {
    if (r.status === "Paid") { paidTotal += Number(r.net_amount); if (String(r.paid_on).startsWith(year)) paidYear += Number(r.net_amount); }
    else pending += Number(r.net_amount);
  }
  const lastPaid = list.find((r) => r.status === "Paid") ?? null;
  return out({
    teacher: { name: u.name, employee_number: info?.employee_number, monthly_salary: info?.monthly_salary ?? null, hire_date: info?.hire_date ?? null },
    salaries: list,
    summary: { paid_this_year: money2(paidYear), paid_total: money2(paidTotal), pending: money2(pending), last_paid: lastPaid ? { period: lastPaid.period, net_amount: Number(lastPaid.net_amount), paid_on: lastPaid.paid_on } : null },
  });
});

/* ================= statistics (Admin) ================= */

route("GET", "finance/stats", async (c) => {
  await c.auth(["Admin"]);
  const months = Math.min(24, Math.max(3, parseInt(c.query.months ?? "12", 10) || 12));

  const k = (await row(
    `SELECT COALESCE(SUM(v.net), 0) AS billed, COALESCE(SUM(v.paid), 0) AS collected, COALESCE(SUM(v.balance), 0) AS outstanding,
            COALESCE(SUM(v.balance) FILTER (WHERE v.status = 'Overdue'), 0) AS overdue,
            COUNT(*) FILTER (WHERE v.status = 'Overdue') AS overdue_invoices,
            COUNT(DISTINCT v.student_id) FILTER (WHERE v.status = 'Overdue') AS overdue_students,
            COUNT(*) AS invoices
     FROM (${INVOICE_SQL}) v WHERE v.status <> 'Cancelled'`))!;
  const month = (await row(
    `SELECT (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'Completed' AND paid_on >= date_trunc('month', CURRENT_DATE)) AS collected,
            (SELECT COALESCE(SUM(amount), 0) FROM expenses WHERE expense_date >= date_trunc('month', CURRENT_DATE)) AS expenses,
            (SELECT COALESCE(SUM(net_amount), 0) FROM salary_payments WHERE status = 'Paid' AND paid_on >= date_trunc('month', CURRENT_DATE)) AS salaries,
            (SELECT COALESCE(SUM(amount - discount), 0) FROM invoices WHERE status = 'Open' AND issue_date >= date_trunc('month', CURRENT_DATE)) AS billed`))!;
  const totals = (await row(
    `SELECT (SELECT COALESCE(SUM(amount), 0) FROM expenses) AS expenses,
            (SELECT COALESCE(SUM(net_amount), 0) FROM salary_payments WHERE status = 'Paid') AS salaries,
            (SELECT COALESCE(SUM(net_amount), 0) FROM salary_payments WHERE status = 'Pending') AS salaries_pending,
            (SELECT COALESCE(SUM(amount), 0) FROM payments WHERE status = 'Voided') AS voided,
            (SELECT COALESCE(SUM(discount), 0) FROM invoices WHERE status = 'Open') AS discounts`))!;

  const monthly = await rows(
    `SELECT to_char(m.month, 'YYYY-MM') AS month,
            COALESCE((SELECT SUM(amount - discount) FROM invoices WHERE status = 'Open' AND date_trunc('month', issue_date) = m.month), 0) AS billed,
            COALESCE((SELECT SUM(amount) FROM payments WHERE status = 'Completed' AND date_trunc('month', paid_on) = m.month), 0) AS collected,
            COALESCE((SELECT SUM(amount) FROM expenses WHERE date_trunc('month', expense_date) = m.month), 0) AS expenses,
            COALESCE((SELECT SUM(net_amount) FROM salary_payments WHERE status = 'Paid' AND date_trunc('month', paid_on) = m.month), 0) AS salaries
     FROM generate_series(date_trunc('month', CURRENT_DATE) - ((?::int - 1) * INTERVAL '1 month'), date_trunc('month', CURRENT_DATE), INTERVAL '1 month') AS m(month)
     ORDER BY m.month`, [months]);
  for (const r of monthly) r.net = money2(Number(r.collected) - Number(r.expenses) - Number(r.salaries));

  const byFee = await rows(
    `SELECT COALESCE(v.fee_type, 'Other') AS fee_type, SUM(v.net) AS billed, SUM(v.paid) AS collected, SUM(v.balance) AS outstanding
     FROM (${INVOICE_SQL}) v WHERE v.status <> 'Cancelled' GROUP BY COALESCE(v.fee_type, 'Other') ORDER BY SUM(v.net) DESC`);
  const byMethod = await rows("SELECT method, SUM(amount) AS total, COUNT(*) AS payments FROM payments WHERE status = 'Completed' GROUP BY method ORDER BY SUM(amount) DESC");
  const byClass = await rows(
    `SELECT COALESCE(v.class_name, 'No class') AS class_name, SUM(v.net) AS billed, SUM(v.paid) AS collected, SUM(v.balance) AS outstanding
     FROM (${INVOICE_SQL}) v WHERE v.status <> 'Cancelled' GROUP BY COALESCE(v.class_name, 'No class') ORDER BY 1`);
  const statuses = await rows("SELECT v.status, COUNT(*) AS invoices, COALESCE(SUM(v.balance), 0) AS balance FROM (" + INVOICE_SQL + ") v GROUP BY v.status");
  const aging = (await row(
    `SELECT COALESCE(SUM(v.balance) FILTER (WHERE CURRENT_DATE - v.due_date BETWEEN 1 AND 30), 0) AS d30,
            COALESCE(SUM(v.balance) FILTER (WHERE CURRENT_DATE - v.due_date BETWEEN 31 AND 60), 0) AS d60,
            COALESCE(SUM(v.balance) FILTER (WHERE CURRENT_DATE - v.due_date BETWEEN 61 AND 90), 0) AS d90,
            COALESCE(SUM(v.balance) FILTER (WHERE CURRENT_DATE - v.due_date > 90), 0) AS d90plus
     FROM (${INVOICE_SQL}) v WHERE v.status = 'Overdue'`))!;
  const debtors = await rows(
    `SELECT v.student_id, v.student_name, v.class_name, SUM(v.balance) AS balance, COALESCE(SUM(v.balance) FILTER (WHERE v.status = 'Overdue'), 0) AS overdue
     FROM (${INVOICE_SQL}) v WHERE v.status IN ('Unpaid','Partial','Overdue') GROUP BY v.student_id, v.student_name, v.class_name
     ORDER BY overdue DESC, balance DESC LIMIT 8`);
  const expCat = await rows(
    `SELECT category, SUM(amount) AS total FROM expenses WHERE expense_date >= date_trunc('month', CURRENT_DATE) - ((?::int - 1) * INTERVAL '1 month') GROUP BY category ORDER BY SUM(amount) DESC`, [months]);
  const recent = await rows(`${PAYMENT_SQL} WHERE p.status = 'Completed' ORDER BY p.paid_on DESC, p.payment_id DESC LIMIT 6`);

  const billed = Number(k.billed), collected = Number(k.collected);
  const expensesAll = Number(totals.expenses), salariesAll = Number(totals.salaries);
  return out({
    kpis: {
      billed, collected, outstanding: Number(k.outstanding), overdue: Number(k.overdue),
      overdue_invoices: Number(k.overdue_invoices), overdue_students: Number(k.overdue_students), invoices: Number(k.invoices),
      collection_rate: billed > 0 ? round1(collected * 100 / billed) : null,
      collected_this_month: Number(month.collected), billed_this_month: Number(month.billed),
      expenses_this_month: Number(month.expenses), salaries_this_month: Number(month.salaries),
      net_this_month: money2(Number(month.collected) - Number(month.expenses) - Number(month.salaries)),
      expenses_total: expensesAll, salaries_paid_total: salariesAll, salaries_pending: Number(totals.salaries_pending),
      net_total: money2(collected - expensesAll - salariesAll), discounts: Number(totals.discounts), voided: Number(totals.voided),
    },
    months, monthly, by_fee_type: byFee, by_method: byMethod, by_class: byClass, statuses, aging: [
      { label: "1-30 days", total: Number(aging.d30) }, { label: "31-60 days", total: Number(aging.d60) },
      { label: "61-90 days", total: Number(aging.d90) }, { label: "Over 90 days", total: Number(aging.d90plus) },
    ],
    top_debtors: debtors, expenses_by_category: expCat, recent_payments: recent,
  });
});
