export const ROLES = ["Director", "Admin", "Teacher", "Accountant", "School Secretary", "IT Admin", "Parent", "Student"];

export const DEFAULT_MODULE_PERMISSIONS = {
  Director: ["dashboard", "users", "students", "teachers", "academics", "attendance", "timetable", "finance", "communication", "reports", "settings"],
  Admin: ["dashboard", "users", "students", "teachers", "academics", "attendance", "timetable", "finance", "communication", "reports", "settings"],
  Teacher: ["dashboard", "students", "attendance", "timetable", "communication"],
  Accountant: ["dashboard", "finance", "reports", "communication"],
  "School Secretary": ["dashboard", "students", "teachers", "attendance", "communication"],
  "IT Admin": ["dashboard", "users", "settings", "reports"],
  Parent: ["portal"],
  Student: ["portal"],
};

export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "students", label: "Students" },
  { id: "teachers", label: "Teachers & Staff" },
  { id: "academics", label: "Academics (CEM)" },
  { id: "attendance", label: "Attendance" },
  { id: "timetable", label: "Timetable" },
  { id: "finance", label: "Finance (DZD)" },
  { id: "communication", label: "Communication" },
  { id: "reports", label: "Reports & Stats" },
  { id: "portal", label: "Parent & Student Portal" },
  { id: "users", label: "Users & Access" },
  { id: "settings", label: "Settings" },
];

export const INITIAL_USERS = [
  { id: "USR-001", name: "Mr. Yassine", email: "director@wahiba-academy.dz", role: "Director", phone: "+213 550 10 20 30", active: true, lastActive: "2 mins ago" },
  { id: "USR-002", name: "Samir Benomar", email: "s.benomar@wahiba-academy.dz", role: "Admin", phone: "+213 551 22 33 44", active: true, lastActive: "18 mins ago" },
  { id: "USR-003", name: "Prof. Amine Dali", email: "a.dali@wahiba-academy.dz", role: "Teacher", phone: "+213 552 33 44 55", active: true, lastActive: "1 hr ago" },
  { id: "USR-004", name: "Leila Meziane", email: "l.meziane@wahiba-academy.dz", role: "Accountant", phone: "+213 553 44 55 66", active: true, lastActive: "35 mins ago" },
  { id: "USR-005", name: "Khadija Mansour", email: "k.mansour@wahiba-academy.dz", role: "School Secretary", phone: "+213 554 55 66 77", active: true, lastActive: "3 hrs ago" },
  { id: "USR-006", name: "Omar Brahimi", email: "o.brahimi@wahiba-academy.dz", role: "IT Admin", phone: "+213 555 66 77 88", active: true, lastActive: "Yesterday" },
  { id: "USR-007", name: "Karim Mansouri", email: "parent.mansouri@wahiba-academy.dz", role: "Parent", phone: "+213 554 12 89 01", active: true, lastActive: "Today" },
  { id: "USR-008", name: "Yasmine Mansouri", email: "y.mansouri@wahiba-academy.dz", role: "Student", phone: "+213 554 12 89 01", active: true, lastActive: "Today" },
];

export const INITIAL_SESSIONS = [
  { id: "SES-901", user: "Mr. Yassine (Director)", device: "Chrome · Windows 11", ip: "192.168.1.14", started: "08:15 AM", current: true },
  { id: "SES-902", user: "Leila Meziane (Accountant)", device: "Edge · Windows 10", ip: "192.168.1.22", started: "08:40 AM", current: false },
  { id: "SES-903", user: "Prof. Amine Dali (Teacher)", device: "Safari · iPadOS", ip: "192.168.1.48", started: "09:05 AM", current: false },
];

export const INITIAL_AUDIT_LOG = [
  { id: "LOG-401", actor: "Mr. Yassine", action: "Updated CEM Tuition Rate (4AM)", module: "Finance", time: "10:42 AM" },
  { id: "LOG-402", actor: "Samir Benomar", action: "Transferred Rayan Haddad to 2AM-C (Grp 1)", module: "Students", time: "09:50 AM" },
  { id: "LOG-403", actor: "Leila Meziane", action: "Recorded payment for INV-2026-0891 (45,000 DZD)", module: "Finance", time: "09:15 AM" },
  { id: "LOG-404", actor: "Prof. Amine Dali", action: "Recorded 4AM-A Mathematics absence", module: "Attendance", time: "08:45 AM" },
];

