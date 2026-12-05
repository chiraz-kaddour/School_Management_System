-- Wahiba Help Academy - TEST DATA (run AFTER 01_schema.sql, on the same database)
-- Safe to run once on an empty database. Dates are relative to the day you import this file.
--
-- TEST LOGINS (login with the code OR the email):
--   Admin    ADM-2026-0001   director@wahiba-academy.dz            password: Admin@12345
--   Teacher  TCH-2026-0001   a.dali@wahiba-academy.dz              password: Teacher@123   (TCH-2026-0001 .. 0007)
--   Parent   PAR-2026-0001   parent.karim.mansouri@wahiba-academy.dz  password: Parent@123   (PAR-2026-0001 .. 0010)
--   Student  STU-2026-0001   yasmine.mansouri@wahiba-academy.dz    password: Student@123   (STU-2026-0001 .. 0012)
-- PAR-2026-0001 (Karim Mansouri) has TWO children (Yasmine & Ines) to test the child selector.
-- STU-2026-0012 (Yacine Rahmani) has no class and no parent yet (to test assigning them).
-- These are test accounts only: delete them (or change passwords) before real use.

USE wahiba_help_academy;

-- ===== USERS =====
INSERT INTO users (user_id, role_id, full_name, email, login_code, password_hash, must_change_password, phone, status) VALUES
(1, (SELECT role_id FROM roles WHERE role_name='Admin'), 'Mme Wahiba Director', 'director@wahiba-academy.dz', 'ADM-2026-0001', '$2y$10$nRwEHKsFZCJ1zGcJ0FNaFu8YW7OvDIH6jfiylzRK4KZgTl6bQZ5lq', 0, '+213 550 10 20 30', 'Active'),
(2, (SELECT role_id FROM roles WHERE role_name='Admin'), 'Samir Benomar', 's.benomar@wahiba-academy.dz', 'ADM-2026-0002', '$2y$10$nRwEHKsFZCJ1zGcJ0FNaFu8YW7OvDIH6jfiylzRK4KZgTl6bQZ5lq', 0, '+213 551 22 33 44', 'Active'),
(3, (SELECT role_id FROM roles WHERE role_name='Teacher'), 'Amine Dali', 'a.dali@wahiba-academy.dz', 'TCH-2026-0001', '$2y$10$btuOWDIPdYxB484v9WxJ8Oj6kYnncEfwVd28yp/gSNWV4owglyEOm', 0, '+213 552 33 44 55', 'Active'),
(4, (SELECT role_id FROM roles WHERE role_name='Teacher'), 'Karim Benali', 'k.benali@wahiba-academy.dz', 'TCH-2026-0002', '$2y$10$btuOWDIPdYxB484v9WxJ8Oj6kYnncEfwVd28yp/gSNWV4owglyEOm', 0, '+213 552 11 22 33', 'Active'),
(5, (SELECT role_id FROM roles WHERE role_name='Teacher'), 'Salma Kaci', 's.kaci@wahiba-academy.dz', 'TCH-2026-0003', '$2y$10$btuOWDIPdYxB484v9WxJ8Oj6kYnncEfwVd28yp/gSNWV4owglyEOm', 0, '+213 553 44 55 66', 'Active'),
(6, (SELECT role_id FROM roles WHERE role_name='Teacher'), 'Nadia Ferhat', 'n.ferhat@wahiba-academy.dz', 'TCH-2026-0004', '$2y$10$btuOWDIPdYxB484v9WxJ8Oj6kYnncEfwVd28yp/gSNWV4owglyEOm', 0, '+213 554 55 66 77', 'Active'),
(7, (SELECT role_id FROM roles WHERE role_name='Teacher'), 'Rym Haddadi', 'r.haddadi@wahiba-academy.dz', 'TCH-2026-0005', '$2y$10$btuOWDIPdYxB484v9WxJ8Oj6kYnncEfwVd28yp/gSNWV4owglyEOm', 0, '+213 555 66 77 88', 'Active'),
(8, (SELECT role_id FROM roles WHERE role_name='Teacher'), 'Mourad Saadi', 'm.saadi@wahiba-academy.dz', 'TCH-2026-0006', '$2y$10$btuOWDIPdYxB484v9WxJ8Oj6kYnncEfwVd28yp/gSNWV4owglyEOm', 0, '+213 556 77 88 99', 'Active'),
(9, (SELECT role_id FROM roles WHERE role_name='Teacher'), 'Tariq Ziani', 't.ziani@wahiba-academy.dz', 'TCH-2026-0007', '$2y$10$btuOWDIPdYxB484v9WxJ8Oj6kYnncEfwVd28yp/gSNWV4owglyEOm', 0, '+213 557 88 99 00', 'Active'),
(10, (SELECT role_id FROM roles WHERE role_name='Parent'), 'Karim Mansouri', 'parent.karim.mansouri@wahiba-academy.dz', 'PAR-2026-0001', '$2y$10$C07/Y58hSC8nHdsDzPruzeLpGG6B01Xjd6mzIWrS2UMI4AZ8omV4u', 0, '+213 661 00 01 01', 'Active'),
(11, (SELECT role_id FROM roles WHERE role_name='Parent'), 'Fatima Belkacem', 'parent.fatima.belkacem@wahiba-academy.dz', 'PAR-2026-0002', '$2y$10$C07/Y58hSC8nHdsDzPruzeLpGG6B01Xjd6mzIWrS2UMI4AZ8omV4u', 0, '+213 662 00 02 02', 'Active'),
(12, (SELECT role_id FROM roles WHERE role_name='Parent'), 'Nabil Bouzid', 'parent.nabil.bouzid@wahiba-academy.dz', 'PAR-2026-0003', '$2y$10$C07/Y58hSC8nHdsDzPruzeLpGG6B01Xjd6mzIWrS2UMI4AZ8omV4u', 0, '+213 663 00 03 03', 'Active'),
(13, (SELECT role_id FROM roles WHERE role_name='Parent'), 'Amel Haddad', 'parent.amel.haddad@wahiba-academy.dz', 'PAR-2026-0004', '$2y$10$C07/Y58hSC8nHdsDzPruzeLpGG6B01Xjd6mzIWrS2UMI4AZ8omV4u', 0, '+213 664 00 04 04', 'Active'),
(14, (SELECT role_id FROM roles WHERE role_name='Parent'), 'Hamid Toumi', 'parent.hamid.toumi@wahiba-academy.dz', 'PAR-2026-0005', '$2y$10$C07/Y58hSC8nHdsDzPruzeLpGG6B01Xjd6mzIWrS2UMI4AZ8omV4u', 0, '+213 665 00 05 05', 'Active'),
(15, (SELECT role_id FROM roles WHERE role_name='Parent'), 'Soraya Zerrouki', 'parent.soraya.zerrouki@wahiba-academy.dz', 'PAR-2026-0006', '$2y$10$C07/Y58hSC8nHdsDzPruzeLpGG6B01Xjd6mzIWrS2UMI4AZ8omV4u', 0, '+213 666 00 06 06', 'Active'),
(16, (SELECT role_id FROM roles WHERE role_name='Parent'), 'Said Benmahmoud', 'parent.said.benmahmoud@wahiba-academy.dz', 'PAR-2026-0007', '$2y$10$C07/Y58hSC8nHdsDzPruzeLpGG6B01Xjd6mzIWrS2UMI4AZ8omV4u', 0, '+213 667 00 07 07', 'Active'),
(17, (SELECT role_id FROM roles WHERE role_name='Parent'), 'Houria Khelifi', 'parent.houria.khelifi@wahiba-academy.dz', 'PAR-2026-0008', '$2y$10$C07/Y58hSC8nHdsDzPruzeLpGG6B01Xjd6mzIWrS2UMI4AZ8omV4u', 0, '+213 668 00 08 08', 'Active'),
(18, (SELECT role_id FROM roles WHERE role_name='Parent'), 'Lyes Boudjema', 'parent.lyes.boudjema@wahiba-academy.dz', 'PAR-2026-0009', '$2y$10$C07/Y58hSC8nHdsDzPruzeLpGG6B01Xjd6mzIWrS2UMI4AZ8omV4u', 0, '+213 669 00 09 09', 'Active'),
(19, (SELECT role_id FROM roles WHERE role_name='Parent'), 'Leila Bensalah', 'parent.leila.bensalah@wahiba-academy.dz', 'PAR-2026-0010', '$2y$10$C07/Y58hSC8nHdsDzPruzeLpGG6B01Xjd6mzIWrS2UMI4AZ8omV4u', 0, '+213 6610 00 10 10', 'Active'),
(20, (SELECT role_id FROM roles WHERE role_name='Student'), 'Yasmine Mansouri', 'yasmine.mansouri@wahiba-academy.dz', 'STU-2026-0001', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 771 10 01 01', 'Active'),
(21, (SELECT role_id FROM roles WHERE role_name='Student'), 'Adam Belkacem', 'adam.belkacem@wahiba-academy.dz', 'STU-2026-0002', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 772 10 02 02', 'Active'),
(22, (SELECT role_id FROM roles WHERE role_name='Student'), 'Sarah Bouzid', 'sarah.bouzid@wahiba-academy.dz', 'STU-2026-0003', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 773 10 03 03', 'Active'),
(23, (SELECT role_id FROM roles WHERE role_name='Student'), 'Rayan Haddad', 'rayan.haddad@wahiba-academy.dz', 'STU-2026-0004', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 774 10 04 04', 'Active'),
(24, (SELECT role_id FROM roles WHERE role_name='Student'), 'Lina Toumi', 'lina.toumi@wahiba-academy.dz', 'STU-2026-0005', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 775 10 05 05', 'Active'),
(25, (SELECT role_id FROM roles WHERE role_name='Student'), 'Mehdi Zerrouki', 'mehdi.zerrouki@wahiba-academy.dz', 'STU-2026-0006', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 776 10 06 06', 'Active'),
(26, (SELECT role_id FROM roles WHERE role_name='Student'), 'Ines Mansouri', 'ines.mansouri@wahiba-academy.dz', 'STU-2026-0007', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 777 10 07 07', 'Active'),
(27, (SELECT role_id FROM roles WHERE role_name='Student'), 'Walid Benmahmoud', 'walid.benmahmoud@wahiba-academy.dz', 'STU-2026-0008', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 778 10 08 08', 'Active'),
(28, (SELECT role_id FROM roles WHERE role_name='Student'), 'Meriem Khelifi', 'meriem.khelifi@wahiba-academy.dz', 'STU-2026-0009', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 779 10 09 09', 'Active'),
(29, (SELECT role_id FROM roles WHERE role_name='Student'), 'Anis Boudjema', 'anis.boudjema@wahiba-academy.dz', 'STU-2026-0010', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 770 10 10 10', 'Active'),
(30, (SELECT role_id FROM roles WHERE role_name='Student'), 'Amira Bensalah', 'amira.bensalah@wahiba-academy.dz', 'STU-2026-0011', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 771 10 11 11', 'Active'),
(31, (SELECT role_id FROM roles WHERE role_name='Student'), 'Yacine Rahmani', 'yacine.rahmani@wahiba-academy.dz', 'STU-2026-0012', '$2y$10$5tgPV.p5IoDuT30STcEMO.YN2auMHY7xkoY6NOybeLM4gEm9Bj4lG', 0, '+213 772 10 12 12', 'Active');

-- ===== ACADEMIC YEARS =====
INSERT INTO academic_years (academic_year_id, year_name, start_date, end_date, status) VALUES
(1, '2025-2026', '2025-09-07', '2026-06-25', 'Completed'),
(2, '2026-2027', '2026-09-06', '2027-06-24', 'Active');

-- ===== CLASSES =====
INSERT INTO classes (class_id, class_name, grade_level, section, capacity, room_number) VALUES
(1, '1AM-A', '1AM', 'A', 30, 'R101'),
(2, '2AM-A', '2AM', 'A', 30, 'R102'),
(3, '3AM-A', '3AM', 'A', 30, 'R201'),
(4, '4AM-A', '4AM', 'A', 30, 'R204'),
(5, '1AS-A', '1AS', 'A', 32, 'R301');

-- ===== SUBJECTS =====
INSERT INTO subjects (subject_id, subject_name, subject_code, description) VALUES
(1, 'Arabic Language', 'ARB', NULL),
(2, 'Mathematics', 'MTH', NULL),
(3, 'French Language', 'FRA', NULL),
(4, 'English Language', 'ENG', NULL),
(5, 'Natural Sciences', 'SNV', NULL),
(6, 'Physics & Technology', 'PHY', NULL),
(7, 'History & Geography', 'HGE', NULL),
(8, 'Islamic Education', 'ISL', NULL),
(9, 'Civic Education', 'CIV', NULL);

-- ===== TEACHERS / PARENTS / STUDENTS =====
INSERT INTO teachers (teacher_id, user_id, employee_number, hire_date) VALUES
(1, 3, 'TCH-2026-0001', '2019-09-01'),
(2, 4, 'TCH-2026-0002', '2018-09-01'),
(3, 5, 'TCH-2026-0003', '2020-09-01'),
(4, 6, 'TCH-2026-0004', '2021-09-01'),
(5, 7, 'TCH-2026-0005', '2017-09-01'),
(6, 8, 'TCH-2026-0006', '2016-09-01'),
(7, 9, 'TCH-2026-0007', '2022-09-01');

INSERT INTO parents (parent_id, user_id, occupation) VALUES
(1, 10, 'Engineer'),
(2, 11, 'Pharmacist'),
(3, 12, 'Accountant'),
(4, 13, 'Teacher'),
(5, 14, 'Shop owner'),
(6, 15, 'Nurse'),
(7, 16, 'Driver'),
(8, 17, 'Civil servant'),
(9, 18, 'Architect'),
(10, 19, 'Lawyer');

INSERT INTO students (student_id, user_id, student_number, class_id, enrollment_date) VALUES
(1, 20, 'STU-2026-0001', 4, '2026-09-06'),
(2, 21, 'STU-2026-0002', 4, '2026-09-06'),
(3, 22, 'STU-2026-0003', 4, '2026-09-06'),
(4, 23, 'STU-2026-0004', 4, '2026-09-06'),
(5, 24, 'STU-2026-0005', 3, '2026-09-06'),
(6, 25, 'STU-2026-0006', 3, '2026-09-06'),
(7, 26, 'STU-2026-0007', 3, '2026-09-06'),
(8, 27, 'STU-2026-0008', 3, '2026-09-06'),
(9, 28, 'STU-2026-0009', 1, '2026-09-06'),
(10, 29, 'STU-2026-0010', 1, '2026-09-06'),
(11, 30, 'STU-2026-0011', 1, '2026-09-06'),
(12, 31, 'STU-2026-0012', NULL, '2026-09-06');

INSERT INTO student_parents (student_id, parent_id, relationship) VALUES
(1, 1, 'Father'),
(2, 2, 'Mother'),
(3, 3, 'Father'),
(4, 4, 'Mother'),
(5, 5, 'Father'),
(6, 6, 'Mother'),
(7, 1, 'Father'),
(8, 7, 'Father'),
(9, 8, 'Mother'),
(10, 9, 'Father'),
(11, 10, 'Mother');

INSERT INTO enrollments (student_id, academic_year_id, class_id, enrollment_date, status) VALUES
(1, 2, 4, '2026-09-06', 'Active'),
(2, 2, 4, '2026-09-06', 'Active'),
(3, 2, 4, '2026-09-06', 'Active'),
(4, 2, 4, '2026-09-06', 'Active'),
(5, 2, 3, '2026-09-06', 'Active'),
(6, 2, 3, '2026-09-06', 'Active'),
(7, 2, 3, '2026-09-06', 'Active'),
(8, 2, 3, '2026-09-06', 'Active'),
(9, 2, 1, '2026-09-06', 'Active'),
(10, 2, 1, '2026-09-06', 'Active'),
(11, 2, 1, '2026-09-06', 'Active');

-- ===== CLASS SUBJECTS (which teacher teaches which subject in which class) =====
INSERT INTO class_subjects (class_subject_id, class_id, subject_id, teacher_id) VALUES
(1, 4, 1, 3),
(2, 4, 2, 1),
(3, 4, 3, 5),
(4, 4, 4, 4),
(5, 4, 5, 7),
(6, 4, 6, 2),
(7, 4, 7, 6),
(8, 4, 8, 3),
(9, 4, 9, 6),
(10, 3, 1, 3),
(11, 3, 2, 1),
(12, 3, 3, 5),
(13, 3, 4, 4),
(14, 3, 5, 7),
(15, 3, 6, 2),
(16, 3, 7, 6),
(17, 3, 8, 3),
(18, 3, 9, 6),
(19, 1, 1, 3),
(20, 1, 2, 1),
(21, 1, 3, 5),
(22, 1, 4, 4),
(23, 1, 5, 7),
(24, 1, 6, 2),
(25, 1, 7, 6),
(26, 1, 8, 3),
(27, 1, 9, 6);

-- ===== TIMETABLES (Sunday-Thursday, 08:00-16:00, no teacher/class/room clashes) for 4AM-A, 3AM-A, 1AM-A =====
INSERT INTO timetables (class_subject_id, day_of_week, start_time, end_time, room_number) VALUES
(19, 'Sunday', '08:00:00', '09:00:00', 'R101'),
(21, 'Sunday', '09:00:00', '10:00:00', 'R101'),
(20, 'Sunday', '10:00:00', '11:00:00', 'R101'),
(22, 'Sunday', '11:00:00', '12:00:00', 'R101'),
(25, 'Sunday', '13:00:00', '14:00:00', 'R101'),
(24, 'Sunday', '14:00:00', '15:00:00', 'Lab 1'),
(21, 'Monday', '08:00:00', '09:00:00', 'R101'),
(19, 'Monday', '09:00:00', '10:00:00', 'R101'),
(20, 'Monday', '10:00:00', '11:00:00', 'R101'),
(23, 'Monday', '11:00:00', '12:00:00', 'Lab 2'),
(24, 'Monday', '13:00:00', '14:00:00', 'Lab 1'),
(27, 'Monday', '15:00:00', '16:00:00', 'R101'),
(23, 'Tuesday', '08:00:00', '09:00:00', 'Lab 2'),
(20, 'Tuesday', '09:00:00', '10:00:00', 'R101'),
(19, 'Tuesday', '10:00:00', '11:00:00', 'R101'),
(22, 'Tuesday', '11:00:00', '12:00:00', 'R101'),
(25, 'Tuesday', '14:00:00', '15:00:00', 'R101'),
(19, 'Wednesday', '08:00:00', '09:00:00', 'R101'),
(21, 'Wednesday', '09:00:00', '10:00:00', 'R101'),
(20, 'Wednesday', '10:00:00', '11:00:00', 'R101'),
(24, 'Wednesday', '11:00:00', '12:00:00', 'Lab 1'),
(26, 'Wednesday', '13:00:00', '14:00:00', 'R101'),
(23, 'Wednesday', '14:00:00', '15:00:00', 'Lab 2'),
(21, 'Thursday', '08:00:00', '09:00:00', 'R101'),
(22, 'Thursday', '09:00:00', '10:00:00', 'R101'),
(20, 'Thursday', '10:00:00', '11:00:00', 'R101'),
(19, 'Thursday', '11:00:00', '12:00:00', 'R101'),
(25, 'Thursday', '13:00:00', '14:00:00', 'R101'),
(26, 'Thursday', '14:00:00', '15:00:00', 'R101'),
(12, 'Sunday', '08:00:00', '09:00:00', 'R201'),
(11, 'Sunday', '09:00:00', '10:00:00', 'R201'),
(10, 'Sunday', '10:00:00', '11:00:00', 'R201'),
(14, 'Sunday', '11:00:00', '12:00:00', 'Lab 2'),
(15, 'Sunday', '13:00:00', '14:00:00', 'Lab 1'),
(17, 'Sunday', '14:00:00', '15:00:00', 'R201'),
(10, 'Monday', '08:00:00', '09:00:00', 'R201'),
(11, 'Monday', '09:00:00', '10:00:00', 'R201'),
(18, 'Monday', '10:00:00', '11:00:00', 'R201'),
(13, 'Monday', '11:00:00', '12:00:00', 'R201'),
(14, 'Monday', '13:00:00', '14:00:00', 'Lab 2'),
(16, 'Monday', '14:00:00', '15:00:00', 'R201'),
(11, 'Tuesday', '08:00:00', '09:00:00', 'R201'),
(10, 'Tuesday', '09:00:00', '10:00:00', 'R201'),
(12, 'Tuesday', '10:00:00', '11:00:00', 'R201'),
(15, 'Tuesday', '11:00:00', '12:00:00', 'Lab 1'),
(16, 'Tuesday', '13:00:00', '14:00:00', 'R201'),
(14, 'Tuesday', '14:00:00', '15:00:00', 'Lab 2'),
(11, 'Wednesday', '08:00:00', '09:00:00', 'R201'),
(10, 'Wednesday', '09:00:00', '10:00:00', 'R201'),
(12, 'Wednesday', '10:00:00', '11:00:00', 'R201'),
(17, 'Wednesday', '11:00:00', '12:00:00', 'R201'),
(13, 'Wednesday', '13:00:00', '14:00:00', 'R201'),
(16, 'Wednesday', '15:00:00', '16:00:00', 'R201'),
(10, 'Thursday', '08:00:00', '09:00:00', 'R201'),
(11, 'Thursday', '09:00:00', '10:00:00', 'R201'),
(15, 'Thursday', '10:00:00', '11:00:00', 'Lab 1'),
(12, 'Thursday', '11:00:00', '12:00:00', 'R201'),
(13, 'Thursday', '13:00:00', '14:00:00', 'R201'),
(2, 'Sunday', '08:00:00', '09:00:00', 'R204'),
(1, 'Sunday', '09:00:00', '10:00:00', 'R204'),
(6, 'Sunday', '10:00:00', '11:00:00', 'Lab 1'),
(8, 'Sunday', '11:00:00', '12:00:00', 'R204'),
(5, 'Sunday', '13:00:00', '14:00:00', 'Lab 2'),
(4, 'Sunday', '14:00:00', '15:00:00', 'R204'),
(2, 'Monday', '08:00:00', '09:00:00', 'R204'),
(3, 'Monday', '09:00:00', '10:00:00', 'R204'),
(1, 'Monday', '10:00:00', '11:00:00', 'R204'),
(6, 'Monday', '11:00:00', '12:00:00', 'Lab 1'),
(4, 'Monday', '13:00:00', '14:00:00', 'R204'),
(1, 'Tuesday', '08:00:00', '09:00:00', 'R204'),
(3, 'Tuesday', '09:00:00', '10:00:00', 'R204'),
(2, 'Tuesday', '10:00:00', '11:00:00', 'R204'),
(7, 'Tuesday', '11:00:00', '12:00:00', 'R204'),
(5, 'Tuesday', '13:00:00', '14:00:00', 'Lab 2'),
(6, 'Tuesday', '14:00:00', '15:00:00', 'Lab 1'),
(3, 'Wednesday', '08:00:00', '09:00:00', 'R204'),
(2, 'Wednesday', '09:00:00', '10:00:00', 'R204'),
(1, 'Wednesday', '10:00:00', '11:00:00', 'R204'),
(5, 'Wednesday', '11:00:00', '12:00:00', 'Lab 2'),
(9, 'Wednesday', '13:00:00', '14:00:00', 'R204'),
(7, 'Wednesday', '14:00:00', '15:00:00', 'R204'),
(2, 'Thursday', '08:00:00', '09:00:00', 'R204'),
(1, 'Thursday', '09:00:00', '10:00:00', 'R204'),
(3, 'Thursday', '10:00:00', '11:00:00', 'R204'),
(7, 'Thursday', '11:00:00', '12:00:00', 'R204'),
(8, 'Thursday', '13:00:00', '14:00:00', 'R204'),
(4, 'Thursday', '14:00:00', '15:00:00', 'R204');

-- ===== EXAMS =====
INSERT INTO exams (exam_id, class_subject_id, title, exam_date, duration_minutes, total_marks, description) VALUES
(1, 2, 'Mathematics - Test 1', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 20 DAY), '09:00:00'), 60, 20.00, 'Class 4AM-A'),
(2, 1, 'Arabic Language - Test 1', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 12 DAY), '09:00:00'), 60, 20.00, 'Class 4AM-A'),
(3, 3, 'French Language - Test 1', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 6 DAY), '09:00:00'), 45, 20.00, 'Class 4AM-A'),
(4, 2, 'Mathematics - Term 1 Exam', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 8 DAY), '09:00:00'), 120, 20.00, 'Class 4AM-A'),
(5, 11, 'Mathematics - Test 1', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 20 DAY), '09:00:00'), 60, 20.00, 'Class 3AM-A'),
(6, 10, 'Arabic Language - Test 1', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 12 DAY), '09:00:00'), 60, 20.00, 'Class 3AM-A'),
(7, 12, 'French Language - Test 1', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 6 DAY), '09:00:00'), 45, 20.00, 'Class 3AM-A'),
(8, 11, 'Mathematics - Term 1 Exam', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 8 DAY), '09:00:00'), 120, 20.00, 'Class 3AM-A'),
(9, 20, 'Mathematics - Test 1', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 20 DAY), '09:00:00'), 60, 20.00, 'Class 1AM-A'),
(10, 19, 'Arabic Language - Test 1', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 12 DAY), '09:00:00'), 60, 20.00, 'Class 1AM-A'),
(11, 21, 'French Language - Test 1', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 6 DAY), '09:00:00'), 45, 20.00, 'Class 1AM-A'),
(12, 20, 'Mathematics - Term 1 Exam', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 8 DAY), '09:00:00'), 120, 20.00, 'Class 1AM-A');

