import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import Badge from "../components/Badge";
import { Card, PageHeader, Tabs, Input, Button, Table, Async, useLoad, Empty } from "../components/ui";
import { todayISO, fmtDate } from "../utils/format";

const STATUSES = ["Present", "Absent", "Late", "Excused"];
const ACTIVE = { Present: "bg-emerald-600 text-white", Absent: "bg-red-600 text-white", Late: "bg-amber-500 text-white", Excused: "bg-blue-600 text-white" };

function RollCall({ classId, date, setDate }) {
  const { run } = useApp();
  const [rec, setRec] = useState({});
  const sheet = useLoad(() => (classId ? api.get("attendance/roll", { class_id: classId, date }) : Promise.resolve(null)), [classId, date]);

  useEffect(() => {
    const next = {};
    (sheet.data?.students || []).forEach((s) => { next[s.student_id] = { status: s.status || "Present", notes: s.notes || "" }; });
    setRec(next);
  }, [sheet.data]);

  const students = sheet.data?.students || [];
  const set = (id, patch) => setRec({ ...rec, [id]: { ...rec[id], ...patch } });
  const markAll = (status) => { const n = {}; students.forEach((s) => { n[s.student_id] = { ...rec[s.student_id], status }; }); setRec(n); };
  const save = async () => {
    const records = students.map((s) => ({ student_id: s.student_id, status: rec[s.student_id]?.status || "Present", notes: rec[s.student_id]?.notes || "" }));
    const r = await run(() => api.post("attendance/roll", { class_id: Number(classId), date, records }));
    if (r && r.message) { sheet.reload(); }
    return r;
  };
  const alreadyTaken = students.some((s) => s.status);

  if (!classId) return <Empty title="Choose a class" />;
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2"><label className="text-xs font-semibold">Date</label><Input type="date" max={todayISO()} value={date} onChange={(e) => setDate(e.target.value)} className="!w-44" /></div>
        <div className="flex gap-2 items-center">
          {alreadyTaken && <span className="text-xs text-emerald-700 font-semibold">Already recorded for this date (editing)</span>}
          <Button variant="dark" onClick={() => markAll("Present")}>Mark all present</Button>
        </div>
      </div>
      <Async state={sheet}>
        {() => students.length === 0 ? <Empty title="No students in this class" /> : (
          <>
            <div className="space-y-2">
              {students.map((s) => {
                const e = rec[s.student_id] || { status: "Present", notes: "" };
                return (
                  <div key={s.student_id} className="bg-slate-50 rounded-xl p-3 flex flex-wrap items-center gap-3 justify-between">
                    <div className="min-w-[160px]"><div className="text-sm font-semibold">{s.full_name}</div><div className="text-xs text-ink-secondary font-mono">{s.student_number}</div></div>
                    <div className="flex gap-1.5 flex-wrap">
                      {STATUSES.map((o) => <button key={o} onClick={() => set(s.student_id, { status: o })} className={`px-3.5 py-1.5 rounded-full text-xs font-semibold ${e.status === o ? ACTIVE[o] : "bg-white text-ink-secondary border border-slate-200"}`}>{o}</button>)}
                    </div>
                    {e.status !== "Present" && <input value={e.notes} onChange={(ev) => set(s.student_id, { notes: ev.target.value })} placeholder="Note / justification (optional)" className="w-full md:w-72 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs" />}
                  </div>
                );
              })}
            </div>
            <div className="flex justify-end"><Button onClick={save}>Save attendance</Button></div>
            <p className="text-[11px] text-slate-400">Parents are notified automatically when their child is marked Absent.</p>
          </>
        )}
      </Async>
    </Card>
  );
}

function Overview({ classId }) {
  const sum = useLoad(() => (classId ? api.get("attendance/summary", { class_id: classId }) : Promise.resolve(null)), [classId]);
  if (!classId) return <Empty title="Choose a class" />;
  return (
    <Async state={sum}>
      {({ students, days }) => (
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold mb-3">Per student (all recorded days)</h3>
            {students.length === 0 ? <Empty title="No students" /> : (
              <Table head={["Student", "Present", "Late", "Excused", "Absent", "Rate"]}>
                {students.map((s) => (
                  <tr key={s.student_id}><td className="py-3 px-4"><div className="font-semibold">{s.full_name}</div><div className="text-xs font-mono text-ink-secondary">{s.student_number}</div></td>
                    <td className="py-3 px-4">{s.present}</td><td className="py-3 px-4">{s.late}</td><td className="py-3 px-4">{s.excused}</td><td className="py-3 px-4 font-semibold text-red-600">{s.absent}</td>
                    <td className="py-3 px-4 font-bold">{s.rate === null ? "—" : `${s.rate}%`}</td></tr>
                ))}
              </Table>
            )}
            <p className="text-[11px] text-slate-400 mt-2">Rate = (present + late) ÷ recorded days.</p>
          </Card>
          <Card>
            <h3 className="font-semibold mb-3">Last 30 days</h3>
            {days.length === 0 ? <Empty title="No attendance recorded yet" /> : (
              <Table head={["Date", "Present", "Late", "Excused", "Absent"]}>
                {days.map((d) => <tr key={d.attendance_date}><td className="py-2.5 px-4 font-semibold">{fmtDate(d.attendance_date)}</td><td className="py-2.5 px-4">{d.present}</td><td className="py-2.5 px-4">{d.late}</td><td className="py-2.5 px-4">{d.excused}</td><td className="py-2.5 px-4 text-red-600 font-semibold">{d.absent}</td></tr>)}
              </Table>
            )}
          </Card>
        </div>
      )}
    </Async>
  );
}

export default function Attendance() {
  const { meta } = useApp();
  const [tab, setTab] = useState("roll");
  const [classId, setClassId] = useState("");
  const [date, setDate] = useState(todayISO());
  useEffect(() => { if (!classId && meta.classes.length) setClassId(String(meta.classes[0].class_id)); }, [classId, meta.classes]);
  return (
    <div className="space-y-5">
      <PageHeader title="Attendance" subtitle="One record per student per school day.">
        <select value={classId} onChange={(e) => setClassId(e.target.value)} className="bg-white rounded-full px-4 py-2 text-xs font-semibold">
          {meta.classes.map((c) => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}
        </select>
        <Tabs value={tab} onChange={setTab} tabs={[["roll", "Roll call"], ["overview", "History & rates"]]} />
      </PageHeader>
      {tab === "roll" ? <RollCall classId={classId} date={date} setDate={setDate} /> : <Overview classId={classId} />}
    </div>
  );
}