export const INITIAL_STUDENTS = [
  { id: "STU-26-0412", name: "Yasmine Mansouri", class: "4AM-A", group: "Group 1", academicYear: "2026–2027", track: "CEM", phone: "+213 554 12 89 01", address: "Hydra, Algiers", attendance: "98.2%", status: "Active", health: "No known allergies. Mild myopia (glasses)." },
  { id: "STU-26-0413", name: "Adam Belkacem", class: "4AM-A", group: "Group 1", academicYear: "2026–2027", track: "CEM", phone: "+213 551 44 21 90", address: "Kouba, Algiers", attendance: "94.5%", status: "Active", health: "Asthma (inhaler kept with nurse)." },
  { id: "STU-26-0418", name: "Lina Toumi", class: "3AM-B", group: "Group 2", academicYear: "2026–2027", track: "CEM", phone: "+213 662 09 17 33", address: "El Biar, Algiers", attendance: "91.0%", status: "Active", health: "None reported." },
  { id: "STU-26-0421", name: "Rayan Haddad", class: "2AM-C", group: "Group 1", academicYear: "2026–2027", track: "CEM", phone: "+213 770 88 45 12", address: "Bir Mourad Rais", attendance: "86.4%", status: "Pending", health: "Peanut allergy (strict avoidance)." },
  { id: "STU-26-0425", name: "Sarah Bouzid", class: "4AM-B", group: "Group 2", academicYear: "2026–2027", track: "CEM", phone: "+213 558 31 04 77", address: "Bab Ezzouar", attendance: "99.1%", status: "Active", health: "None reported." },
  { id: "STU-26-0430", name: "Mehdi Zerrouki", class: "3AM-A", group: "Group 1", academicYear: "2026–2027", track: "CEM", phone: "+213 661 73 20 55", address: "Hussein Dey", attendance: "79.5%", status: "Overdue Fee", health: "None reported." },
  { id: "STU-26-0434", name: "Ines Rahmani", class: "1AM-A", group: "Group 1", academicYear: "2026–2027", track: "CEM", phone: "+213 550 19 66 84", address: "Cheraga, Algiers", attendance: "96.0%", status: "Active", health: "None reported." },
];

export const INITIAL_TEACHERS = [
  { id: "TCH-104", name: "Prof. Amine Dali", email: "a.dali@wahiba-academy.dz", subject: "Mathematics", classes: ["1AM-A", "3AM-A", "4AM-A"], hoursPerWeek: 20, contract: "Permanent (CDI)", qualification: "Master in Applied Mathematics", status: "Active", attendance: "Present" },
  { id: "TCH-109", name: "Prof. Karim Benali", email: "k.benali@wahiba-academy.dz", subject: "Physics & Technology", classes: ["2AM-A", "3AM-A", "4AM-B"], hoursPerWeek: 18, contract: "Permanent (CDI)", qualification: "License in Physics", status: "Active", attendance: "Present" },
  { id: "TCH-112", name: "Prof. Salma Kaci", email: "s.kaci@wahiba-academy.dz", subject: "Arabic Language", classes: ["1AM-A", "2AM-A", "4AM-A"], hoursPerWeek: 16, contract: "Permanent (CDI)", qualification: "CAPES Arabic Literature", status: "Active", attendance: "Present" },
  { id: "TCH-118", name: "Prof. Nadia Ferhat", email: "n.ferhat@wahiba-academy.dz", subject: "English Language", classes: ["2AM-C", "3AM-B", "4AM-B"], hoursPerWeek: 18, contract: "Fixed-Term (CDD)", qualification: "Master in English Didactics", status: "Active", attendance: "Absent" },
  { id: "TCH-125", name: "Prof. Tariq Ziani", email: "t.ziani@wahiba-academy.dz", subject: "Natural Sciences", classes: ["1AM-A", "3AM-B", "4AM-A"], hoursPerWeek: 15, contract: "Permanent (CDI)", qualification: "Master in Biology", status: "Active", attendance: "Present" },
];

export const INITIAL_STAFF = [
  { id: "STF-201", name: "Leila Meziane", role: "Accountant / Finance Officer", contract: "Permanent (CDI)", qualification: "Master in Accounting & Finance", attendance: "Present" },
  { id: "STF-202", name: "Khadija Mansour", role: "School Secretary", contract: "Permanent (CDI)", qualification: "BTS Office Administration", attendance: "Present" },
  { id: "STF-203", name: "Omar Brahimi", role: "IT Administrator", contract: "Permanent (CDI)", qualification: "B.Sc. Computer Science", attendance: "Present" },
  { id: "STF-204", name: "Samir Benomar", role: "School Administrator", contract: "Permanent (CDI)", qualification: "Master in Educational Management", attendance: "Present" },
];

export const INITIAL_SUBJECTS = [
  { id: "SUB-01", name: "Arabic Language", coeff: 5, level: "CEM & Lycée" },
  { id: "SUB-02", name: "Mathematics", coeff: 4, level: "CEM & Lycée" },
  { id: "SUB-03", name: "French Language", coeff: 3, level: "CEM & Lycée" },
  { id: "SUB-04", name: "Physics & Technology", coeff: 2, level: "CEM & Lycée" },
  { id: "SUB-05", name: "Natural Sciences", coeff: 2, level: "CEM & Lycée" },
  { id: "SUB-06", name: "English Language", coeff: 2, level: "CEM & Lycée" },
  { id: "SUB-07", name: "History & Geography", coeff: 3, level: "CEM & Lycée" },
];