-- ===== GRADES (only for exams already taken) =====
INSERT INTO grades (exam_id, student_id, marks_obtained, remarks) VALUES
(1, 1, 15.25, 'Good effort.'),
(1, 2, 8.25, 'Needs more practice.'),
(1, 3, 11.25, NULL),
(1, 4, 10.50, NULL),
(2, 1, 16.50, 'Good effort.'),
(2, 2, 15.75, 'Good effort.'),
(2, 3, 18.25, 'Good effort.'),
(2, 4, 9.00, 'Needs more practice.'),
(3, 1, 12.75, NULL),
(3, 2, 8.25, 'Needs more practice.'),
(3, 3, 10.50, NULL),
(3, 4, 13.75, NULL),
(5, 5, 8.25, 'Needs more practice.'),
(5, 6, 10.25, NULL),
(5, 7, 15.50, 'Good effort.'),
(5, 8, 14.25, 'Good effort.'),
(6, 5, 10.50, NULL),
(6, 6, 14.75, 'Good effort.'),
(6, 7, 17.25, 'Good effort.'),
(6, 8, 8.00, 'Needs more practice.'),
(7, 5, 17.25, 'Good effort.'),
(7, 6, 16.00, 'Good effort.'),
(7, 7, 12.00, NULL),
(7, 8, 9.75, 'Needs more practice.'),
(9, 9, 19.00, 'Good effort.'),
(9, 10, 11.75, NULL),
(9, 11, 9.00, 'Needs more practice.'),
(10, 9, 9.00, 'Needs more practice.'),
(10, 10, 17.75, 'Good effort.'),
(10, 11, 15.00, 'Good effort.'),
(11, 9, 17.25, 'Good effort.'),
(11, 10, 16.50, 'Good effort.'),
(11, 11, 14.25, 'Good effort.');

