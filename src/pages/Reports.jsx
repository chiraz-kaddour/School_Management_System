import { useApp } from "../context/AppContext";
import { formatDZD } from "../utils/format";

export default function Reports() {
  const {
    teachers,
    classesList,
    totalCollected,
    totalExpected,
  } = useApp();

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink-primary">Reports & Statistics</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="bg-white rounded-[24px] p-6 shadow-card space-y-3">
          <h3 className="font-semibold">Student Enrollment Tracking (CEM & Lycée)</h3>
          {classesList.map((c) => (
            <div key={c.id} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold"><span>{c.name} ({c.level})</span><span>{c.studentsCount} students</span></div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div style={{ width: `${Math.min(100, c.studentsCount * 3)}%` }} className="h-full bg-brand-primary rounded-full" /></div>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[24px] p-6 shadow-card space-y-3">
          <h3 className="font-semibold">Teacher Workload Analysis</h3>
          {teachers.map((t) => (
            <div key={t.id} className="bg-slate-50 rounded-xl p-3 flex justify-between items-center text-xs">
              <div><div className="font-semibold">{t.name}</div><div className="text-ink-secondary">{t.subject} · {t.classes.join(", ")}</div></div>
              <span className="bg-brand-tint text-brand-primary px-3 py-1 rounded-full font-bold">{t.hoursPerWeek} hrs/wk</span>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[24px] p-6 shadow-card space-y-3">
          <h3 className="font-semibold">Attendance Statistics</h3>
          <div className="bg-slate-50 rounded-xl p-4 flex justify-between text-sm"><span>Average Weekly Attendance</span><span className="font-bold text-emerald-700">95.4%</span></div>
          <div className="bg-slate-50 rounded-xl p-4 flex justify-between text-sm"><span>Average Weekly Absences</span><span className="font-bold text-red-600">4.6%</span></div>
        </div>

        <div className="bg-white rounded-[24px] p-6 shadow-card space-y-3">
          <h3 className="font-semibold">Payment Analysis (DZD)</h3>
          <div className="bg-slate-50 rounded-xl p-4 flex justify-between text-sm"><span>Collected Tuition</span><span className="font-bold text-brand-primary">{formatDZD(totalCollected)}</span></div>
          <div className="bg-slate-50 rounded-xl p-4 flex justify-between text-sm"><span>Outstanding Balance</span><span className="font-bold text-amber-600">{formatDZD(totalExpected - totalCollected)}</span></div>
        </div>
      </div>
    </div>
  );
}
