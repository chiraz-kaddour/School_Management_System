import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import Badge from "../components/Badge";
import { Card, PageHeader, Tabs, Field, Input, Select, Textarea, Button, Table, Modal, Async, useLoad, Empty } from "../components/ui";
import { fmtDateTime, toInputDateTime, num } from "../utils/format";

const useAssignments = (cls) => useLoad(() => api.get("class-subjects"), [cls]);

function Exams() {
  const { run } = useApp();
  const list = useLoad(() => api.get("exams"), []);
  const cs = useAssignments();
  const empty = { class_subject_id: "", title: "", exam_date: "", duration_minutes: 60, total_marks: 20, description: "" };
  const [f, setF] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [grading, setGrading] = useState(null);
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const body = { ...f, class_subject_id: Number(f.class_subject_id) };
    const r = await run(() => (editId ? api.put(`exams/${editId}`, body) : api.post("exams", body)), editId ? "Exam updated." : "Exam created.");
    if (r) { setF(empty); setEditId(null); list.reload(); }
  };
  const remove = async (x) => {
    if (!window.confirm(`Delete "${x.title}" and all its grades?`)) return;
    if (await run(() => api.del(`exams/${x.exam_id}`), "Exam deleted.")) list.reload();
  };

  const options = cs.data?.class_subjects || [];
  return (
    <div className="space-y-4">
      <Card>
        <h3 className="font-semibold text-sm mb-3">{editId ? "Edit exam" : "Schedule an exam"}</h3>
        <form onSubmit={submit} className="grid grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <Field label="Class · Subject *" className="col-span-2"><Select required disabled={!!editId} value={f.class_subject_id} onChange={s("class_subject_id")}><option value="">Choose…</option>{options.map((c) => <option key={c.class_subject_id} value={c.class_subject_id}>{c.class_name} — {c.subject_name}</option>)}</Select></Field>
          <Field label="Title *" className="col-span-2"><Input required value={f.title} onChange={s("title")} placeholder="Term 1 exam" /></Field>
          <Field label="Date & time *" className="col-span-2"><Input required type="datetime-local" value={f.exam_date} onChange={s("exam_date")} /></Field>
          <Field label="Minutes"><Input type="number" min="1" value={f.duration_minutes} onChange={s("duration_minutes")} /></Field>
          <Field label="Marks *"><Input required type="number" min="1" step="0.5" value={f.total_marks} onChange={s("total_marks")} /></Field>
          <Field label="Description" className="col-span-2 lg:col-span-3"><Input value={f.description} onChange={s("description")} /></Field>
          <div className="col-span-2 flex gap-2 justify-end">{editId && <Button variant="light" onClick={() => { setEditId(null); setF(empty); }}>Cancel</Button>}<Button type="submit">{editId ? "Save exam" : "+ Create exam"}</Button></div>
        </form>
        {options.length === 0 && !cs.loading && <p className="text-xs text-amber-700 mt-2">No classes/subjects are assigned yet (Admin: Teachers → Teaching assignments).</p>}
      </Card>
      <Card>
        <Async state={list}>
          {({ exams }) => exams.length === 0 ? <Empty title="No exams yet" /> : (
            <Table minWidth={820} head={["Exam", "Class", "Date", "Marks", "Graded", ""]}>
              {exams.map((x) => (
                <tr key={x.exam_id}>
                  <td className="py-3 px-4"><div className="font-semibold">{x.title}</div><div className="text-xs text-ink-secondary">{x.subject_name} · {x.teacher_name}</div></td>
                  <td className="py-3 px-4">{x.class_name}</td><td className="py-3 px-4 text-xs">{fmtDateTime(x.exam_date)}</td><td className="py-3 px-4">{num(x.total_marks)}</td>
                  <td className="py-3 px-4">{x.graded_count} / {x.student_count}</td>
                  <td className="py-3 px-4"><div className="flex gap-1.5 justify-end flex-wrap">
                    <Button small variant="tint" onClick={() => setGrading(x)}>Enter grades</Button>
                    <Button small variant="soft" onClick={() => { setEditId(x.exam_id); setF({ class_subject_id: x.class_subject_id, title: x.title, exam_date: toInputDateTime(x.exam_date), duration_minutes: x.duration_minutes || "", total_marks: x.total_marks, description: x.description || "" }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</Button>
                    <Button small variant="danger" onClick={() => remove(x)}>Delete</Button>
                  </div></td>
                </tr>
              ))}
            </Table>
          )}
        </Async>
      </Card>
      {grading && <GradesModal exam={grading} onClose={() => { setGrading(null); list.reload(); }} />}
    </div>
  );
}

function GradesModal({ exam, onClose }) {
  const { run } = useApp();
  const sheet = useLoad(() => api.get(`exams/${exam.exam_id}/grades`), []);
  const [vals, setVals] = useState({});
  useEffect(() => {
    const n = {};
    (sheet.data?.students || []).forEach((s) => { n[s.student_id] = { marks: s.marks_obtained ?? "", remarks: s.remarks || "" }; });
    setVals(n);
  }, [sheet.data]);
  const save = async () => {
    const grades = Object.entries(vals).map(([id, v]) => ({ student_id: Number(id), marks_obtained: v.marks, remarks: v.remarks }));
    const r = await run(() => api.post(`exams/${exam.exam_id}/grades`, { grades }), "Grades saved.");
    if (r) onClose();
  };
  return (
    <Modal wide title={`Grades · ${exam.title} (${exam.class_name}) — out of ${num(exam.total_marks)}`} onClose={onClose}>
      <Async state={sheet}>
        {({ students }) => students.length === 0 ? <Empty title="No students in this class" /> : (
          <>
            <Table head={["Student", `Marks / ${num(exam.total_marks)}`, "Remarks"]}>
              {students.map((s) => (
                <tr key={s.student_id}>
                  <td className="py-2.5 px-4"><div className="font-semibold">{s.full_name}</div><div className="text-xs font-mono text-ink-secondary">{s.student_number}</div></td>
                  <td className="py-2.5 px-4"><Input type="number" min="0" max={exam.total_marks} step="0.25" value={vals[s.student_id]?.marks ?? ""} onChange={(e) => setVals({ ...vals, [s.student_id]: { ...vals[s.student_id], marks: e.target.value } })} className="!w-28" /></td>
                  <td className="py-2.5 px-4"><Input value={vals[s.student_id]?.remarks ?? ""} onChange={(e) => setVals({ ...vals, [s.student_id]: { ...vals[s.student_id], remarks: e.target.value } })} /></td>
                </tr>
              ))}
            </Table>
            <p className="text-xs text-slate-400 mt-2">Leave a mark empty if the student has not been graded.</p>
            <div className="flex justify-end gap-2 mt-3"><Button variant="light" onClick={onClose}>Cancel</Button><Button onClick={save}>Save grades</Button></div>
          </>
        )}
      </Async>
    </Modal>
  );
}

function Assignments() {
  const { run } = useApp();
  const list = useLoad(() => api.get("assignments"), []);
  const cs = useAssignments();
  const empty = { class_subject_id: "", title: "", description: "", due_date: "", total_marks: 10, status: "Published" };
  const [f, setF] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [viewing, setViewing] = useState(null);
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const body = { ...f, class_subject_id: Number(f.class_subject_id) };
    const r = await run(() => (editId ? api.put(`assignments/${editId}`, body) : api.post("assignments", body)), editId ? "Homework updated." : "Homework created.");
    if (r) { setF(empty); setEditId(null); list.reload(); }
  };
  const remove = async (x) => {
    if (!window.confirm(`Delete "${x.title}" and its submissions?`)) return;
    if (await run(() => api.del(`assignments/${x.assignment_id}`), "Homework deleted.")) list.reload();
  };
  const options = cs.data?.class_subjects || [];
  return (
    <div className="space-y-4">
      <Card>
        <h3 className="font-semibold text-sm mb-3">{editId ? "Edit homework" : "New homework"}</h3>
        <form onSubmit={submit} className="grid grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <Field label="Class · Subject *" className="col-span-2"><Select required disabled={!!editId} value={f.class_subject_id} onChange={s("class_subject_id")}><option value="">Choose…</option>{options.map((c) => <option key={c.class_subject_id} value={c.class_subject_id}>{c.class_name} — {c.subject_name}</option>)}</Select></Field>
          <Field label="Title *" className="col-span-2"><Input required value={f.title} onChange={s("title")} /></Field>
          <Field label="Due" className="col-span-2"><Input type="datetime-local" value={f.due_date} onChange={s("due_date")} /></Field>
          <Field label="Marks"><Input type="number" min="1" step="0.5" value={f.total_marks} onChange={s("total_marks")} /></Field>
          <Field label="Status"><Select value={f.status} onChange={s("status")}><option>Draft</option><option>Published</option><option>Closed</option></Select></Field>
          <Field label="Instructions" className="col-span-2 lg:col-span-4"><Textarea rows={2} value={f.description} onChange={s("description")} /></Field>
          <div className="col-span-2 lg:col-span-6 flex gap-2 justify-end">{editId && <Button variant="light" onClick={() => { setEditId(null); setF(empty); }}>Cancel</Button>}<Button type="submit">{editId ? "Save homework" : "+ Create homework"}</Button></div>
        </form>
        <p className="text-[11px] text-slate-400 mt-2">Students only see Published and Closed homework.</p>
      </Card>
      <Card>
        <Async state={list}>
          {({ assignments }) => assignments.length === 0 ? <Empty title="No homework yet" /> : (
            <Table minWidth={820} head={["Homework", "Class", "Due", "Status", "Submitted", ""]}>
              {assignments.map((x) => (
                <tr key={x.assignment_id}>
                  <td className="py-3 px-4"><div className="font-semibold">{x.title}</div><div className="text-xs text-ink-secondary">{x.subject_name}</div></td>
                  <td className="py-3 px-4">{x.class_name}</td><td className="py-3 px-4 text-xs">{fmtDateTime(x.due_date)}</td><td className="py-3 px-4"><Badge status={x.status} /></td>
                  <td className="py-3 px-4">{x.submission_count} / {x.student_count}</td>
                  <td className="py-3 px-4"><div className="flex gap-1.5 justify-end flex-wrap">
                    <Button small variant="tint" onClick={() => setViewing(x)}>Submissions</Button>
                    <Button small variant="soft" onClick={() => { setEditId(x.assignment_id); setF({ class_subject_id: x.class_subject_id, title: x.title, description: x.description || "", due_date: toInputDateTime(x.due_date), total_marks: x.total_marks ?? "", status: x.status }); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</Button>
                    <Button small variant="danger" onClick={() => remove(x)}>Delete</Button>
                  </div></td>
                </tr>
              ))}
            </Table>
          )}
        </Async>
      </Card>
      {viewing && <SubmissionsModal assignment={viewing} onClose={() => { setViewing(null); list.reload(); }} />}
    </div>
  );
}

function SubmissionsModal({ assignment, onClose }) {
  const { run } = useApp();
  const data = useLoad(() => api.get(`assignments/${assignment.assignment_id}/submissions`), []);
  const [g, setG] = useState({});
  const save = async (s) => {
    const v = g[s.submission_id] || {};
    const grade = v.grade ?? s.grade;
    if (grade === "" || grade === null || grade === undefined) return;
    if (await run(() => api.put(`submissions/${s.submission_id}`, { grade, feedback: v.feedback ?? s.feedback ?? "" }), "Grade saved.")) data.reload();
  };
  return (
    <Modal wide title={`Submissions · ${assignment.title}`} onClose={onClose}>
      <Async state={data}>
        {({ submissions }) => submissions.length === 0 ? <Empty title="No students in this class" /> : (
          <div className="space-y-2">
            {submissions.map((s) => (
              <div key={s.student_id} className="bg-slate-50 rounded-xl p-3 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div><b className="text-sm">{s.full_name}</b> <span className="text-xs font-mono text-ink-secondary">{s.student_number}</span></div>
                  {s.submission_id ? <Badge status={s.status} /> : <span className="text-xs text-amber-600 font-semibold">Not submitted</span>}
                </div>
                {s.submission_id && (
                  <>
                    <p className="text-sm bg-white rounded-lg p-2.5 whitespace-pre-wrap">{s.submission_text || "(no text)"}</p>
                    <div className="text-[11px] text-slate-400">Submitted {fmtDateTime(s.submitted_at)}</div>
                    <div className="flex flex-wrap gap-2 items-center">
                      <Input type="number" min="0" step="0.25" placeholder={`Grade / ${assignment.total_marks ?? ""}`} defaultValue={s.grade ?? ""} onChange={(e) => setG({ ...g, [s.submission_id]: { ...g[s.submission_id], grade: e.target.value } })} className="!w-32" />
                      <Input placeholder="Feedback" defaultValue={s.feedback || ""} onChange={(e) => setG({ ...g, [s.submission_id]: { ...g[s.submission_id], feedback: e.target.value } })} className="flex-1 min-w-[200px]" />
                      <Button small onClick={() => save(s)}>Save grade</Button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </Async>
    </Modal>
  );
}

export default function Learning() {
  const [tab, setTab] = useState("exams");
  return (
    <div className="space-y-5">
      <PageHeader title="Exams & Homework" subtitle="Create exams, enter grades and manage homework.">
        <Tabs value={tab} onChange={setTab} tabs={[["exams", "Exams & grades"], ["homework", "Homework"]]} />
      </PageHeader>
      {tab === "exams" ? <Exams /> : <Assignments />}
    </div>
  );
}