-- ===== ASSIGNMENTS & SUBMISSIONS =====
INSERT INTO assignments (assignment_id, class_subject_id, title, description, assigned_date, due_date, total_marks, status) VALUES
(1, 2, 'Exercises: equations and inequalities', 'Solve exercises 1 to 6 on page 48 and show your steps.', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 7 DAY), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 3 DAY), '23:59:00'), 10.00, 'Published'),
(2, 1, 'Short essay: my school', 'Write a 12-line essay about your school.', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 7 DAY), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 5 DAY), '23:59:00'), 20.00, 'Published'),
(3, 3, 'Reading comprehension', 'Read the text and answer the questions.', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 7 DAY), '08:00:00'), TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 4 DAY), '23:59:00'), 10.00, 'Closed'),
(4, 11, 'Exercises: equations and inequalities', 'Solve exercises 1 to 6 on page 48 and show your steps.', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 7 DAY), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 3 DAY), '23:59:00'), 10.00, 'Published'),
(5, 10, 'Short essay: my school', 'Write a 12-line essay about your school.', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 7 DAY), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 5 DAY), '23:59:00'), 20.00, 'Published'),
(6, 12, 'Reading comprehension', 'Read the text and answer the questions.', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 7 DAY), '08:00:00'), TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 4 DAY), '23:59:00'), 10.00, 'Closed'),
(7, 20, 'Exercises: equations and inequalities', 'Solve exercises 1 to 6 on page 48 and show your steps.', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 7 DAY), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 3 DAY), '23:59:00'), 10.00, 'Published'),
(8, 19, 'Short essay: my school', 'Write a 12-line essay about your school.', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 7 DAY), '08:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 5 DAY), '23:59:00'), 20.00, 'Published'),
(9, 21, 'Reading comprehension', 'Read the text and answer the questions.', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 7 DAY), '08:00:00'), TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 4 DAY), '23:59:00'), 10.00, 'Closed');

