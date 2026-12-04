import { createContext, useContext, useState, useMemo, useEffect } from "react";
import { DEFAULT_MODULE_PERMISSIONS, NAV_ITEMS, ROLE_BACKGROUNDS, INITIAL_USERS, INITIAL_SESSIONS, INITIAL_AUDIT_LOG, INITIAL_STUDENTS, INITIAL_TEACHERS, INITIAL_STAFF, INITIAL_SUBJECTS, INITIAL_CLASSES, INITIAL_TIMETABLE, INITIAL_INVOICES, INITIAL_EXPENSES, INITIAL_NOTIFICATIONS } from "../data/constants";
import { TRANSLATIONS } from "../data/translations";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentRole, setCurrentRole] = useState("Director");
  const [activePage, setActivePage] = useState("dashboard");
  const [globalSearch, setGlobalSearch] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    document.body.style.background = isAuthenticated
      ? (ROLE_BACKGROUNDS[currentRole] || ROLE_BACKGROUNDS.Director)
      : ROLE_BACKGROUNDS.Director;
  }, [currentRole, isAuthenticated]);

  // Module 13: School config & language
  const [schoolConfig, setSchoolConfig] = useState({
    name: "Wahiba Help Academy",
    level: "CEM & Lycée (1AM–4AM, 1AS–3AS)",
    director: "Mme Wahiba",
    address: "Hydra, Algiers, Algeria",
    language: localStorage.getItem("edusight_lang") || "Français",
    logoColor: "#1D8BF8",
  });

  useEffect(() => {
    localStorage.setItem("edusight_lang", schoolConfig.language);
    document.documentElement.dir = schoolConfig.language === "العربية" ? "rtl" : "ltr";
    document.documentElement.lang = schoolConfig.language === "Français" ? "fr" : schoolConfig.language === "العربية" ? "ar" : "en";
  }, [schoolConfig.language]);

  const t = TRANSLATIONS[schoolConfig.language] || TRANSLATIONS.English;

  // Module 1: Users, Roles, Permissions, Sessions, Audit Log
  const [users, setUsers] = useState(INITIAL_USERS);
  const [modulePermissions, setModulePermissions] = useState(DEFAULT_MODULE_PERMISSIONS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [auditLog, setAuditLog] = useState(INITIAL_AUDIT_LOG);
  const [userTab, setUserTab] = useState("accounts");
  const [newUser, setNewUser] = useState({ name: "", email: "", role: "Teacher", phone: "" });

  const logAction = (action, module) => {
    const entry = {
      id: `LOG-${400 + auditLog.length + 1}`,
      actor: currentRole,
      action,
      module,
      time: "Just now",
    };
    setAuditLog((prev) => [entry, ...prev]);
  };

  const notifyToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  // Module 2: Students
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [studentView, setStudentView] = useState("list");
  const [selectedStudent, setSelectedStudent] = useState(INITIAL_STUDENTS[0]);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentFilter, setStudentFilter] = useState("All");
  const [classFilter, setClassFilter] = useState("All");
  const [newStudent, setNewStudent] = useState({ name: "", class: "1AM-G1", group: "G1", academicYear: "2026–2027", phone: "", address: "", health: "" });

  // Module 3: Teachers & Staff
  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [teacherTab, setTeacherTab] = useState("teachers");
  const [newTeacher, setNewTeacher] = useState({ name: "", email: "", subject: "Mathematics", classes: "1AM-A, 4AM-A", hoursPerWeek: 18, contract: "Permanent (CDI)", qualification: "" });
  const [selectedTeacherSchedule, setSelectedTeacherSchedule] = useState(null);

  // Module 4: Academics
  const [academicTab, setAcademicTab] = useState("classes");
  const [terms, setTerms] = useState([
    { id: "TRM-1", name: "Term 1 (2026–2027)", examPeriod: "Dec 08 – Dec 18, 2026", status: "Active" },
    { id: "TRM-2", name: "Term 2 (2026–2027)", examPeriod: "Mar 07 – Mar 17, 2027", status: "Pending" },
    { id: "TRM-3", name: "Term 3 (2026–2027)", examPeriod: "May 23 – Jun 02, 2027", status: "Pending" },
  ]);
  const [newTerm, setNewTerm] = useState({ name: "", examPeriod: "" });
  const [classesList, setClassesList] = useState(INITIAL_CLASSES);
  const [newClass, setNewClass] = useState({ name: "", level: "1AM (CEM)" });
  const [subjects, setSubjects] = useState(INITIAL_SUBJECTS);
  const [newSubject, setNewSubject] = useState({ name: "", coeff: 2 });
  const [academicRules, setAcademicRules] = useState({
    minAttendancePct: 80,
    justificationDeadlineDays: 3,
    maxUnjustifiedAbsences: 5,
  });

  // Module 5: Attendance
  const [attendanceView, setAttendanceView] = useState("overview");
  const [rollCallClass, setRollCallClass] = useState("4AM-G1");
  const [rollCallSubject, setRollCallSubject] = useState("Mathematics (08:00–09:00)");
  const [rollCall, setRollCall] = useState({
    "STU-26-0412": { status: "Present", justification: "" },
    "STU-26-0413": { status: "Present", justification: "" },
    "STU-26-0418": { status: "Present", justification: "" },
    "STU-26-0421": { status: "Present", justification: "" },
    "STU-26-0430": { status: "Absent", justification: "Medical certificate pending" },
  });
  const [attendancePolicy, setAttendancePolicy] = useState({
    requireMedicalNoteDays: 2,
    trackPerSession: true,
    autoFlagThreshold: 85,
  });

  // Module 7: Timetable
  const [timetable, setTimetable] = useState(INITIAL_TIMETABLE);
  const [timetableClass, setTimetableClass] = useState("4AM-G1");
  const [newSlot, setNewSlot] = useState({ day: "Sunday", time: "13:00–14:00", class: "4AM-G1", subject: "Langue arabe", teacher: "Prof. Salma Kaci", room: "R204" });

  // Module 8: Finance
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
  const [invoiceFilter, setInvoiceFilter] = useState("All");
  const [financeTab, setFinanceTab] = useState("invoices");
  const [receiptInvoice, setReceiptInvoice] = useState(null);
  const [tuitionRates, setTuitionRates] = useState([
    { level: "1AM – 2AM (CEM)", annual: 120000, installment: 40000 },
    { level: "3AM – 4AM (CEM)", annual: 126000, installment: 42000 },
    { level: "1AS – 3AS (Lycée)", annual: 135000, installment: 45000 },
  ]);
  const [newExpense, setNewExpense] = useState({ title: "", category: "Utilities", amount: "" });
  const [newInvoice, setNewInvoice] = useState({ studentId: "STU-26-0412", amount: 45000 });

  // Module 9: Parent & Student Portal
  const [portalChildId, setPortalChildId] = useState("STU-26-0412");
  const [portalPhoneEdit, setPortalPhoneEdit] = useState("+213 554 12 89 01");

  // Module 10: Communication & Notifications
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [newNotif, setNewNotif] = useState({ type: "General Announcement", audience: "All Parents & Students", title: "", body: "" });
  const [notifTypesConfig, setNotifTypesConfig] = useState({
    "General Announcement": true,
    "Absence Alert": true,
    "Payment Reminder": true,
    "Upcoming Event": true,
  });

  // Module 13: Settings tab
  const [settingsTab, setSettingsTab] = useState("school");

  const allowedModules = modulePermissions[currentRole] || ["dashboard"];
  const visibleNavItems = NAV_ITEMS.filter((n) => allowedModules.includes(n.id));

  const switchRole = (role) => {
    setCurrentRole(role);
    const allowed = modulePermissions[role] || ["dashboard"];
    if (!allowed.includes(activePage)) {
      setActivePage(allowed[0]);
    }
    notifyToast(`Switched active role to ${role}`);
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch = (s.name + s.id + s.class).toLowerCase().includes(globalSearch.toLowerCase());
    const matchesStatus = studentFilter === "All" || s.status === studentFilter;
    const matchesClass = classFilter === "All" || s.class === classFilter;
    return matchesSearch && matchesStatus && matchesClass;
  });

  const canViewHealth = ["Director", "Admin", "School Secretary"].includes(currentRole);

  const handleCreateStudent = (e) => {
    e.preventDefault();
    if (!newStudent.name.trim()) return;
    const uid = `STU-${String(students.length + 1).padStart(3, "0")}`;
    const created = {
      id: uid,
      name: newStudent.name,
      class: newStudent.class,
      group: newStudent.group,
      academicYear: newStudent.academicYear,
      track: newStudent.class.toUpperCase().includes("AS") ? "Lycée" : "CEM",
      phone: newStudent.phone || "+213 550 00 00 00",
      address: newStudent.address || "Algiers",
      attendance: "100%",
      status: "Active",
      health: newStudent.health || "None reported.",
    };
    setStudents([created, ...students]);
    logAction(`Registered student ${created.name} (${uid})`, "Students");
    setNewStudent({ name: "", class: "1AM-A", group: "Group 1", academicYear: "2026–2027", phone: "", address: "", health: "" });
    setStudentView("list");
    notifyToast(`Student ${created.name} registered with ID ${uid}`);
  };

  const handleImportCSV = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = String(evt.target?.result || "");
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      const imported = lines.slice(1).map((line, idx) => {
        const [name, cls = "1AM-A", phone = "+213 550 00 00 00"] = line.split(",").map((c) => c.trim());
        if (!name) return null;
        return {
          id: `STU-${String(students.length + idx + 1).padStart(3, "0")}`,
          name,
          class: cls,
          group: "Group 1",
          academicYear: "2026–2027",
          track: cls.toUpperCase().includes("AS") ? "Lycée" : "CEM",
          phone,
          address: "Algiers",
          attendance: "100%",
          status: "Active",
          health: "None reported.",
        };
      }).filter(Boolean);
      if (imported.length > 0) {
        setStudents((prev) => [...imported, ...prev]);
        logAction(`Imported ${imported.length} students from ${file.name}`, "Students");
        notifyToast(`Imported ${imported.length} students from CSV`);
      }
    };
    reader.readAsText(file);
  };

  const timetableOverlap = useMemo(() => {
    return timetable.find(
      (s) =>
        s.day === newSlot.day &&
        s.time === newSlot.time &&
        (s.teacher === newSlot.teacher || s.room === newSlot.room || s.class === newSlot.class)
    );
  }, [timetable, newSlot]);

  const handleExportTimetable = () => {
    const csv = ["Day,Time,Class,Subject,Teacher,Room", ...timetable.map((t) => `${t.day},${t.time},${t.class},${t.subject},${t.teacher},${t.room}`)].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `timetable-${timetableClass}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notifyToast("Timetable exported as CSV");
  };

  const handleBackupData = () => {
    const payload = { schoolConfig, students, teachers, staff, subjects, classesList, timetable, invoices, expenses, users };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `wahiba-academy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    logAction("Created full school data backup", "Settings");
    notifyToast("School backup downloaded");
  };

  const handleRestoreBackup = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const data = JSON.parse(String(evt.target?.result || "{}"));
        if (data.students) setStudents(data.students);
        if (data.teachers) setTeachers(data.teachers);
        if (data.invoices) setInvoices(data.invoices);
        if (data.schoolConfig) setSchoolConfig(data.schoolConfig);
        logAction(`Restored backup from ${file.name}`, "Settings");
        notifyToast("Backup restored successfully");
      } catch {
        notifyToast("Invalid backup JSON file");
      }
    };
    reader.readAsText(file);
  };


  const absentCountToday = Object.values(rollCall).filter((r) => r.status === "Absent").length;
  const totalCollected = invoices.reduce((acc, i) => acc + i.paidAmount, 0);
  const totalExpected = invoices.reduce((acc, i) => acc + i.amount, 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);

  const value = {
    isAuthenticated, setIsAuthenticated, currentRole, setCurrentRole, activePage, setActivePage,
    globalSearch, setGlobalSearch, toast, setToast, schoolConfig, setSchoolConfig, users,
    setUsers, modulePermissions, setModulePermissions, sessions, setSessions, auditLog,
    setAuditLog, userTab, setUserTab, newUser, setNewUser, students, setStudents, studentView,
    setStudentView, selectedStudent, setSelectedStudent, editingStudent, setEditingStudent,
    studentFilter, setStudentFilter, classFilter, setClassFilter,
    newStudent, setNewStudent, teachers, setTeachers, staff, setStaff, teacherTab, setTeacherTab,
    newTeacher, setNewTeacher, selectedTeacherSchedule, setSelectedTeacherSchedule, academicTab,
    setAcademicTab, terms, setTerms, newTerm, setNewTerm, classesList, setClassesList,
    newClass, setNewClass, subjects, setSubjects, newSubject, setNewSubject, academicRules,
    setAcademicRules, attendanceView, setAttendanceView, rollCallClass, setRollCallClass,
    rollCallSubject, setRollCallSubject, rollCall, setRollCall, attendancePolicy, setAttendancePolicy,
    timetable, setTimetable, timetableClass, setTimetableClass, newSlot, setNewSlot, invoices,
    setInvoices, expenses, setExpenses, invoiceFilter, setInvoiceFilter, financeTab, setFinanceTab,
    receiptInvoice, setReceiptInvoice, tuitionRates, setTuitionRates, newExpense, setNewExpense,
    newInvoice, setNewInvoice, portalChildId, setPortalChildId, portalPhoneEdit, setPortalPhoneEdit,
    notifications, setNotifications, newNotif, setNewNotif, notifTypesConfig, setNotifTypesConfig,
    settingsTab, setSettingsTab, logAction, notifyToast, allowedModules, visibleNavItems, t,
    switchRole, filteredStudents, canViewHealth, handleCreateStudent, handleImportCSV,
    timetableOverlap, handleExportTimetable, handleBackupData, handleRestoreBackup, absentCountToday,
    totalCollected, totalExpected, totalExpenses,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
