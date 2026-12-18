export const ROLES = ["Director", "Admin", "Teacher", "Accountant", "School Secretary", "IT Admin", "Parent", "Student"];

export const ROLE_BACKGROUNDS = {
  Director: "linear-gradient(135deg, #6ee7b7 0%, #3b82f6 52%, #8b5cf6 100%)",
  Admin: "linear-gradient(135deg, #bae6fd 0%, #c7d2fe 52%, #ddd6fe 100%)",
  Teacher: "linear-gradient(135deg, #a7f3d0 0%, #99f6e4 52%, #bae6fd 100%)",
  Accountant: "linear-gradient(135deg, #fde68a 0%, #fed7aa 52%, #fecaca 100%)",
  "School Secretary": "linear-gradient(135deg, #fbcfe8 0%, #e9d5ff 52%, #c7d2fe 100%)",
  "IT Admin": "linear-gradient(135deg, #cbd5e1 0%, #94a3b8 52%, #93c5fd 100%)",
  Parent: "linear-gradient(135deg, #d9f99d 0%, #a7f3d0 52%, #99f6e4 100%)",
  Student: "linear-gradient(135deg, #fed7aa 0%, #fde68a 52%, #bae6fd 100%)",
};

export const LEVEL_OPTIONS = [
  "1AM (CEM)",
  "2AM (CEM)",
  "3AM (CEM)",
  "4AM (CEM)",
  "1AS (Lycée)",
  "2AS (Lycée)",
  "3AS (Lycée)",
];

export const TIMETABLE_SLOTS = [
  "08:00–09:00",
  "09:00–10:00",
  "10:00–11:00",
  "11:00–12:00",
  "12:00–13:00",
  "13:00–14:00",
  "14:00–15:00",
  "15:00–16:00",
];

export const DEFAULT_MODULE_PERMISSIONS = {
  Director: ["dashboard", "users", "students", "parents", "teachers", "academics", "attendance", "timetable", "finance", "communication", "reports", "settings"],
  Admin: ["dashboard", "users", "students", "parents", "teachers", "academics", "attendance", "timetable", "finance", "communication", "reports", "settings"],
  Teacher: ["dashboard", "students", "attendance", "timetable", "communication"],
  Accountant: ["dashboard", "finance", "reports", "communication"],
  "School Secretary": ["dashboard", "students", "parents", "teachers", "attendance", "communication"],
  "IT Admin": ["dashboard", "users", "settings", "reports"],
  Parent: ["portal"],
  Student: ["portal"],
};

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "students", label: "Students" },
  { id: "parents", label: "Parents" },
  { id: "teachers", label: "Teachers & Staff" },
  { id: "academics", label: "Academics" },
  { id: "attendance", label: "Attendance" },
  { id: "timetable", label: "Timetable" },
  { id: "finance", label: "Finance" },
  { id: "communication", label: "Communication" },
  { id: "reports", label: "Reports & Stats" },
  { id: "portal", label: "Parent & Student Portal" },
  { id: "users", label: "Users & Access" },
  { id: "settings", label: "Settings" },
];

export const INITIAL_USERS = [
  { id: "USR-001", name: "Mme Wahiba", email: "director@wahiba-academy.dz", role: "Director", phone: "+213 550 10 20 30", active: true, lastActive: "2 mins ago" },
  { id: "USR-002", name: "Samir Benomar", email: "s.benomar@wahiba-academy.dz", role: "Admin", phone: "+213 551 22 33 44", active: true, lastActive: "18 mins ago" },
  { id: "USR-003", name: "Prof. Amine Dali", email: "a.dali@wahiba-academy.dz", role: "Teacher", phone: "+213 552 33 44 55", active: true, lastActive: "1 hr ago" },
  { id: "USR-004", name: "Leila Meziane", email: "l.meziane@wahiba-academy.dz", role: "Accountant", phone: "+213 553 44 55 66", active: true, lastActive: "35 mins ago" },
  { id: "USR-005", name: "Khadija Mansour", email: "k.mansour@wahiba-academy.dz", role: "School Secretary", phone: "+213 554 55 66 77", active: true, lastActive: "3 hrs ago" },
  { id: "USR-006", name: "Omar Brahimi", email: "o.brahimi@wahiba-academy.dz", role: "IT Admin", phone: "+213 555 66 77 88", active: true, lastActive: "Yesterday" },
  { id: "USR-007", name: "Karim Mansouri", email: "parent.mansouri@wahiba-academy.dz", role: "Parent", phone: "+213 554 12 89 01", active: true, lastActive: "Today" },
  { id: "USR-008", name: "Yasmine Mansouri", email: "y.mansouri@wahiba-academy.dz", role: "Student", phone: "+213 554 12 89 01", active: true, lastActive: "Today" },
];

