export const SCHOOL_INFO = {
  name: "Al-Hayat School",
  level: "CEM (1AM – 4AM)",
  director: "Mr. Yassine",
  email: "director@alhayat-school.dz",
  academicYear: "2026–2027",
  term: "Term 1",
  currency: "DZD",
};

export const STUDENTS = [
  { id: "STU-26-0412", name: "Yasmine Mansouri", class: "4AM-A", track: "BEM", guardian: "Karim Mansouri", phone: "+213 554 12 89 01", attendance: "98.2%", status: "Active", gpa: "17.42" },
  { id: "STU-26-0413", name: "Adam Belkacem", class: "4AM-A", track: "BEM", guardian: "Nabil Belkacem", phone: "+213 551 44 21 90", attendance: "94.5%", status: "Active", gpa: "15.10" },
  { id: "STU-26-0418", name: "Lina Toumi", class: "3AM-B", track: "CEM", guardian: "Samira Toumi", phone: "+213 662 09 17 33", attendance: "91.0%", status: "Active", gpa: "16.05" },
  { id: "STU-26-0421", name: "Rayan Haddad", class: "2AM-C", track: "CEM", guardian: "Mourad Haddad", phone: "+213 770 88 45 12", attendance: "86.4%", status: "Pending", gpa: "13.80" },
  { id: "STU-26-0425", name: "Sarah Bouzid", class: "4AM-B", track: "BEM", guardian: "Hamid Bouzid", phone: "+213 558 31 04 77", attendance: "99.1%", status: "Active", gpa: "18.25" },
  { id: "STU-26-0430", name: "Mehdi Zerrouki", class: "3AM-A", track: "CEM", guardian: "Farid Zerrouki", phone: "+213 661 73 20 55", attendance: "79.5%", status: "Overdue Fee", gpa: "11.40" },
  { id: "STU-26-0434", name: "Ines Rahmani", class: "1AM-A", track: "CEM", guardian: "Nadia Rahmani", phone: "+213 550 19 66 84", attendance: "96.0%", status: "Active", gpa: "16.90" },
];

export const TEACHERS = [
  { id: "TCH-104", name: "Prof. Amine Dali", email: "a.dali@alhayat-school.dz", subject: "Mathematics", classes: ["1AM-A", "3AM-A", "4AM-A"], hours: "20 hrs/wk", status: "Active" },
  { id: "TCH-109", name: "Prof. Karim Benali", email: "k.benali@alhayat-school.dz", subject: "Physics & Technology", classes: ["2AM-A", "3AM-A", "4AM-B"], hours: "18 hrs/wk", status: "Active" },
  { id: "TCH-112", name: "Prof. Salma Kaci", email: "s.kaci@alhayat-school.dz", subject: "Arabic Language", classes: ["1AM-A", "2AM-A", "4AM-A"], hours: "16 hrs/wk", status: "Active" },
  { id: "TCH-118", name: "Prof. Nadia Ferhat", email: "n.ferhat@alhayat-school.dz", subject: "English Language", classes: ["2AM-C", "3AM-B", "4AM-B"], hours: "18 hrs/wk", status: "On Leave" },
  { id: "TCH-125", name: "Prof. Tariq Ziani", email: "t.ziani@alhayat-school.dz", subject: "Natural Sciences", classes: ["1AM-A", "3AM-B", "4AM-A"], hours: "15 hrs/wk", status: "Active" },
];

export const INVOICES = [
  { id: "INV-2026-0891", student: "Yasmine Mansouri", class: "4AM-A", amount: 45000, date: "Paid Nov 15", status: "Paid" },
  { id: "INV-2026-0894", student: "Mehdi Zerrouki", class: "3AM-A", amount: 42000, date: "Due Nov 01 (30d overdue)", status: "Overdue" },
  { id: "INV-2026-0899", student: "Rayan Haddad", class: "2AM-C", amount: 40000, date: "Due Dec 05", status: "Pending" },
  { id: "INV-2026-0902", student: "Sarah Bouzid", class: "4AM-B", amount: 45000, date: "Paid Nov 20", status: "Paid" },
];
