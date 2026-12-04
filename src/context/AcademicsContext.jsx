import { createContext, useContext, useState, useMemo } from "react";
import { INITIAL_TEACHERS, INITIAL_STAFF, INITIAL_SUBJECTS, INITIAL_CLASSES, INITIAL_TIMETABLE } from "../data/constants";
import { useCore } from "./CoreContext";

const AcademicsContext = createContext(null);

export function AcademicsProvider({ children }) {
  const { notifyToast } = useCore();

  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [teacherTab, setTeacherTab] = useState("teachers");
  const [newTeacher, setNewTeacher] = useState({
    name: "",
    email: "",
    subject: "Mathématiques",
    classes: "1AM-G1, 4AM-G1",
    hoursPerWeek: 18,
    contract: "Permanent (CDI)",
    qualification: "",
  });
  const [selectedTeacherSchedule, setSelectedTeacherSchedule] = useState(null);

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

  const [attendanceView, setAttendanceView] = useState("overview");
  const [rollCallClass, setRollCallClass] = useState("4AM-G1");
  const [rollCallSubject, setRollCallSubject] = useState("Mathematics (08:00–09:00)");
  const [rollCall, setRollCall] = useState({
    "STU-001": { status: "Present", justification: "" },
    "STU-002": { status: "Present", justification: "" },
    "STU-003": { status: "Present", justification: "" },
    "STU-004": { status: "Present", justification: "" },
    "STU-006": { status: "Absent", justification: "Medical certificate pending" },
  });
  const [attendancePolicy, setAttendancePolicy] = useState({
    requireMedicalNoteDays: 2,
    trackPerSession: true,
    autoFlagThreshold: 85,
  });

  const [timetable, setTimetable] = useState(INITIAL_TIMETABLE);
  const [timetableClass, setTimetableClass] = useState("4AM-G1");
  const [newSlot, setNewSlot] = useState({
    day: "Sunday",
    time: "13:00–14:00",
    class: "4AM-G1",
    subject: "Langue arabe",
    teacher: "Prof. Salma Kaci",
    room: "R204",
  });

  const timetableOverlap = useMemo(() => {
    return timetable.find(
      (s) =>
        s.day === newSlot.day &&
        s.time === newSlot.time &&
        (s.teacher === newSlot.teacher || s.room === newSlot.room || s.class === newSlot.class)
    );
  }, [timetable, newSlot]);

  const handleExportTimetable = () => {
    const csv = [
      "Day,Time,Class,Subject,Teacher,Room",
      ...timetable.map((t) => `${t.day},${t.time},${t.class},${t.subject},${t.teacher},${t.room}`),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `timetable-${timetableClass}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notifyToast("Timetable exported as CSV");
  };

  const absentCountToday = Object.values(rollCall).filter((r) => r.status === "Absent").length;

  const value = {
    teachers, setTeachers, staff, setStaff, teacherTab, setTeacherTab, newTeacher, setNewTeacher,
    selectedTeacherSchedule, setSelectedTeacherSchedule, academicTab, setAcademicTab, terms, setTerms,
    newTerm, setNewTerm, classesList, setClassesList, newClass, setNewClass, subjects, setSubjects,
    newSubject, setNewSubject, academicRules, setAcademicRules, attendanceView, setAttendanceView,
    rollCallClass, setRollCallClass, rollCallSubject, setRollCallSubject, rollCall, setRollCall,
    attendancePolicy, setAttendancePolicy, timetable, setTimetable, timetableClass, setTimetableClass,
    newSlot, setNewSlot, timetableOverlap, handleExportTimetable, absentCountToday,
  };

  return <AcademicsContext.Provider value={value}>{children}</AcademicsContext.Provider>;
}

export function useAcademics() {
  const ctx = useContext(AcademicsContext);
  if (!ctx) throw new Error("useAcademics must be used inside <AcademicsProvider>");
  return ctx;
}
