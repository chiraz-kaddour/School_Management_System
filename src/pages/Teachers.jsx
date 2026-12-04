import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";

export default function Teachers() {
  const {
    teachers,
    setTeachers,
    staff,
    setStaff,
    teacherTab,
    setTeacherTab,
    newTeacher,
    setNewTeacher,
    selectedTeacherSchedule,
    setSelectedTeacherSchedule,
    subjects,
    timetable,
    logAction,
    notifyToast,
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">Teachers & Staff Management</h1>
          <p className="text-sm text-slate-700">Faculty, administrative staff, contracts, attendance & teaching hours</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[["teachers", "Teachers"], ["staff", "Admin Staff"], ["attendance", "Staff Attendance"], ["add", "+ Add Teacher"]].map(([k, l]) => (
            <button key={k} onClick={() => setTeacherTab(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${teacherTab === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      {teacherTab === "teachers" && (
        <div className="space-y-4">
          <div className="bg-white rounded-[24px] p-6 shadow-card overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-ink-secondary">
                  <th className="py-3 px-4 rounded-l-xl">Teacher</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Assigned Classes</th>
                  <th className="py-3 px-4">Contract & Qualification</th>
                  <th className="py-3 px-4">Teaching Hours</th>
                  <th className="py-3 px-4 rounded-r-xl">Schedule</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {teachers.map((t) => (
                  <tr key={t.id}>
                    <td className="py-3.5 px-4"><div className="font-semibold">{t.name}</div><div className="text-xs text-ink-secondary">{t.id}</div></td>
                    <td className="py-3.5 px-4">{t.subject}</td>
                    <td className="py-3.5 px-4 text-ink-secondary">{t.classes.join(", ")}</td>
                    <td className="py-3.5 px-4"><div className="text-xs font-semibold">{t.contract}</div><div className="text-xs text-ink-secondary">{t.qualification}</div></td>
                    <td className="py-3.5 px-4 font-semibold">{t.hoursPerWeek} hrs/wk</td>
                    <td className="py-3.5 px-4">
                      <button onClick={() => setSelectedTeacherSchedule(t)} className="bg-brand-tint text-brand-primary px-3 py-1 rounded-full text-xs font-semibold">View Schedule</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selectedTeacherSchedule && (
            <div className="bg-white rounded-[24px] p-6 shadow-card space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold">Schedule · {selectedTeacherSchedule.name} ({selectedTeacherSchedule.subject})</h3>
                <button onClick={() => setSelectedTeacherSchedule(null)} className="text-xs font-semibold text-ink-secondary">Close</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {timetable.filter((s) => s.teacher === selectedTeacherSchedule.name).map((s) => (
                  <div key={s.id} className="bg-slate-50 rounded-xl p-3.5 text-xs">
                    <div className="font-bold text-brand-primary">{s.day} · {s.time}</div>
                    <div className="font-semibold mt-1">{s.class} · {s.room}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {teacherTab === "staff" && (
        <div className="bg-white rounded-[24px] p-6 shadow-card space-y-3">
          <h3 className="font-semibold">Administrative Employees</h3>
          {staff.map((st) => (
            <div key={st.id} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="text-sm font-semibold">{st.name} <span className="text-xs text-ink-secondary">({st.id})</span></div>
                <div className="text-xs text-ink-secondary">{st.role} · {st.contract} · {st.qualification}</div>
              </div>
              <Badge status={st.attendance} />
            </div>
          ))}
        </div>
      )}

      {teacherTab === "attendance" && (
        <div className="bg-white rounded-[24px] p-6 shadow-card space-y-3">
          <h3 className="font-semibold">Daily Staff & Teacher Attendance</h3>
          {[...teachers, ...staff].map((person) => (
            <div key={person.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center">
              <div>
                <div className="text-sm font-semibold">{person.name}</div>
                <div className="text-xs text-ink-secondary">{person.subject || person.role}</div>
              </div>
              <div className="flex gap-2">
                {["Present", "Absent"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      if (person.id.startsWith("TCH")) {
                        setTeachers(teachers.map((t) => t.id === person.id ? { ...t, attendance: opt } : t));
                      } else {
                        setStaff(staff.map((s) => s.id === person.id ? { ...s, attendance: opt } : s));
                      }
                    }}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold ${person.attendance === opt ? (opt === "Present" ? "bg-emerald-600 text-white" : "bg-red-600 text-white") : "bg-white border border-slate-200"}`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {teacherTab === "add" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTeacher.name) return;
            const created = {
              id: `TCH-${130 + teachers.length}`,
              name: newTeacher.name,
              email: newTeacher.email || "teacher@wahiba-academy.dz",
              subject: newTeacher.subject,
              classes: newTeacher.classes.split(",").map((c) => c.trim()),
              hoursPerWeek: Number(newTeacher.hoursPerWeek) || 18,
              contract: newTeacher.contract,
              qualification: newTeacher.qualification || "Master Degree",
              status: "Active",
              attendance: "Present",
            };
            setTeachers([created, ...teachers]);
            logAction(`Added teacher ${created.name}`, "Teachers");
            setTeacherTab("teachers");
            notifyToast(`Added ${created.name}`);
          }}
          className="bg-white rounded-[24px] p-6 shadow-card grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div><label className="block text-xs font-semibold mb-1">Full Name *</label><input required value={newTeacher.name} onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })} placeholder="Prof. ..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1">Subject</label><select value={newTeacher.subject} onChange={(e) => setNewTeacher({ ...newTeacher, subject: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm">{subjects.map((s) => <option key={s.id}>{s.name}</option>)}</select></div>
          <div><label className="block text-xs font-semibold mb-1">Assigned Classes</label><input value={newTeacher.classes} onChange={(e) => setNewTeacher({ ...newTeacher, classes: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1">Weekly Teaching Hours</label><input type="number" value={newTeacher.hoursPerWeek} onChange={(e) => setNewTeacher({ ...newTeacher, hoursPerWeek: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1">Contract Type</label><input value={newTeacher.contract} onChange={(e) => setNewTeacher({ ...newTeacher, contract: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1">Qualification</label><input value={newTeacher.qualification} onChange={(e) => setNewTeacher({ ...newTeacher, qualification: e.target.value })} placeholder="Master / CAPES" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div className="md:col-span-2 flex justify-end"><button type="submit" className="bg-brand-primary text-white px-6 py-2.5 rounded-full text-xs font-semibold">Save Teacher</button></div>
        </form>
      )}
    </div>
  );
}
