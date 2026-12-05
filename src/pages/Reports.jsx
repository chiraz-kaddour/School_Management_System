import { api } from "../utils/api";
import { Card, PageHeader, Async, useLoad, Empty } from "../components/ui";
import { num } from "../utils/format";

const Row = ({ a, b, tone = "" }) => <div className="bg-slate-50 rounded-xl p-4 flex justify-between text-sm"><span>{a}</span><span className={`font-bold ${tone}`}>{b}</span></div>;

export default function Reports() {
  const data = useLoad(() => api.get("reports"), []);
  return (
    <div className="space-y-5">
      <PageHeader title="Reports & Statistics" subtitle="Live figures from the database." />
      <Async state={data}>
        {(d) => (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card className="space-y-3">
              <h3 className="font-semibold">Enrollment by class</h3>
              {d.enrollment.length === 0 ? <Empty title="No classes" /> : d.enrollment.map((c) => {
                const cap = c.capacity || Math.max(Number(c.students), 1);
                return (
                  <div key={c.class_name} className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold"><span>{c.class_name}</span><span>{c.students}{c.capacity ? ` / ${c.capacity}` : ""}</span></div>
                    <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div style={{ width: `${Math.min(100, (c.students / cap) * 100)}%` }} className="h-full bg-brand-primary rounded-full" /></div>
                  </div>
                );
              })}
            </Card>
            <Card className="space-y-3">
              <h3 className="font-semibold">Teacher workload</h3>
              {d.teacher_workload.length === 0 ? <Empty title="No teachers" /> : d.teacher_workload.map((t) => (
                <div key={t.teacher_id} className="bg-slate-50 rounded-xl p-3 flex justify-between items-center text-xs">
                  <div><div className="font-semibold">{t.full_name}</div><div className="text-ink-secondary">{t.assignments} class/subject assignment(s)</div></div>
                  <span className="bg-brand-tint text-brand-primary px-3 py-1 rounded-full font-bold">{num(t.weekly_hours)} h/week</span>
                </div>
              ))}
            </Card>
            <Card className="space-y-3">
              <h3 className="font-semibold">Attendance (all recorded days)</h3>
              <Row a="Attendance rate (present + late)" b={d.attendance.rate === null ? "—" : `${d.attendance.rate}%`} tone="text-emerald-700" />
              <Row a="Present" b={d.attendance.present} /><Row a="Late" b={d.attendance.late} tone="text-amber-600" />
              <Row a="Excused" b={d.attendance.excused} /><Row a="Absent" b={d.attendance.absent} tone="text-red-600" />
            </Card>
            <Card className="space-y-3">
              <h3 className="font-semibold">Average grade by class (out of 20)</h3>
              {d.grades_by_class.map((c) => <Row key={c.class_name} a={`${c.class_name} · ${c.grades} grade(s)`} b={c.average_out_of_20 === null ? "—" : num(c.average_out_of_20, 2)} tone="text-brand-primary" />)}
            </Card>
          </div>
        )}
      </Async>
    </div>
  );
}