export const INITIAL_SESSIONS = [
  { id: "SES-901", user: "Mme Wahiba (Director)", device: "Chrome · Windows 11", ip: "192.168.1.14", started: "08:15 AM", current: true },
  { id: "SES-902", user: "Leila Meziane (Accountant)", device: "Edge · Windows 10", ip: "192.168.1.22", started: "08:40 AM", current: false },
  { id: "SES-903", user: "Prof. Amine Dali (Teacher)", device: "Safari · iPadOS", ip: "192.168.1.48", started: "09:05 AM", current: false },
];

export const INITIAL_AUDIT_LOG = [
  { id: "LOG-401", actor: "Mme Wahiba", action: "a mis à jour le tarif CEM (4AM-G1)", module: "Finances", time: "10:42" },
  { id: "LOG-402", actor: "Samir Benomar", action: "a transféré Rayan Haddad vers 2AM-G1", module: "Élèves", time: "09:50" },
  { id: "LOG-403", actor: "Leila Meziane", action: "a enregistré le paiement INV-2026-0891 (45 000 DZD)", module: "Finances", time: "09:15" },
  { id: "LOG-404", actor: "Prof. Amine Dali", action: "a saisi l'absence 4AM-G1 Mathématiques", module: "Présences", time: "08:45" },
];

export const INITIAL_STUDENTS = [
  { id: "STU-001", name: "Yasmine Mansouri", class: "4AM-G1", group: "G1", academicYear: "2026–2027", track: "CEM", phone: "+213 554 12 89 01", address: "Hydra, Algiers", attendance: "98.2%", status: "Active", health: "No known allergies. Mild myopia (glasses)." },
  { id: "STU-002", name: "Adam Belkacem", class: "4AM-G1", group: "G1", academicYear: "2026–2027", track: "CEM", phone: "+213 551 44 21 90", address: "Kouba, Algiers", attendance: "94.5%", status: "Active", health: "Asthma (inhaler kept with nurse)." },
  { id: "STU-003", name: "Lina Toumi", class: "3AM-G2", group: "G2", academicYear: "2026–2027", track: "CEM", phone: "+213 662 09 17 33", address: "El Biar, Algiers", attendance: "91.0%", status: "Active", health: "None reported." },
  { id: "STU-004", name: "Rayan Haddad", class: "2AM-G1", group: "G1", academicYear: "2026–2027", track: "CEM", phone: "+213 770 88 45 12", address: "Bir Mourad Rais", attendance: "86.4%", status: "Pending", health: "Peanut allergy (strict avoidance)." },
  { id: "STU-005", name: "Sarah Bouzid", class: "4AM-G2", group: "G2", academicYear: "2026–2027", track: "CEM", phone: "+213 558 31 04 77", address: "Bab Ezzouar", attendance: "99.1%", status: "Active", health: "None reported." },
  { id: "STU-006", name: "Mehdi Zerrouki", class: "3AM-G1", group: "G1", academicYear: "2026–2027", track: "CEM", phone: "+213 661 73 20 55", address: "Hussein Dey", attendance: "79.5%", status: "Overdue Fee", health: "None reported." },
  { id: "STU-007", name: "Ines Rahmani", class: "1AM-G1", group: "G1", academicYear: "2026–2027", track: "CEM", phone: "+213 550 19 66 84", address: "Cheraga, Algiers", attendance: "96.0%", status: "Active", health: "None reported." },
  { id: "STU-008", name: "Walid Benmahmoud", class: "1AS-G1", group: "G1", academicYear: "2026–2027", track: "Lycée", phone: "+213 552 84 11 20", address: "Dely Ibrahim, Algiers", attendance: "95.2%", status: "Active", health: "None reported." },
  { id: "STU-009", name: "Meriem Khelifi", class: "2AS-G2", group: "G2", academicYear: "2026–2027", track: "Lycée", phone: "+213 663 45 92 14", address: "Ben Aknoun, Algiers", attendance: "97.8%", status: "Active", health: "None reported." },
  { id: "STU-010", name: "Anis Boudjema", class: "3AS-G1", group: "G1", academicYear: "2026–2027", track: "Lycée", phone: "+213 771 30 68 95", address: "Hydra, Algiers", attendance: "93.4%", status: "Active", health: "None reported." },
];

