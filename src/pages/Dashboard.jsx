import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";
import { formatDZD } from "../utils/format";
import { UserPlus, SquareCheck, SquarePen, CreditCard } from "lucide-react";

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
    currentRole,
    allowedModules,
    users,
    t,
  } = useApp();

  const activeUserName = users.find((u) => u.role === currentRole)?.name || schoolConfig.director;

  const canSeeAttendance = allowedModules.includes("attendance");
  const canSeeFinance = allowedModules.includes("finance");
  const canSeeStudents = allowedModules.includes("students") || ["Director", "Admin", "Accountant", "IT Admin"].includes(currentRole);
  const canSeeAudit = ["Director", "Admin", "Accountant", "IT Admin"].includes(currentRole);
  const canSeeReports = allowedModules.includes("reports");

  const quickActions = [
    allowedModules.includes("students") && [t.registerStudent, UserPlus, () => { setActivePage("students"); setStudentView("form"); }],
    canSeeAttendance && [t.recordAbsences, SquareCheck, () => { setActivePage("attendance"); setAttendanceView("record"); }],
    allowedModules.includes("communication") && [t.publishNotice, SquarePen, () => setActivePage("communication")],
    canSeeFinance && [t.recordPayment, CreditCard, () => setActivePage("finance")],
  ].filter(Boolean);

  const kpiCards = [
    canSeeStudents && [t.totalStudents, `${470 + students.length}`, "CEM & Lycée", "bg-emerald-50 text-emerald-700"],
    [t.teachersStaff, `${teachers.length + staff.length}`, `${teachers.length} Teachers · ${staff.length} Staff`, "bg-blue-50 text-brand-primary"],
    ["Active Classes", `${classesList.length}`, "CEM & Lycée", "bg-slate-100 text-slate-600"],
    canSeeAttendance && [t.absenceRate, "4.6%", `${absentCountToday} absent in roll call`, "bg-red-50 text-red-700"],
  ].filter(Boolean);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink-primary">
            {t.goodMorning}{" "}
            <span className="bg-[#FFF033] px-2.5 py-0.5 rounded-lg inline-block">{activeUserName}</span>
          </h1>
          <p className="text-sm text-slate-700 mt-1">{schoolConfig.name} · {t.overviewSub}</p>
        </div>
        <div className="flex gap-2.5">
          {canSeeReports && (
            <button onClick={() => setActivePage("reports")} className="bg-white border border-slate-200 text-ink-primary px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm hover:bg-slate-50">
              {t.viewReports}
            </button>
          )}
          {allowedModules.includes("students") && (
            <button onClick={() => { setActivePage("students"); setStudentView("form"); }} className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm hover:bg-brand-hover">
              {t.newStudent}
            </button>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {quickActions.length > 0 && (
        <div className={`bg-white rounded-[24px] p-5 shadow-card grid grid-cols-2 md:grid-cols-${Math.min(4, quickActions.length)} gap-4`}>
          {quickActions.map(([label, Icon, action]) => (
            <button key={label} onClick={action} className="action-tile-grad text-white rounded-2xl py-5 px-4 flex flex-col items-center justify-center gap-2.5 hover:scale-[1.02] transition shadow-sm">
              <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
              </span>
              <span className="text-sm font-semibold">{label}</span>
            </button>
          ))}
        </div>
      )}

      {/* KPIs */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-${kpiCards.length} gap-4`}>
        {kpiCards.map(([lbl, val, badge, cls]) => (
          <div key={lbl} className="bg-white rounded-[24px] p-5 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-ink-secondary">{lbl}</span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${cls}`}>{badge}</span>
            </div>
            <div className="text-3xl font-bold text-ink-primary">{val}</div>
          </div>
        ))}
      </div>

      {/* Main Dashboard Grid: Left/Center Charts (8 cols) + Right Activity Column (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left / Center Area (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Top Row: Students Donut + Weekly Attendance Grouped Bars */}
          {(canSeeStudents || canSeeAttendance) && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Students Donut Widget */}
            {canSeeStudents && (
            <div className={`${canSeeAttendance ? "md:col-span-5" : "md:col-span-12"} bg-white rounded-[24px] p-6 shadow-card flex flex-col justify-between space-y-4`}>
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-base text-ink-primary">{t.students}</h3>
                <span className="bg-slate-100 text-ink-secondary px-2.5 py-1 rounded-full text-[11px] font-semibold">CEM & Lycée</span>
              </div>
              <div className="flex items-center justify-center py-2">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                    <circle cx="60" cy="60" r="46" fill="none" stroke="#e2e8f0" strokeWidth="14" />
                    <circle
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="14"
                      strokeDasharray={`${2 * Math.PI * 46 * 0.55} ${2 * Math.PI * 46}`}
                      strokeLinecap="round"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="30"
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="10"
                      strokeDasharray={`${2 * Math.PI * 30 * 0.45} ${2 * Math.PI * 30}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-lg font-bold text-ink-primary">{470 + students.length}</span>
                    <span className="text-[10px] font-medium text-ink-secondary">Total</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-sky-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-ink-primary">{Math.round((470 + students.length) * 0.55)}</div>
                    <div className="text-[11px] text-ink-secondary">{t.boys} (55%)</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-indigo-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-ink-primary">{Math.round((470 + students.length) * 0.45)}</div>
                    <div className="text-[11px] text-ink-secondary">{t.girls} (45%)</div>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Attendance Grouped Bar Chart */}
            {canSeeAttendance && (
            <div className={`${canSeeStudents ? "md:col-span-7" : "md:col-span-12"} bg-white rounded-[24px] p-6 shadow-card space-y-4`}>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-semibold text-base text-ink-primary">{t.attendanceTitle}</h3>
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="flex items-center gap-1.5 text-ink-secondary"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" />{t.present}</span>
                  <span className="flex items-center gap-1.5 text-ink-secondary"><span className="w-2.5 h-2.5 rounded-full bg-indigo-300" />{t.absent}</span>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-3 items-end pt-3">
                {[
                  ["Sun", 96, 4],
                  ["Mon", 95, 5],
                  ["Tue", 97, 3],
                  ["Wed", 93, 7],
                  ["Thu", 96, 4],
                ].map(([d, present, absent]) => (
                  <div key={d} className="flex flex-col items-center gap-1.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold">
                      <span className="text-sky-600">{present}%</span>
                      <span className="text-indigo-500">{absent}%</span>
                    </div>
                    <div className="w-full h-36 flex items-end justify-center gap-1.5">
                      <div className="w-4 bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden" title={`Present: ${present}%`}>
                        <div style={{ height: `${present}%` }} className="w-full bg-sky-400 rounded-t-lg" />
                      </div>
                      <div className="w-4 bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden" title={`Absent: ${absent}%`}>
                        <div style={{ height: `${absent * 6}%` }} className="w-full bg-indigo-300 rounded-t-lg" />
                      </div>
                    </div>
                    <span className="text-xs font-medium text-ink-secondary">{d}</span>
                  </div>
                ))}
              </div>
            </div>
            )}
          </div>
          )}

          {/* Bottom Row: Finance Line Graph */}
          {canSeeFinance && (
          <div className="bg-white rounded-[24px] p-6 shadow-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-base text-ink-primary">{t.financeTitle}</h3>
                <p className="text-xs text-ink-secondary mt-0.5">
                  {t.collected}: <span className="font-semibold text-ink-primary">{formatDZD(totalCollected)}</span> · {t.expenses}: <span className="font-semibold text-ink-primary">{formatDZD(totalExpenses)}</span>
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-sky-600"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" />{t.income}</span>
                <span className="flex items-center gap-1.5 text-indigo-600"><span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />{t.expense}</span>
                <button onClick={() => setActivePage("finance")} className="text-brand-primary hover:underline">{t.details}</button>
              </div>
            </div>
            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 600 170" className="w-full h-44 min-w-[460px]">
                {/* Horizontal grid lines + Y-axis DZD labels */}
                {[
                  [30, "300k"],
                  [70, "200k"],
                  [110, "100k"],
                  [145, "0"],
                ].map(([y, label]) => (
                  <g key={y}>
                    <text x="26" y={y + 3} fontSize="10" fill="#94a3b8" textAnchor="end">{label}</text>
                    <line x1="34" y1={y} x2="585" y2={y} stroke="#f1f5f9" strokeWidth="1.5" />
                  </g>
                ))}
                {/* Income smooth curve */}
                <path
                  d="M 45 110 C 95 60, 145 95, 195 75 C 245 55, 295 105, 345 45 C 395 25, 445 85, 495 50 C 535 35, 565 45, 580 40"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Expense smooth curve */}
                <path
                  d="M 45 125 C 95 115, 145 130, 195 105 C 245 120, 295 135, 345 110 C 395 125, 445 105, 495 120 C 535 115, 565 125, 580 118"
                  fill="none"
                  stroke="#a5b4fc"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Month labels */}
                {["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((m, idx) => (
                  <text key={m} x={45 + idx * 59} y="164" fontSize="11" fill="#64748b" textAnchor="middle">{m}</text>
                ))}
              </svg>
            </div>
          </div>
          )}
        </div>

        {/* Right Column (4 cols): Announcements & Recent System Actions */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-white rounded-[24px] p-5 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-ink-primary">{t.announcements}</h3>
              <button onClick={() => setActivePage("communication")} className="text-[11px] font-semibold text-brand-primary hover:underline">{t.viewAll}</button>
            </div>
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="bg-slate-50 rounded-2xl p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink-primary truncate">{n.title}</span>
                  <span className="text-[10px] text-ink-secondary shrink-0">{n.time}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-ink-secondary truncate">{n.audience}</span>
                  <Badge status={n.type} />
                </div>
              </div>
            ))}
          </div>

          {canSeeAudit && (
          <div className="bg-white rounded-[24px] p-5 shadow-card space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-ink-primary">{t.recentActions}</h3>
              <span className="text-[11px] font-semibold text-brand-primary">{t.audit}</span>
            </div>
            {auditLog.slice(0, 3).map((log) => (
              <div key={log.id} className="bg-slate-50 rounded-2xl p-3 flex items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink-primary truncate">{log.action}</div>
                  <div className="text-[11px] text-ink-secondary mt-0.5">{log.actor} · {log.module}</div>
                </div>
                <span className="bg-blue-50 text-brand-primary px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0">{log.time}</span>
              </div>
            ))}
          </div>
          )}
        </div>
      </div>
    </div>
  );
}