INSERT INTO submissions (assignment_id, student_id, submission_text, submitted_at, status, feedback, grade) VALUES
(1, 1, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(1, 3, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(2, 1, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(2, 3, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(3, 1, 'Answers submitted on paper.', DATE_SUB(NOW(), INTERVAL 5 DAY), 'Graded', 'Well done.', 10.00),
(3, 2, 'Answers submitted on paper.', DATE_SUB(NOW(), INTERVAL 5 DAY), 'Graded', 'Well done.', 7.00),
(3, 3, 'Answers submitted on paper.', DATE_SUB(NOW(), INTERVAL 5 DAY), 'Graded', 'Well done.', 8.00),
(3, 4, 'Answers submitted on paper.', DATE_SUB(NOW(), INTERVAL 5 DAY), 'Graded', 'Well done.', 9.00),
(4, 5, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(4, 7, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(5, 5, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(5, 7, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(6, 5, 'Answers submitted on paper.', DATE_SUB(NOW(), INTERVAL 5 DAY), 'Graded', 'Well done.', 8.00),
(6, 6, 'Answers submitted on paper.', DATE_SUB(NOW(), INTERVAL 5 DAY), 'Graded', 'Well done.', 9.50),
(6, 7, 'Answers submitted on paper.', DATE_SUB(NOW(), INTERVAL 5 DAY), 'Graded', 'Well done.', 8.00),
(6, 8, 'Answers submitted on paper.', DATE_SUB(NOW(), INTERVAL 5 DAY), 'Graded', 'Well done.', 8.50),
(7, 9, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(7, 11, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(8, 9, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(8, 11, 'My answers are attached to this submission.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Submitted', NULL, NULL),
(9, 9, 'Answers submitted on paper.', DATE_SUB(NOW(), INTERVAL 5 DAY), 'Graded', 'Well done.', 5.00),
(9, 10, 'Answers submitted on paper.', DATE_SUB(NOW(), INTERVAL 5 DAY), 'Graded', 'Well done.', 6.00),
(9, 11, 'Answers submitted on paper.', DATE_SUB(NOW(), INTERVAL 5 DAY), 'Graded', 'Well done.', 6.50);

-- ===== ATTENDANCE (last 21 days, school days Sunday-Thursday only; today is left empty for roll-call testing) =====
INSERT INTO attendance (student_id, class_id, attendance_date, status, notes, recorded_by)
SELECT s.student_id, s.class_id, d.dt,
       CASE MOD(s.student_id * 7 + d.n * 3, 23)
            WHEN 0 THEN 'Absent' WHEN 1 THEN 'Late' WHEN 2 THEN 'Excused' ELSE 'Present' END,
       NULL, 3
FROM students s
JOIN (SELECT n, DATE_SUB(CURDATE(), INTERVAL n DAY) AS dt FROM (
      SELECT 1 AS n
      UNION ALL SELECT 2
      UNION ALL SELECT 3
      UNION ALL SELECT 4
      UNION ALL SELECT 5
      UNION ALL SELECT 6
      UNION ALL SELECT 7
      UNION ALL SELECT 8
      UNION ALL SELECT 9
      UNION ALL SELECT 10
      UNION ALL SELECT 11
      UNION ALL SELECT 12
      UNION ALL SELECT 13
      UNION ALL SELECT 14
      UNION ALL SELECT 15
      UNION ALL SELECT 16
      UNION ALL SELECT 17
      UNION ALL SELECT 18
      UNION ALL SELECT 19
      UNION ALL SELECT 20
      UNION ALL SELECT 21
) x) d
WHERE s.class_id IS NOT NULL AND DAYOFWEEK(d.dt) NOT IN (6, 7);

-- ===== ANNOUNCEMENTS, EVENTS, NOTIFICATIONS =====
INSERT INTO announcements (announcement_id, title, content, published_at, priority, status) VALUES
(1, 'Term 1 examination period', 'Term 1 exams run for two weeks from the date shown in each class timetable. Please review the Exams page.', DATE_SUB(NOW(), INTERVAL 3 DAY), 'High', 'Published'),
(2, 'Parent-teacher open day', 'Parents are welcome to meet the teachers next week from 09:00 to 15:00.', DATE_SUB(NOW(), INTERVAL 1 DAY), 'Normal', 'Published'),
(3, 'Winter uniform reminder', 'Students are reminded to wear the school jacket during the cold season.', DATE_SUB(NOW(), INTERVAL 6 DAY), 'Low', 'Published');
INSERT INTO announcement_recipients (announcement_id, user_id) SELECT 1, user_id FROM users;
INSERT INTO announcement_recipients (announcement_id, user_id) SELECT 2, user_id FROM users;
INSERT INTO announcement_recipients (announcement_id, user_id) SELECT 3, user_id FROM users;
INSERT INTO notifications (user_id, title, message, type, is_read)
SELECT user_id, 'Term 1 examination period', 'Term 1 exams run for two weeks from the date shown in each class timetable.', 'Announcement', 0 FROM users;
INSERT INTO notifications (user_id, title, message, type, is_read)
SELECT user_id, 'Parent-teacher open day', 'Parents are welcome to meet the teachers next week from 09:00 to 15:00.', 'Announcement', 0 FROM users;
INSERT INTO events (event_id, title, description, location, start_datetime, end_datetime, status) VALUES
(1, 'Parent-teacher open day', 'Meet the teachers and review your child progress.', 'Main hall', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 6 DAY), '09:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 6 DAY), '15:00:00'), 'Scheduled'),
(2, 'Science fair', 'Student science projects presentation.', 'Laboratories', TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 20 DAY), '10:00:00'), TIMESTAMP(DATE_ADD(CURDATE(), INTERVAL 20 DAY), '14:00:00'), 'Scheduled'),
(3, 'Autumn school trip', 'Visit to the Botanical Garden (Hamma).', 'Jardin d Essai, Algiers', TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 15 DAY), '08:30:00'), TIMESTAMP(DATE_SUB(CURDATE(), INTERVAL 15 DAY), '13:00:00'), 'Scheduled');