export const INITIAL_TEACHERS = [
  { id: "TCH-001", name: "Prof. Amine Dali", email: "a.dali@wahiba-academy.dz", subject: "Mathématiques", classes: ["1AM-G1", "3AM-G1", "4AM-G1", "3AS-G1"], hoursPerWeek: 20, contract: "Permanent (CDI)", qualification: "Master in Applied Mathematics", status: "Active", attendance: "Present" },
  { id: "TCH-002", name: "Prof. Karim Benali", email: "k.benali@wahiba-academy.dz", subject: "Physiques", classes: ["2AM-G1", "3AM-G1", "4AM-G2", "2AS-G1"], hoursPerWeek: 18, contract: "Permanent (CDI)", qualification: "License in Physics", status: "Active", attendance: "Present" },
  { id: "TCH-003", name: "Prof. Salma Kaci", email: "s.kaci@wahiba-academy.dz", subject: "Langue arabe", classes: ["1AM-G1", "2AM-G1", "4AM-G1", "1AS-G1"], hoursPerWeek: 16, contract: "Permanent (CDI)", qualification: "CAPES Arabic Literature", status: "Active", attendance: "Present" },
  { id: "TCH-004", name: "Prof. Nadia Ferhat", email: "n.ferhat@wahiba-academy.dz", subject: "Langue anglaise", classes: ["2AM-G2", "3AM-G2", "4AM-G2", "2AS-G2", "3AS-G1"], hoursPerWeek: 18, contract: "Fixed-Term (CDD)", qualification: "Master in English Didactics", status: "Active", attendance: "Absent" },
  { id: "TCH-005", name: "Prof. Tariq Ziani", email: "t.ziani@wahiba-academy.dz", subject: "Sciences de la nature et de la vie (SNV)", classes: ["1AM-G1", "3AM-G2", "4AM-G1", "1AS-G1", "3AS-G1"], hoursPerWeek: 15, contract: "Permanent (CDI)", qualification: "Master in Biology", status: "Active", attendance: "Present" },
];

export const INITIAL_STAFF = [
  { id: "STF-201", name: "Leila Meziane", role: "Accountant / Finance Officer", contract: "Permanent (CDI)", qualification: "Master in Accounting & Finance", attendance: "Present" },
  { id: "STF-202", name: "Khadija Mansour", role: "School Secretary", contract: "Permanent (CDI)", qualification: "BTS Office Administration", attendance: "Present" },
  { id: "STF-203", name: "Omar Brahimi", role: "IT Administrator", contract: "Permanent (CDI)", qualification: "B.Sc. Computer Science", attendance: "Present" },
  { id: "STF-204", name: "Samir Benomar", role: "School Administrator", contract: "Permanent (CDI)", qualification: "Master in Educational Management", attendance: "Present" },
];

export const INITIAL_SUBJECTS = [
  // CEM
  { id: "SUB-01", name: "Langue arabe", coeff: 5, level: "CEM" },
  { id: "SUB-02", name: "Mathématiques", coeff: 4, level: "CEM" },
  { id: "SUB-03", name: "Langue française", coeff: 3, level: "CEM" },
  { id: "SUB-04", name: "Langue anglaise", coeff: 2, level: "CEM" },
  { id: "SUB-05", name: "Sciences de la nature et de la vie (SNV)", coeff: 2, level: "CEM" },
  { id: "SUB-06", name: "Physiques", coeff: 2, level: "CEM" },
  { id: "SUB-07", name: "Histoire et Géographie", coeff: 3, level: "CEM" },
  { id: "SUB-08", name: "Éducation islamique", coeff: 2, level: "CEM" },
  { id: "SUB-09", name: "Éducation civique", coeff: 1, level: "CEM" },
  // Lycée
  { id: "SUB-10", name: "Langue et littérature arabe", coeff: 5, level: "Lycée" },
  { id: "SUB-11", name: "Mathématiques (Lycée)", coeff: 5, level: "Lycée" },
  { id: "SUB-12", name: "Physiques (Lycée)", coeff: 4, level: "Lycée" },
  { id: "SUB-13", name: "Sciences de la nature et de la vie (SNV) (Lycée)", coeff: 4, level: "Lycée" },
  { id: "SUB-14", name: "Langue française (Lycée)", coeff: 3, level: "Lycée" },
  { id: "SUB-15", name: "Langue anglaise (Lycée)", coeff: 3, level: "Lycée" },
  { id: "SUB-16", name: "Histoire et Géographie (Lycée)", coeff: 3, level: "Lycée" },
  { id: "SUB-17", name: "Sciences islamiques", coeff: 2, level: "Lycée" },
  { id: "SUB-18", name: "Philosophie", coeff: 3, level: "Lycée" },
];

