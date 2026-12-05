import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import TimetableGrid from "../components/TimetableGrid";
import { Card, PageHeader, Field, Input, Select, Button, Async, useLoad, Empty } from "../components/ui";
import { DAYS } from "../data/constants";

const EMPTY = { class_subject_id: "", day_of_week: "Sunday", start_time: "08:00", end_time: "09:00", room_number: "" };

export default function Timetable() {
  const { user, meta, run, notify } = useApp();
  const isAdmin = user.role === "Admin";
  const [classId, setClassId] = useState("");
  const [form, setForm] = useState(EMPTY);

  // Admin picks a class; a teacher sees their own weekly schedule.
  useEffect(() => { if (isAdmin && !classId && meta.classes.length) setClassId(String(meta.classes[0].class_id)); }, [isAdmin, classId, meta.classes]);

  const slots = useLoad(() => (isAdmin ? (classId ? api.get("timetable", { class_id: classId }) : Promise.resolve({ slots: [] })) : api.get("timetable")), [classId, isAdmin]);
  const assignments = useLoad(() => (isAdmin && classId ? api.get("class-subjects", { class_id: classId }) : Promise.resolve({ class_subjects: [] })), [classId, isAdmin]);

  const className = meta.classes.find((c) => String(c.class_id) === classId)?.class_name;
  const csOptions = assignments.data?.class_subjects || [];
  const s = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const add = async (e) => {
    e.preventDefault();
    if (!form.class_subject_id) return notify("Choose a subject and teacher first.", "error");
    const ok = await run(() => api.post("timetable", { ...form, class_subject_id: Number(form.class_subject_id) }), "Lesson added to the timetable.");
    if (ok) slots.reload();
  };
  const remove = async (slot) => {
    if (!window.confirm(`Remove ${slot.subject_name} on ${slot.day_of_week} at ${slot.start_time}?`)) return;
    if (await run(() => api.del(`timetable/${slot.timetable_id}`), "Lesson removed.")) slots.reload();
  };
  const exportCsv = () => {
    const list = slots.data?.slots || [];
    const csv = ["Day,Start,End,Class,Subject,Teacher,Room", ...list.map((x) => [x.day_of_week, x.start_time, x.end_time, x.class_name, x.subject_name, x.teacher_name, x.room_number || ""].map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `timetable-${className || "teacher"}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  return (
    <div className="space-y-5">
      <PageHeader title={isAdmin ? `Timetable${className ? ` · ${className}` : ""}` : "My Timetable"} subtitle={isAdmin ? "Weekly schedule for the selected class." : "Your weekly lessons across all classes."}>
        {isAdmin && (
          <select value={classId} onChange={(e) => setClassId(e.target.value)} className="bg-white rounded-full px-4 py-2 text-xs font-semibold">
            {meta.classes.map((c) => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}
          </select>
        )}
        <Button variant="light" onClick={exportCsv}>Export CSV</Button>
        <Button variant="dark" onClick={() => window.print()}>Print</Button>
      </PageHeader>

      {isAdmin && (
        <Card className="no-print">
          <h3 className="font-semibold text-sm mb-3">Add a lesson</h3>
          {classId && csOptions.length === 0 && !assignments.loading ? (
            <p className="text-sm text-amber-700 bg-amber-50 rounded-xl px-4 py-3">No subject/teacher is assigned to {className} yet. Go to <b>Teachers → Teaching assignments</b> first.</p>
          ) : (
            <form onSubmit={add} className="grid grid-cols-2 lg:grid-cols-6 gap-2.5 items-end">
              <Field label="Subject · Teacher" className="col-span-2">
                <Select value={form.class_subject_id} onChange={s("class_subject_id")}><option value="">Choose…</option>{csOptions.map((c) => <option key={c.class_subject_id} value={c.class_subject_id}>{c.subject_name} — {c.teacher_name}</option>)}</Select>
              </Field>
              <Field label="Day"><Select value={form.day_of_week} onChange={s("day_of_week")}>{DAYS.map((d) => <option key={d}>{d}</option>)}</Select></Field>
              <Field label="From"><Input type="time" value={form.start_time} onChange={s("start_time")} /></Field>
              <Field label="To"><Input type="time" value={form.end_time} onChange={s("end_time")} /></Field>
              <Field label="Room"><Input value={form.room_number} onChange={s("room_number")} placeholder="R204" /></Field>
              <div className="col-span-2 lg:col-span-6 flex justify-end"><Button type="submit">+ Add lesson</Button></div>
            </form>
          )}
          <p className="text-[11px] text-slate-400 mt-2">The server blocks double-booking of the same class, teacher or room.</p>
        </Card>
      )}

      <Card>
        <Async state={slots}>
          {({ slots: list }) => list.length === 0
            ? <Empty title="No lessons scheduled" text={isAdmin ? "Add the first lesson above." : "You have no lessons yet. The administration schedules them."} />
            : <TimetableGrid slots={list} mode={isAdmin ? "class" : "teacher"} onDelete={isAdmin ? remove : undefined} />}
        </Async>
      </Card>
    </div>
  );
}
