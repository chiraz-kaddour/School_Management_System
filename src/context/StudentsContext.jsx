import { createContext, useContext, useState, useEffect } from "react";
import { INITIAL_STUDENTS } from "../data/constants";
import { useCore } from "./CoreContext";
import { api } from "../utils/api";

const StudentsContext = createContext(null);

export function StudentsProvider({ children }) {
  const { isAuthenticated, currentRole, globalSearch, logAction, notifyToast, setCredentials } = useCore();

  const [students, setStudents] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    api.get("students").then((data) => {
      const list = Array.isArray(data) ? data : data?.students;
      if (!cancelled && Array.isArray(list) && list.length > 0) {
        setStudents(list.map((s) => ({
          id: s.student_code || s.login_code || `STU-${s.student_id || s.id}`,
          dbId: s.student_id || s.id,
          name: s.full_name || s.name || "",
          class: s.class_name || s.class || "1AM-G1",
          group: s.group_name || s.group || "G1",
          academicYear: s.academic_year || "2026–2027",
          track: (s.class_name || s.class || "").toUpperCase().includes("AS") ? "Lycée" : "CEM",
          phone: s.phone || "+213 550 00 00 00",
          address: s.address || "Algiers",
          attendance: s.attendance_rate != null ? `${s.attendance_rate}%` : (s.attendance || "100%"),
          status: s.status || "Active",
          health: s.health_notes || s.health || "None reported.",
        })));
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [isAuthenticated]);
  const [studentView, setStudentView] = useState("list");
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentFilter, setStudentFilter] = useState("All");
  const [classFilter, setClassFilter] = useState("All");
  const [newStudent, setNewStudent] = useState({
    name: "",
    class: "1AM-G1",
    group: "G1",
    academicYear: "2026–2027",
    phone: "",
    address: "",
    health: "",
  });

  const filteredStudents = students.filter((s) => {
    const matchesSearch = (s.name + s.id + s.class).toLowerCase().includes(globalSearch.toLowerCase());
    const matchesStatus = studentFilter === "All" || s.status === studentFilter;
    const matchesClass = classFilter === "All" || s.class === classFilter;
    return matchesSearch && matchesStatus && matchesClass;
  });

  const canViewHealth = ["Director", "Admin", "School Secretary"].includes(currentRole);

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    if (!newStudent.name.trim()) return;
    try {
      let classId;
      if (newStudent.class) {
        const clsRes = await api.get("classes");
        const clsList = Array.isArray(clsRes) ? clsRes : clsRes?.classes || [];
        const match = clsList.find((c) => c.class_name === newStudent.class);
        if (match?.class_id) classId = Number(match.class_id);
      }
      const payload = {
        full_name: newStudent.name.trim(),
        ...(newStudent.phone?.trim() ? { phone: newStudent.phone.trim() } : {}),
        ...(classId ? { class_id: classId } : {}),
      };
      const res = await api.post("students", payload);
      const s = res?.student;
      const uid = s?.student_code || s?.login_code || `STU-${s?.student_id || students.length + 1}`;
      const created = {
        id: uid,
        dbId: s?.student_id || null,
        name: s?.full_name || newStudent.name.trim(),
        class: s?.class_name || newStudent.class,
        group: newStudent.group,
        academicYear: newStudent.academicYear,
        track: (s?.class_name || newStudent.class).toUpperCase().includes("AS") ? "Lycée" : "CEM",
        phone: s?.phone || newStudent.phone?.trim() || "—",
        address: newStudent.address || "Algiers",
        attendance: "100%",
        status: s?.status || "Active",
        health: newStudent.health || "None reported.",
      };
      setStudents([created, ...students]);
      if (res?.credentials) setCredentials(res.credentials);
      logAction(`Registered student ${created.name} (${uid})`, "Students");
      setNewStudent({ name: "", class: "1AM-G1", group: "G1", academicYear: "2026–2027", phone: "", address: "", health: "" });
      setStudentView("list");
      notifyToast(`Student ${created.name} registered with ID ${uid}`);
    } catch (err) {
      notifyToast(err?.message || "Erreur lors de l'inscription de l'élève.");
    }
  };

  const handleImportCSV = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = String(evt.target?.result || "");
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      const imported = lines
        .slice(1)
        .map((line, idx) => {
          const [name, cls = "1AM-G1", phone = "+213 550 00 00 00"] = line.split(",").map((c) => c.trim());
          if (!name) return null;
          return {
            id: `STU-${String(students.length + idx + 1).padStart(3, "0")}`,
            name,
            class: cls,
            group: "G1",
            academicYear: "2026–2027",
            track: cls.toUpperCase().includes("AS") ? "Lycée" : "CEM",
            phone,
            address: "Algiers",
            attendance: "100%",
            status: "Active",
            health: "None reported.",
          };
        })
        .filter(Boolean);
      if (imported.length > 0) {
        setStudents((prev) => [...imported, ...prev]);
        logAction(`Imported ${imported.length} students from ${file.name}`, "Students");
        notifyToast(`Imported ${imported.length} students from CSV`);
      }
    };
    reader.readAsText(file);
  };

  const value = {
    students, setStudents, studentView, setStudentView, selectedStudent, setSelectedStudent,
    editingStudent, setEditingStudent, studentFilter, setStudentFilter, classFilter, setClassFilter,
    newStudent, setNewStudent, filteredStudents, canViewHealth, handleCreateStudent, handleImportCSV,
  };

  return <StudentsContext.Provider value={value}>{children}</StudentsContext.Provider>;
}

export function useStudents() {
  const ctx = useContext(StudentsContext);
  if (!ctx) throw new Error("useStudents must be used inside <StudentsProvider>");
  return ctx;
}