export const INITIAL_CLASSES = [
  { id: "CLS-1AM-G1", name: "1AM-G1", level: "1AM (CEM)", groups: ["G1"], studentsCount: 28 },
  { id: "CLS-1AM-G2", name: "1AM-G2", level: "1AM (CEM)", groups: ["G2"], studentsCount: 27 },
  { id: "CLS-2AM-G1", name: "2AM-G1", level: "2AM (CEM)", groups: ["G1"], studentsCount: 29 },
  { id: "CLS-2AM-G2", name: "2AM-G2", level: "2AM (CEM)", groups: ["G2"], studentsCount: 28 },
  { id: "CLS-3AM-G1", name: "3AM-G1", level: "3AM (CEM)", groups: ["G1"], studentsCount: 30 },
  { id: "CLS-3AM-G2", name: "3AM-G2", level: "3AM (CEM)", groups: ["G2"], studentsCount: 29 },
  { id: "CLS-4AM-G1", name: "4AM-G1", level: "4AM (CEM)", groups: ["G1"], studentsCount: 30 },
  { id: "CLS-4AM-G2", name: "4AM-G2", level: "4AM (CEM)", groups: ["G2"], studentsCount: 30 },
  { id: "CLS-1AS-G1", name: "1AS-G1", level: "1AS (Lycée)", groups: ["G1"], studentsCount: 32 },
  { id: "CLS-1AS-G2", name: "1AS-G2", level: "1AS (Lycée)", groups: ["G2"], studentsCount: 31 },
  { id: "CLS-2AS-G1", name: "2AS-G1", level: "2AS (Lycée)", groups: ["G1"], studentsCount: 29 },
  { id: "CLS-2AS-G2", name: "2AS-G2", level: "2AS (Lycée)", groups: ["G2"], studentsCount: 28 },
  { id: "CLS-3AS-G1", name: "3AS-G1", level: "3AS (Lycée)", groups: ["G1"], studentsCount: 34 },
  { id: "CLS-3AS-G2", name: "3AS-G2", level: "3AS (Lycée)", groups: ["G2"], studentsCount: 33 },
];

