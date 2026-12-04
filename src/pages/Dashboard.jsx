import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";
import { formatDZD } from "../utils/format";

export default function Dashboard() {
  const {
    setActivePage,
    schoolConfig,
    auditLog,
    students,
    setStudentView,
    teachers,
    staff,
    classesList,
    setAttendanceView,
    notifications,
    absentCountToday,
    totalCollected,
    totalExpected,
    totalExpenses,
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink-primary">
            Good morning,{" "}
            <span className="bg-[#FFF033] px-2.5 py-0.5 rounded-lg inline-block">{schoolConfig.director}</span>
          </h1>
          <p className="text-sm text-slate-700 mt-1">{schoolConfig.name} · CEM & Lycée Overview</p>
        </div>
        <div className="flex gap-2.5">
          <button onClick={() => setActivePage("reports")} className="bg-white border border-slate-200 text-ink-primary px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm hover:bg-slate-50">
            View Reports
          </button>
          <button onClick={() => { setActivePage("students"); setStudentView("form"); }} className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm hover:bg-brand-hover">
            + New Student
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-[24px] p-5 shadow-card grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          ["Register Student", () => { setActivePage("students"); setStudentView("form"); }],
          ["Record Absences", () => { setActivePage("attendance"); setAttendanceView("record"); }],
          ["Publish Notice", () => setActivePage("communication")],
          ["Record Payment (DZD)", () => setActivePage("finance")],
        ].map(([label, action]) => (
          <button key={label} onClick={action} className="action-tile-grad text-white rounded-2xl py-5 px-4 flex flex-col items-center justify-center gap-2.5 hover:scale-[1.02] transition shadow-sm">
            <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-lg font-bold">+</span>
            <span className="text-sm font-semibold">{label}</span>
          </button>
        ))}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          ["Total Students (CEM)", `${473 + students.length}`, "CEM & Lycée", "bg-emerald-50 text-emerald-700"],
          ["Teachers & Staff", `${teachers.length + staff.length}`, `${teachers.length} Teachers · ${staff.length} Staff`, "bg-blue-50 text-brand-primary"],
          ["Active CEM Classes", `${classesList.length}`, "Groups 1 & 2", "bg-slate-100 text-slate-600"],
          ["Absence Rate", "4.6%", `${absentCountToday} absent in roll call`, "bg-red-50 text-red-700"],
        ].map(([lbl, val, badge, cls]) => (
          <div key={lbl} className="bg-white rounded-[24px] p-5 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-ink-secondary">{lbl}</span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${cls}`}>{badge}</span>
            </div>
            <div className="text-3xl font-bold text-ink-primary">{val}</div>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-[24px] p-6 shadow-card space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-base text-ink-primary">Weekly Absences (Sun – Thu)</h3>
            <span className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-semibold">4.6% Average</span>
          </div>
          <div className="grid grid-cols-5 gap-4 items-end pt-2">
            {[["Sun", 4], ["Mon", 5], ["Tue", 3], ["Wed", 7], ["Thu", 4]].map(([d, pct]) => (
              <div key={d} className="flex flex-col items-center gap-2">
                <span className="text-xs font-semibold text-ink-secondary">{pct}%</span>
                <div className="w-full max-w-[48px] h-40 bg-slate-100 rounded-xl flex items-end overflow-hidden">
                  <div style={{ height: `${pct * 10}%` }} className={`w-full rounded-xl ${d === "Wed" ? "bg-red-500" : "bg-amber-400"}`} />
                </div>
                <span className="text-xs font-medium text-ink-secondary">{d}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-[24px] p-6 shadow-card space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-base text-ink-primary">Tuition Collection (Term 1)</h3>
            <span className="bg-slate-100 text-ink-primary px-3 py-1 rounded-full text-xs font-semibold">{formatDZD(totalExpected)}</span>
          </div>
          <div className="space-y-5 pt-2">
            {[
              ["Collected Payments", `${formatDZD(totalCollected)}`, Math.round((totalCollected / (totalExpected || 1)) * 100), "bg-brand-primary"],
              ["Pending / Overdue", `${formatDZD(totalExpected - totalCollected)}`, Math.round(((totalExpected - totalCollected) / (totalExpected || 1)) * 100), "bg-amber-500"],
              ["School Expenses", `${formatDZD(totalExpenses)}`, 35, "bg-slate-700"],
            ].map(([lbl, amt, pct, barCls]) => (
              <div key={lbl} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-ink-secondary">{lbl}</span>
                  <span className="font-semibold text-ink-primary">{amt}</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div style={{ width: `${Math.min(100, pct)}%` }} className={`h-full rounded-full ${barCls}`} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Important System Actions & Sent Notifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-white rounded-[24px] p-6 shadow-card space-y-3">
          <h3 className="font-semibold text-base text-ink-primary">Recent System Actions (Audit)</h3>
          {auditLog.slice(0, 4).map((log) => (
            <div key={log.id} className="bg-slate-50 rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-ink-primary">{log.action}</div>
                <div className="text-xs text-ink-secondary mt-0.5">{log.actor} · {log.module}</div>
              </div>
              <span className="bg-blue-50 text-brand-primary px-2.5 py-1 rounded-full text-[11px] font-semibold shrink-0">{log.time}</span>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-[24px] p-6 shadow-card space-y-3">
          <h3 className="font-semibold text-base text-ink-primary">Recent Announcements & Alerts</h3>
          {notifications.slice(0, 4).map((n) => (
            <div key={n.id} className="bg-slate-50 rounded-2xl p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold text-ink-primary">{n.title}</div>
                <div className="text-xs text-ink-secondary mt-0.5">{n.audience} · {n.time}</div>
              </div>
              <Badge status={n.type} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
