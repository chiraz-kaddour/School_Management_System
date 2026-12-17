import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";
import { formatDayFr } from "../utils/format";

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
    t,
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary">{t.pages.teachers.title}</h1>
          <p className="text-sm text-slate-700">{t.pages.teachers.hoursWeek} · {t.pages.teachers.classesAssigned}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[["teachers", t.common.teacher], ["staff", t.nav.teachers], ["attendance", t.nav.attendance], ["add", t.pages.teachers.addTeacher]].map(([k, l]) => (
            <button key={k} onClick={() => setTeacherTab(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${teacherTab === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      {teacherTab === "teachers" && (
        <div className="space-y-4">
          <div className="glass-card rounded-[24px] p-6">
            <div className="overflow-x-auto rounded-2xl border border-white/60 bg-white/25 backdrop-blur-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-white/70 backdrop-blur-md border-b border-white/75">
                  <tr className="text-[11px] font-bold uppercase tracking-wider text-ink-primary">
                    <th className="py-3 px-4 rounded-tl-2xl">{t.common.teacher}</th>
                    <th className="py-3 px-4">{t.common.subject}</th>
                    <th className="py-3 px-4">{t.pages.teachers.classesAssigned}</th>
                    <th className="py-3 px-4">{t.pages.teachers.hoursWeek}</th>
                    <th className="py-3 px-4 rounded-tr-2xl">{t.nav.timetable}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/45 text-sm">
                  {teachers.map((teacher) => (
                    <tr key={teacher.id} className="hover:bg-white/50 transition-colors duration-150">
                    <td className="py-3.5 px-4"><div className="font-semibold">{teacher.name}</div><div className="text-xs text-ink-secondary">{teacher.id}</div></td>
                    <td className="py-3.5 px-4">{teacher.subject}</td>
                    <td className="py-3.5 px-4 text-ink-secondary">{teacher.classes.join(", ")}</td>
                    <td className="py-3.5 px-4 font-semibold">{teacher.hoursPerWeek} h</td>
                    <td className="py-3.5 px-4">
                      <button onClick={() => setSelectedTeacherSchedule(teacher)} className="bg-brand-tint text-brand-primary px-3 py-1 rounded-full text-xs font-semibold">{t.common.details}</button>
                    </td>
                  </tr>
                ))}
                </tbody>
              </table>
            </div>
          </div>
          {selectedTeacherSchedule && (
            <div className="glass-card rounded-[24px] p-6 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold">Schedule · {selectedTeacherSchedule.name} ({selectedTeacherSchedule.subject})</h3>
                <button onClick={() => setSelectedTeacherSchedule(null)} className="text-xs font-semibold text-ink-secondary">Close</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {timetable.filter((s) => s.teacher === selectedTeacherSchedule.name).map((s) => (
                  <div key={s.id} className="bg-slate-50 rounded-xl p-3.5 text-xs">
                    <div className="font-bold text-brand-primary">{formatDayFr(s.day)} · {s.time}</div>
                    <div className="font-semibold mt-1">{s.class} · {s.room}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {teacherTab === "staff" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Administrative Employees</h3>
          {staff.map((st) => (
            <div key={st.id} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="text-sm font-semibold">{st.name} <span className="text-xs text-ink-secondary">({st.id})</span></div>
                <div className="text-xs text-ink-secondary">{st.role}</div>
              </div>
              <Badge status={st.attendance} />
            </div>
          ))}
        </div>
      )}

      {teacherTab === "attendance" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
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
              status: "Active",
              attendance: "Present",
            };
            setTeachers([created, ...teachers]);
            logAction(`Added teacher ${created.name}`, "Teachers");
            setTeacherTab("teachers");
            notifyToast(`Added ${created.name}`);
          }}
          className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div><label className="block text-xs font-semibold mb-1">{t.common.name} *</label><input required value={newTeacher.name} onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })} placeholder="Prof. ..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1">{t.common.subject}</label><select value={newTeacher.subject} onChange={(e) => setNewTeacher({ ...newTeacher, subject: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm">{subjects.map((s) => <option key={s.id}>{s.name}</option>)}</select></div>
          <div><label className="block text-xs font-semibold mb-1">{t.pages.teachers.classesAssigned}</label><input value={newTeacher.classes} onChange={(e) => setNewTeacher({ ...newTeacher, classes: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1">{t.pages.teachers.hoursWeek}</label><input type="number" value={newTeacher.hoursPerWeek} onChange={(e) => setNewTeacher({ ...newTeacher, hoursPerWeek: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div className="md:col-span-2 flex justify-end"><button type="submit" className="bg-brand-primary text-white px-6 py-2.5 rounded-full text-xs font-semibold">{t.common.save}</button></div>
        </form>
      )}
    </div>
  );
}