export const INITIAL_TIMETABLE = [
  // 4AM-A full 08:00–16:00 schedule
  { id: "TT-01", day: "Sunday", time: "08:00–09:00", class: "4AM-A", subject: "Mathematics", teacher: "Prof. Amine Dali", room: "R204" },
  { id: "TT-02", day: "Sunday", time: "09:00–10:00", class: "4AM-A", subject: "Mathematics", teacher: "Prof. Amine Dali", room: "R204" },
  { id: "TT-03", day: "Sunday", time: "10:00–11:00", class: "4AM-A", subject: "Physics & Technology", teacher: "Prof. Karim Benali", room: "Lab 1" },
  { id: "TT-04", day: "Sunday", time: "11:00–12:00", class: "4AM-A", subject: "Arabic Language", teacher: "Prof. Salma Kaci", room: "R204" },
  { id: "TT-05", day: "Sunday", time: "13:00–14:00", class: "4AM-A", subject: "French Language", teacher: "Prof. Rym Haddadi", room: "R204" },
  { id: "TT-06", day: "Sunday", time: "14:00–15:00", class: "4AM-A", subject: "History & Geography", teacher: "Prof. Mourad Saadi", room: "R204" },
  { id: "TT-07", day: "Sunday", time: "15:00–16:00", class: "4AM-A", subject: "English Language", teacher: "Prof. Nadia Ferhat", room: "R204" },

  { id: "TT-08", day: "Monday", time: "08:00–09:00", class: "4AM-A", subject: "Arabic Language", teacher: "Prof. Salma Kaci", room: "R204" },
  { id: "TT-09", day: "Monday", time: "09:00–10:00", class: "4AM-A", subject: "Arabic Language", teacher: "Prof. Salma Kaci", room: "R204" },
  { id: "TT-10", day: "Monday", time: "10:00–11:00", class: "4AM-A", subject: "Natural Sciences", teacher: "Prof. Tariq Ziani", room: "Lab 2" },
  { id: "TT-11", day: "Monday", time: "11:00–12:00", class: "4AM-A", subject: "Natural Sciences", teacher: "Prof. Tariq Ziani", room: "Lab 2" },
  { id: "TT-12", day: "Monday", time: "13:00–14:00", class: "4AM-A", subject: "Mathematics", teacher: "Prof. Amine Dali", room: "R204" },
  { id: "TT-13", day: "Monday", time: "14:00–15:00", class: "4AM-A", subject: "Physics & Technology", teacher: "Prof. Karim Benali", room: "Lab 1" },
  { id: "TT-14", day: "Monday", time: "15:00–16:00", class: "4AM-A", subject: "History & Geography", teacher: "Prof. Mourad Saadi", room: "R204" },

  { id: "TT-15", day: "Tuesday", time: "08:00–09:00", class: "4AM-A", subject: "French Language", teacher: "Prof. Rym Haddadi", room: "R204" },
  { id: "TT-16", day: "Tuesday", time: "09:00–10:00", class: "4AM-A", subject: "English Language", teacher: "Prof. Nadia Ferhat", room: "R204" },
  { id: "TT-17", day: "Tuesday", time: "10:00–11:00", class: "4AM-A", subject: "Mathematics", teacher: "Prof. Amine Dali", room: "R204" },
  { id: "TT-18", day: "Tuesday", time: "11:00–12:00", class: "4AM-A", subject: "Arabic Language", teacher: "Prof. Salma Kaci", room: "R204" },
  { id: "TT-19", day: "Tuesday", time: "13:00–14:00", class: "4AM-A", subject: "Natural Sciences", teacher: "Prof. Tariq Ziani", room: "Lab 2" },
  { id: "TT-20", day: "Tuesday", time: "14:00–15:00", class: "4AM-A", subject: "French Language", teacher: "Prof. Rym Haddadi", room: "R204" },
  { id: "TT-21", day: "Tuesday", time: "15:00–16:00", class: "4AM-A", subject: "Mathematics", teacher: "Prof. Amine Dali", room: "R204" },

  { id: "TT-22", day: "Wednesday", time: "08:00–09:00", class: "4AM-A", subject: "Mathematics", teacher: "Prof. Amine Dali", room: "R204" },
  { id: "TT-23", day: "Wednesday", time: "09:00–10:00", class: "4AM-A", subject: "Physics & Technology", teacher: "Prof. Karim Benali", room: "Lab 1" },
  { id: "TT-24", day: "Wednesday", time: "10:00–11:00", class: "4AM-A", subject: "Arabic Language", teacher: "Prof. Salma Kaci", room: "R204" },
  { id: "TT-25", day: "Wednesday", time: "11:00–12:00", class: "4AM-A", subject: "English Language", teacher: "Prof. Nadia Ferhat", room: "R204" },
  { id: "TT-26", day: "Wednesday", time: "13:00–14:00", class: "4AM-A", subject: "History & Geography", teacher: "Prof. Mourad Saadi", room: "R204" },
  { id: "TT-27", day: "Wednesday", time: "14:00–15:00", class: "4AM-A", subject: "Natural Sciences", teacher: "Prof. Tariq Ziani", room: "Lab 2" },
  { id: "TT-28", day: "Wednesday", time: "15:00–16:00", class: "4AM-A", subject: "French Language", teacher: "Prof. Rym Haddadi", room: "R204" },

  { id: "TT-29", day: "Thursday", time: "08:00–09:00", class: "4AM-A", subject: "History & Geography", teacher: "Prof. Mourad Saadi", room: "R204" },
  { id: "TT-30", day: "Thursday", time: "09:00–10:00", class: "4AM-A", subject: "Arabic Language", teacher: "Prof. Salma Kaci", room: "R204" },
  { id: "TT-31", day: "Thursday", time: "10:00–11:00", class: "4AM-A", subject: "Mathematics", teacher: "Prof. Amine Dali", room: "R204" },
  { id: "TT-32", day: "Thursday", time: "11:00–12:00", class: "4AM-A", subject: "English Language", teacher: "Prof. Nadia Ferhat", room: "R204" },
  { id: "TT-33", day: "Thursday", time: "13:00–14:00", class: "4AM-A", subject: "Physics & Technology", teacher: "Prof. Karim Benali", room: "Lab 1" },
  { id: "TT-34", day: "Thursday", time: "14:00–15:00", class: "4AM-A", subject: "Natural Sciences", teacher: "Prof. Tariq Ziani", room: "Lab 2" },
  { id: "TT-35", day: "Thursday", time: "15:00–16:00", class: "4AM-A", subject: "Arabic Language", teacher: "Prof. Salma Kaci", room: "R204" },

  // Sample 08:00–16:00 slots for Lycée & other CEM classes
  { id: "TT-36", day: "Sunday", time: "08:00–09:00", class: "1AM-A", subject: "Arabic Language", teacher: "Prof. Salma Kaci", room: "R101" },
  { id: "TT-37", day: "Sunday", time: "14:00–15:00", class: "1AM-A", subject: "Natural Sciences", teacher: "Prof. Tariq Ziani", room: "Lab 2" },
  { id: "TT-38", day: "Sunday", time: "08:00–09:00", class: "1AS-A", subject: "Arabic Language", teacher: "Prof. Salma Kaci", room: "R301" },
  { id: "TT-39", day: "Sunday", time: "15:00–16:00", class: "1AS-A", subject: "Natural Sciences", teacher: "Prof. Tariq Ziani", room: "Lab 2" },
  { id: "TT-40", day: "Monday", time: "08:00–09:00", class: "2AS-A", subject: "Physics & Technology", teacher: "Prof. Karim Benali", room: "Lab 1" },
  { id: "TT-41", day: "Monday", time: "14:00–15:00", class: "2AS-A", subject: "English Language", teacher: "Prof. Nadia Ferhat", room: "R302" },
  { id: "TT-42", day: "Tuesday", time: "08:00–09:00", class: "3AS-A", subject: "Mathematics", teacher: "Prof. Amine Dali", room: "R303" },
  { id: "TT-43", day: "Tuesday", time: "15:00–16:00", class: "3AS-A", subject: "Natural Sciences", teacher: "Prof. Tariq Ziani", room: "Lab 2" },
];

