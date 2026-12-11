-- Wahiba Help Academy - FINANCE TEST DATA (optional). Run AFTER seed.sql and the finance migration.
-- Creates fee types, invoices for every student (paid / partly paid / overdue / upcoming), payments with receipts,
-- 6 months of expenses and teacher salaries. Dates are relative to the day you run it.
SET timezone TO 'Africa/Algiers';

INSERT INTO fee_types (name, description, default_amount) VALUES
('Registration',      'Yearly registration fee',                  15000),
('Tuition - Term 1',  'School fees for the first term',          120000),
('Tuition - Term 2',  'School fees for the second term',         120000),
('Tuition - Term 3',  'School fees for the third term',          120000),
('Books & materials', 'Textbooks and stationery pack',           20000),
('School transport',  'Bus service for one term',                24000);

UPDATE teachers SET monthly_salary = 60000 + (teacher_id % 4) * 5000;

-- ---------- invoices (one row per student per fee) ----------
INSERT INTO invoices (invoice_number, student_id, academic_year_id, fee_type_id, description, amount, discount, issue_date, due_date, created_by)
SELECT 'INV-' || to_char(CURRENT_DATE, 'YYYY') || '-' || lpad((row_number() OVER (ORDER BY f.ord, s.student_id))::text, 4, '0'),
       s.student_id,
       (SELECT academic_year_id FROM academic_years WHERE status = 'Active' ORDER BY start_date DESC LIMIT 1),
       ft.fee_type_id, f.descr, ft.default_amount,
       CASE WHEN f.ord = 2 AND s.student_id % 5 = 0 THEN 10000 ELSE 0 END,        -- sibling discount for some
       CURRENT_DATE - f.issued, CURRENT_DATE - f.issued + f.days, 1
FROM students s
JOIN (VALUES (1, 'Registration',     'Registration 2026-2027',   95, 10),
             (2, 'Tuition - Term 1', 'Tuition - Term 1',         60, 45),
             (3, 'Books & materials','Books & materials pack',   60, 30),
             (4, 'Tuition - Term 2', 'Tuition - Term 2',          5, 35)) AS f(ord, fee, descr, issued, days) ON true
JOIN fee_types ft ON ft.name = f.fee
WHERE NOT (f.ord = 3 AND s.class_id IS NULL);

-- ---------- payments ----------
INSERT INTO payments (receipt_number, invoice_id, student_id, amount, method, paid_on, reference, recorded_by)
SELECT 'RCT-' || to_char(CURRENT_DATE, 'YYYY') || '-' || lpad((row_number() OVER (ORDER BY i.invoice_id))::text, 4, '0'),
       i.invoice_id, i.student_id,
       CASE WHEN ft.name = 'Tuition - Term 1' AND i.student_id % 4 = 1 THEN round((i.amount - i.discount) / 2, 2) ELSE i.amount - i.discount END,
       (ARRAY['Cash', 'CCP', 'Bank transfer', 'BaridiMob'])[1 + (i.student_id % 4)],
       LEAST(CURRENT_DATE, i.issue_date + 3 + (i.student_id % 6)),
       CASE WHEN i.student_id % 4 = 1 THEN 'REF-' || (1000 + i.invoice_id) END, 1
FROM invoices i JOIN fee_types ft ON ft.fee_type_id = i.fee_type_id
WHERE (ft.name = 'Registration')
   OR (ft.name = 'Tuition - Term 1' AND i.student_id % 4 <> 0)      -- student % 4 = 0 has not paid term 1 (overdue)
   OR (ft.name = 'Books & materials' AND i.student_id % 3 = 0)
   OR (ft.name = 'Tuition - Term 2' AND i.student_id % 6 = 0);

-- ---------- expenses: 6 months ----------
INSERT INTO expenses (category, description, amount, expense_date, reference, recorded_by)
SELECT e.category, e.descr || ' - ' || to_char(CURRENT_DATE - n * 30, 'Mon YYYY'), e.amount + (n * 700), CURRENT_DATE - 4 - n * 30 - e.shift, e.ref, 1
FROM generate_series(0, 5) n
CROSS JOIN (VALUES ('Rent',        'Building rent',          120000, 0, 'LEASE-A1'),
                   ('Utilities',   'Electricity and water',   21000, 3, NULL),
                   ('Supplies',    'Office and teaching supplies', 14000, 6, NULL),
                   ('Maintenance', 'Repairs and cleaning',     9000, 9, NULL)) AS e(category, descr, amount, shift, ref);

-- ---------- teacher salaries: 3 paid months + this month pending ----------
INSERT INTO salary_payments (slip_number, teacher_id, period, base_amount, bonus, deductions, status, method, paid_on, reference, recorded_by)
SELECT 'SAL-' || to_char(CURRENT_DATE, 'YYYY') || '-' || lpad((row_number() OVER (ORDER BY n DESC, t.teacher_id))::text, 4, '0'),
       t.teacher_id,
       (date_trunc('month', CURRENT_DATE) - (n * INTERVAL '1 month'))::date,
       t.monthly_salary,
       CASE WHEN t.teacher_id % 3 = 0 AND n = 2 THEN 5000 ELSE 0 END,
       CASE WHEN t.teacher_id % 5 = 0 AND n = 1 THEN 2000 ELSE 0 END,
       CASE WHEN n = 0 THEN 'Pending' ELSE 'Paid' END,
       CASE WHEN n = 0 THEN NULL ELSE (ARRAY['Bank transfer', 'CCP'])[1 + (t.teacher_id % 2)] END,
       CASE WHEN n = 0 THEN NULL ELSE LEAST(CURRENT_DATE, (date_trunc('month', CURRENT_DATE) - (n * INTERVAL '1 month'))::date + 27) END,
       NULL, 1
FROM teachers t CROSS JOIN generate_series(0, 3) n;

-- A few notifications so the bell shows finance activity
INSERT INTO notifications (user_id, title, message, type, is_read)
SELECT p.user_id, 'Payment reminder', 'Tuition - Term 1 is overdue for ' || su.full_name || '. Please settle it as soon as possible.', 'Payment Reminder', false
FROM invoices i JOIN students s ON s.student_id = i.student_id JOIN users su ON su.user_id = s.user_id
JOIN student_parents sp ON sp.student_id = s.student_id JOIN parents p ON p.parent_id = sp.parent_id
WHERE i.description = 'Tuition - Term 1' AND i.student_id % 4 = 0;
