import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";

export default function Academics() {
  const {
    academicTab,
    setAcademicTab,
    terms,
    setTerms,
    newTerm,
    setNewTerm,
    classesList,
    setClassesList,
    newClass,
    setNewClass,
    subjects,
    setSubjects,
    newSubject,
    setNewSubject,
    academicRules,
    setAcademicRules,
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink-primary">Academic Structure (CEM 1AM–4AM)</h1>
        <div className="flex gap-2 flex-wrap">
          {[["terms", "Terms & Exam Periods"], ["classes", "Classes & Groups"], ["subjects", "Subjects & Coefficients"], ["rules", "Academic Rules"]].map(([k, l]) => (
            <button key={k} onClick={() => setAcademicTab(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${academicTab === k ? "bg-ink-primary text-white" : "bg-white text-ink-primary"}`}>{l}</button>
          ))}
        </div>
      </div>

      {academicTab === "terms" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newTerm.name) return;
              setTerms([...terms, { id: `TRM-${terms.length + 1}`, name: newTerm.name, examPeriod: newTerm.examPeriod || "TBD", status: "Pending" }]);
              setNewTerm({ name: "", examPeriod: "" });
            }}
            className="bg-white rounded-[24px] p-5 shadow-card flex flex-wrap gap-3 items-end"
          >
            <div className="flex-1 min-w-[180px]"><label className="block text-xs font-semibold mb-1">Term / Semester Name</label><input required value={newTerm.name} onChange={(e) => setNewTerm({ ...newTerm, name: e.target.value })} placeholder="e.g. Summer Prep Term" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div className="flex-1 min-w-[180px]"><label className="block text-xs font-semibold mb-1">Examination Period</label><input value={newTerm.examPeriod} onChange={(e) => setNewTerm({ ...newTerm, examPeriod: e.target.value })} placeholder="e.g. Jun 10 – Jun 18" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">+ Create Term</button>
          </form>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {terms.map((t) => (
              <div key={t.id} className="bg-white rounded-[24px] p-6 shadow-card space-y-2">
                <div className="flex justify-between items-center"><span className="font-bold text-sm">{t.name}</span><Badge status={t.status} /></div>
                <p className="text-xs text-ink-secondary">Exam Period: {t.examPeriod}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {academicTab === "classes" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newClass.name) return;
              setClassesList([...classesList, { id: `CLS-${Date.now()}`, name: newClass.name, level: newClass.level, groups: ["Group 1", "Group 2"], studentsCount: 0 }]);
              setNewClass({ name: "", level: "1AM (Foundation)" });
            }}
            className="bg-white rounded-[24px] p-5 shadow-card flex flex-wrap gap-3 items-end"
          >
            <div className="flex-1 min-w-[160px]"><label className="block text-xs font-semibold mb-1">Class Name</label><input required value={newClass.name} onChange={(e) => setNewClass({ ...newClass, name: e.target.value })} placeholder="e.g. 2AM-B" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div className="flex-1 min-w-[160px]"><label className="block text-xs font-semibold mb-1">CEM Level</label><select value={newClass.level} onChange={(e) => setNewClass({ ...newClass, level: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"><option>1AM (Foundation)</option><option>2AM (Core CEM)</option><option>3AM (Core CEM)</option><option>4AM (CEM) & 1AS–3AS (Lycée)</option></select></div>
            <button type="submit" className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">+ Create Class</button>
          </form>
          <div className="bg-white rounded-[24px] p-6 shadow-card grid grid-cols-1 md:grid-cols-2 gap-4">
            {classesList.map((c) => (
              <div key={c.id} className="bg-slate-50 rounded-2xl p-4 flex justify-between items-center gap-2">
                <div>
                  <div className="font-semibold text-sm">{c.name} · {c.level}</div>
                  <div className="text-xs text-ink-secondary">Divided into: {c.groups.join(", ")}</div>
                </div>
                <span className="bg-white border border-slate-200 px-3 py-1 rounded-full text-xs font-semibold">{c.studentsCount} students</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {academicTab === "subjects" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newSubject.name) return;
              setSubjects([...subjects, { id: `SUB-${subjects.length + 1}`, name: newSubject.name, coeff: Number(newSubject.coeff) || 1, level: "CEM & Lycée" }]);
              setNewSubject({ name: "", coeff: 2 });
            }}
            className="bg-white rounded-[24px] p-5 shadow-card flex flex-wrap gap-3 items-end"
          >
            <div className="flex-1 min-w-[180px]"><label className="block text-xs font-semibold mb-1">Subject Name</label><input required value={newSubject.name} onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })} placeholder="e.g. Islamic Education" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div className="w-32"><label className="block text-xs font-semibold mb-1">Coefficient</label><input type="number" min="1" max="6" value={newSubject.coeff} onChange={(e) => setNewSubject({ ...newSubject, coeff: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">+ Add Subject</button>
          </form>
          <div className="bg-white rounded-[24px] p-6 shadow-card space-y-2.5">
            {subjects.map((sub) => (
              <div key={sub.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center text-sm">
                <span className="font-semibold">{sub.name} <span className="text-xs text-ink-secondary">({sub.level})</span></span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-secondary">Coeff:</span>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={sub.coeff}
                    onChange={(e) => setSubjects(subjects.map((x) => x.id === sub.id ? { ...x, coeff: Number(e.target.value) } : x))}
                    className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-center"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {academicTab === "rules" && (
        <div className="bg-white rounded-[24px] p-6 shadow-card grid grid-cols-1 md:grid-cols-3 gap-4">
          <div><label className="block text-xs font-semibold mb-1.5">Minimum Attendance Rate (%)</label><input type="number" value={academicRules.minAttendancePct} onChange={(e) => setAcademicRules({ ...academicRules, minAttendancePct: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1.5">Absence Justification Deadline (Days)</label><input type="number" value={academicRules.justificationDeadlineDays} onChange={(e) => setAcademicRules({ ...academicRules, justificationDeadlineDays: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1.5">Max Unjustified Absences / Term</label><input type="number" value={academicRules.maxUnjustifiedAbsences} onChange={(e) => setAcademicRules({ ...academicRules, maxUnjustifiedAbsences: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
        </div>
      )}
    </div>
  );
}