export const INITIAL_INVOICES = [
  { id: "INV-2026-0891", studentId: "STU-26-0412", student: "Yasmine Mansouri", class: "4AM-A", amount: 45000, paidAmount: 45000, installments: "3/3 Paid", date: "Paid Nov 15", status: "Paid" },
  { id: "INV-2026-0894", studentId: "STU-26-0430", student: "Mehdi Zerrouki", class: "3AM-A", amount: 42000, paidAmount: 14000, installments: "1/3 Paid", date: "Due Nov 01 (30d overdue)", status: "Overdue" },
  { id: "INV-2026-0899", studentId: "STU-26-0421", student: "Rayan Haddad", class: "2AM-C", amount: 40000, paidAmount: 20000, installments: "2/3 Paid", date: "Due Dec 05", status: "Pending" },
  { id: "INV-2026-0902", studentId: "STU-26-0425", student: "Sarah Bouzid", class: "4AM-B", amount: 45000, paidAmount: 45000, installments: "3/3 Paid", date: "Paid Nov 20", status: "Paid" },
];

export const INITIAL_EXPENSES = [
  { id: "EXP-101", title: "Fournitures laboratoire de sciences (CEM)", category: "Pédagogie", amount: 185000, date: "18 nov." },
  { id: "EXP-102", title: "Électricité & Chauffage", category: "Charges", amount: 94000, date: "25 nov." },
  { id: "EXP-103", title: "Maintenance serveur & réseau informatique", category: "Informatique", amount: 65000, date: "28 nov." },
];

export const INITIAL_NOTIFICATIONS = [
  { id: "NTF-01", type: "Annonce générale", audience: "Parents & Élèves", title: "Période scolaire", body: "Les examens du 1er trimestre se dérouleront du 08 au 18 décembre pour toutes les classes 1AM–4AM & 1AS–3AS.", time: "il y a 2 h" },
  { id: "NTF-02", type: "Alerte d'absence", audience: "Parents (3AM-A)", title: "Notification d'absence élève", body: "Avis d'absence automatique envoyé aux parents de Mehdi Zerrouki.", time: "il y a 5 h" },
  { id: "NTF-03", type: "Rappel de paiement", audience: "Parents (Retard)", title: "Rappel frais de scolarité T1", body: "Rappel envoyé pour l'échéance en retard sur la facture INV-2026-0894.", time: "il y a 1 j" },
  { id: "NTF-04", type: "Événement à venir", audience: "Enseignants & Parents", title: "Journée portes ouvertes", body: "Prévue le 07 décembre de 09h00 à 15h00.", time: "il y a 2 j" },
];

export const SCHOOL_NAME = "Wahiba Help Academy";
