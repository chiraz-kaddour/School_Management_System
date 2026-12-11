import { useApp } from "../context/AppContext";
import { money } from "../utils/money";
import { api } from "../utils/api";
import Badge from "../components/Badge";
import { Card, PageHeader, Async, useLoad, Empty } from "../components/ui";
import { fmtDate, fmtDateTime } from "../utils/format";
import { UserPlus, SquareCheck, SquarePen, CalendarDays } from "lucide-react";

const Kpi = ({ label, value, sub, tone }) => (
  <div className="panel p-5 space-y-3">
    <div className="flex items-center justify-between"><span className="text-xs font-medium text-ink-secondary">{label}</span>{sub && <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${tone}`}>{sub}</span>}</div>
    <div className="text-3xl font-bold text-ink-primary">{value}</div>
  </div>
);

function AnnouncementsBox({ items, go }) {
  return (
    <div className="panel p-5 space-y-3">
      <div className="flex items-center justify-between"><h3 className="font-semibold text-sm">Latest announcements</h3><button onClick={go} className="text-[11px] font-semibold text-brand-primary hover:underline">View all</button></div>
      {items.length === 0 ? <p className="text-xs text-slate-400">Nothing published yet.</p> : items.map((n) => (
        <div key={n.announcement_id} className="bg-slate-50 rounded-2xl p-3 space-y-1">
          <div className="flex justify-between gap-2"><span className="text-xs font-semibold truncate">{n.title}</span><Badge status={n.priority} /></div>
          <span className="text-[10px] text-ink-secondary">{fmtDateTime(n.published_at)}</span>
        </div>
      ))}
    </div>
  );
}

function AdminDashboard({ d, go }) {
  const c = d.counts;
  const maxStudents = Math.max(1, ...d.students_per_class.map((x) => Number(x.students)));
  const actions = [["Register student", UserPlus, "students"], ["Take attendance", SquareCheck, "attendance"], ["Publish notice", SquarePen, "communication"], ["Timetable", CalendarDays, "timetable"]];
  return (
    <>
      <div className="panel p-5 grid grid-cols-2 md:grid-cols-4 gap-3">
        {actions.map(([label, Icon, page]) => (
          <button key={label} onClick={() => go(page)} className="bg-[#f1fbfb] border border-[#e2f5f5] text-[#168f99] rounded-xl py-4 px-3 flex flex-col items-center gap-2 hover:bg-[#e7f8f8] transition">
            <Icon className="w-[18px] h-[18px]" /><span className="text-sm font-semibold">{label}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <Kpi label="Students" value={c.students} sub={c.unassigned_students ? `${c.unassigned_students} without class` : "all in a class"} tone={c.unassigned_students ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"} />
        <Kpi label="Teachers" value={c.teachers} sub="active" tone="bg-blue-50 text-brand-primary" />
        <Kpi label="Parents" value={c.parents} sub="active" tone="bg-violet-50 text-violet-700" />
        <Kpi label="Classes" value={c.classes} sub="total" tone="bg-slate-100 text-slate-600" />
      </div>
      {d.finance && (
        <button onClick={() => go("finance")} className="w-full text-left panel p-5 grid grid-cols-2 md:grid-cols-4 gap-4 hover:shadow-md transition">
          <div className="col-span-2 md:col-span-1"><div className="text-xs font-medium text-ink-secondary">Finance</div><div className="text-sm font-bold text-brand-primary mt-1">Open finance →</div></div>
          <div><div className="text-[11px] text-slate-400">Collected this month</div><div className="text-lg font-bold text-emerald-700">{money(d.finance.collected_this_month)}</div></div>
          <div><div className="text-[11px] text-slate-400">Outstanding</div><div className="text-lg font-bold text-amber-600">{money(d.finance.outstanding)}</div></div>
          <div><div className="text-[11px] text-slate-400">Overdue</div><div className={`text-lg font-bold ${d.finance.overdue > 0 ? "text-red-600" : "text-slate-800"}`}>{money(d.finance.overdue)}</div><div className="text-[11px] text-slate-400">{d.finance.overdue_invoices} invoice(s)</div></div>
        </button>
      )}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          <div className="panel p-6 space-y-4">
            <h3 className="font-semibold">Students per class</h3>
            {d.students_per_class.length === 0 ? <Empty title="No classes yet" /> : d.students_per_class.map((x) => (
              <div key={x.class_name} className="flex items-center gap-3 text-xs">
                <span className="w-16 font-semibold">{x.class_name}</span>
                <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-sky-400 rounded-full" style={{ width: `${(x.students / maxStudents) * 100}%` }} /></div>
                <span className="w-10 text-right font-bold">{x.students}</span>
              </div>
            ))}
          </div>
          <div className="panel p-6 space-y-4">
            <h3 className="font-semibold">Attendance — latest recorded days</h3>
            {d.attendance_days.length === 0 ? <Empty title="No attendance recorded yet" /> : (
              <div className="grid grid-cols-5 gap-3 items-end">
                {d.attendance_days.map((x) => {
                  const total = x.present + x.absent + x.late + x.excused || 1;
                  const pct = Math.round(((x.present + x.late) / total) * 100);
                  return (
                    <div key={x.attendance_date} className="flex flex-col items-center gap-1.5">
                      <span className="text-[11px] font-bold text-sky-600">{pct}%</span>
                      <div className="w-8 h-32 bg-slate-100 rounded-t-lg flex items-end overflow-hidden"><div style={{ height: `${pct}%` }} className="w-full bg-sky-400 rounded-t-lg" /></div>
                      <span className="text-[10px] text-ink-secondary text-center">{fmtDate(x.attendance_date).slice(0, 6)}</span>
                      <span className="text-[10px] text-red-500">{x.absent} absent</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
        <div className="lg:col-span-4 space-y-5">
          <AnnouncementsBox items={d.announcements} go={() => go("communication")} />
          <div className="panel p-5 space-y-3">
            <h3 className="font-semibold text-sm">Recently registered</h3>
            {d.recent_accounts.map((a) => (
              <div key={a.login_code + a.full_name} className="bg-slate-50 rounded-2xl p-3 flex items-center justify-between gap-2">
                <div className="min-w-0"><div className="text-xs font-semibold truncate">{a.full_name}</div><div className="text-[11px] text-ink-secondary">{a.role}</div></div>
                <span className="font-mono text-[10px] bg-blue-50 text-brand-primary px-2 py-0.5 rounded-full">{a.login_code}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

function TeacherDashboard({ d, go }) {
  const c = d.counts;
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <Kpi label="My classes" value={c.classes} sub="teaching" tone="bg-blue-50 text-brand-primary" />
        <Kpi label="My students" value={c.students} sub="in my classes" tone="bg-emerald-50 text-emerald-700" />
        <Kpi label={`Lessons today (${d.today})`} value={c.lessons_today} sub="today" tone="bg-violet-50 text-violet-700" />
        <Kpi label="Hours per week" value={c.weekly_hours} sub="scheduled" tone="bg-slate-100 text-slate-600" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <Card className="lg:col-span-8 space-y-3">
          <div className="flex justify-between items-center"><h3 className="font-semibold">Today’s lessons</h3><button onClick={() => go("timetable")} className="text-[11px] font-semibold text-brand-primary hover:underline">Full timetable</button></div>
          {d.lessons_today.length === 0 ? <Empty title="No lessons today" /> : d.lessons_today.map((l) => (
            <div key={l.timetable_id} className="bg-slate-50 rounded-xl p-3 flex justify-between items-center text-sm">
              <div><b>{l.subject_name}</b> <span className="text-xs text-ink-secondary">· {l.class_name}</span></div>
              <span className="text-xs font-bold text-brand-primary">{l.start_time}–{l.end_time}{l.room_number ? ` · ${l.room_number}` : ""}</span>
            </div>
          ))}
        </Card>
        <div className="lg:col-span-4"><AnnouncementsBox items={d.announcements} go={() => go("announcements")} /></div>
      </div>
    </>
  );
}

export default function Dashboard() {
  const { user, go, t } = useApp();
  const data = useLoad(() => api.get("dashboard"), []);
  return (
    <div className="space-y-5">
      <PageHeader title={<>{t.hello} <span className="text-[#159ca6]">{user.name}</span></>} subtitle={user.role === "Admin" ? "School overview" : "Your teaching overview"} />
      <Async state={data}>{(d) => (d.role === "Admin" ? <AdminDashboard d={d} go={go} /> : <TeacherDashboard d={d} go={go} />)}</Async>
    </div>
  );
}