export const INITIAL_CLASSES = [
  { id: "CLS-1A", name: "1AM-A", level: "1AM (Foundation)", groups: ["Group 1", "Group 2"], studentsCount: 30 },
  { id: "CLS-2C", name: "2AM-C", level: "2AM (Core CEM)", groups: ["Group 1", "Group 2"], studentsCount: 28 },
  { id: "CLS-3A", name: "3AM-A", level: "3AM (Core CEM)", groups: ["Group 1", "Group 2"], studentsCount: 31 },
  { id: "CLS-3B", name: "3AM-B", level: "3AM (Core CEM)", groups: ["Group 1", "Group 2"], studentsCount: 30 },
  { id: "CLS-4A", name: "4AM-A", level: "4AM (CEM) & 1AS–3AS (Lycée)", groups: ["Group 1", "Group 2"], studentsCount: 30 },
  { id: "CLS-4B", name: "4AM-B", level: "4AM (CEM) & 1AS–3AS (Lycée)", groups: ["Group 1", "Group 2"], studentsCount: 30 },
];

export const INITIAL_TIMETABLE = [
  { id: "TT-01", day: "Sunday", time: "08:30–10:30", class: "4AM-A", subject: "Mathematics", teacher: "Prof. Amine Dali", room: "R204" },
  { id: "TT-02", day: "Sunday", time: "10:45–12:15", class: "4AM-A", subject: "Physics & Technology", teacher: "Prof. Karim Benali", room: "Lab 1" },
  { id: "TT-03", day: "Monday", time: "08:30–10:00", class: "4AM-A", subject: "Arabic Language", teacher: "Prof. Salma Kaci", room: "R204" },
  { id: "TT-04", day: "Monday", time: "10:15–12:15", class: "4AM-A", subject: "Natural Sciences", teacher: "Prof. Tariq Ziani", room: "Lab 2" },
  { id: "TT-05", day: "Tuesday", time: "08:30–10:30", class: "4AM-A", subject: "French Language", teacher: "Prof. Rym Haddadi", room: "R204" },
  { id: "TT-06", day: "Tuesday", time: "10:45–12:15", class: "4AM-A", subject: "English Language", teacher: "Prof. Nadia Ferhat", room: "R204" },
  { id: "TT-07", day: "Wednesday", time: "08:30–10:30", class: "4AM-A", subject: "Mathematics", teacher: "Prof. Amine Dali", room: "R204" },
  { id: "TT-08", day: "Thursday", time: "08:30–10:30", class: "4AM-A", subject: "History & Geography", teacher: "Prof. Mourad Saadi", room: "R204" },
];

export const INITIAL_INVOICES = [
  { id: "INV-2026-0891", studentId: "STU-26-0412", student: "Yasmine Mansouri", class: "4AM-A", amount: 45000, paidAmount: 45000, installments: "3/3 Paid", date: "Paid Nov 15", status: "Paid" },
  { id: "INV-2026-0894", studentId: "STU-26-0430", student: "Mehdi Zerrouki", class: "3AM-A", amount: 42000, paidAmount: 14000, installments: "1/3 Paid", date: "Due Nov 01 (30d overdue)", status: "Overdue" },
  { id: "INV-2026-0899", studentId: "STU-26-0421", student: "Rayan Haddad", class: "2AM-C", amount: 40000, paidAmount: 20000, installments: "2/3 Paid", date: "Due Dec 05", status: "Pending" },
  { id: "INV-2026-0902", studentId: "STU-26-0425", student: "Sarah Bouzid", class: "4AM-B", amount: 45000, paidAmount: 45000, installments: "3/3 Paid", date: "Paid Nov 20", status: "Paid" },
];

export const INITIAL_EXPENSES = [
  { id: "EXP-101", title: "Science Lab Supplies (CEM)", category: "Academics", amount: 185000, date: "Nov 18" },
  { id: "EXP-102", title: "Electricity & Heating", category: "Utilities", amount: 94000, date: "Nov 25" },
  { id: "EXP-103", title: "IT Server & Network Maintenance", category: "IT", amount: 65000, date: "Nov 28" },
];

export const INITIAL_NOTIFICATIONS = [
  { id: "NTF-01", type: "General Announcement", audience: "All Parents & Students", title: "Term 1 Examination Period Schedule", body: "Term 1 exams will run from Dec 08 to Dec 18 for all 1AM–4AM classes.", time: "2h ago" },
  { id: "NTF-02", type: "Absence Alert", audience: "Parents (3AM-A)", title: "Student Absence Notification", body: "Automated absence notice sent to guardians of Mehdi Zerrouki.", time: "5h ago" },
  { id: "NTF-03", type: "Payment Reminder", audience: "Parents (Overdue)", title: "Term 1 Tuition Installment Reminder", body: "Reminder sent for overdue installment on INV-2026-0894.", time: "1d ago" },
  { id: "NTF-04", type: "Upcoming Event", audience: "Teachers & Parents", title: "Parent–Teacher Open Day", body: "Scheduled for Dec 07 from 09:00 AM to 03:00 PM.", time: "2d ago" },
];
