import { useEffect, useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import Badge from "../components/Badge";
import TimetableGrid from "../components/TimetableGrid";
import { ChangePasswordModal } from "./ChangePassword";
import { Card, PageHeader, Select, Textarea, Button, Table, Async, Loading, ErrorBox, useLoad, Empty } from "../components/ui";
import { fmtDate, fmtDateTime, num } from "../utils/format";
import { CalendarDays, CheckCircle2, TrendingUp, GraduationCap, FileText } from "lucide-react";

/* ---------- which student are we looking at? ---------- */
export function useChild() {
  const { user, childId, setChildId } = useApp();
  const isParent = user.role === "Parent";
  const kids = useLoad(() => (isParent ? api.get("parent/children") : Promise.resolve({ children: [] })), []);
  const children = kids.data?.children || [];
  useEffect(() => { if (isParent && !childId && children.length) setChildId(children[0].student_id); }, [isParent, childId, children, setChildId]);
  const studentId = user.role === "Student" ? user.student_id : childId;
  return { isParent, kids, children, studentId, child: children.find((c) => c.student_id === childId) };
}

export function ChildPicker({ children, value, onChange }) {
  if (children.length < 2) return null;
  return (
    <label className="text-xs font-semibold text-slate-500">Select child
      <Select value={value || ""} onChange={(e) => onChange(Number(e.target.value))} className="mt-1.5 !min-w-[220px]">
        {children.map((c) => <option key={c.student_id} value={c.student_id}>{c.full_name}{c.class_name ? ` · ${c.class_name}` : ""}</option>)}
      </Select>
    </label>
  );
}

/* ---------- sections that need a student ---------- */
function Section({ title, subtitle, eyebrow, endpoint, children }) {
  const { setChildId } = useApp();
  const { isParent, kids, children: kidList, studentId } = useChild();
  const data = useLoad(() => (studentId ? api.get(endpoint, { student_id: studentId }) : Promise.resolve(null)), [studentId, endpoint]);

  let body;
  if (kids.loading && isParent) body = <Loading />;
  else if (kids.error) body = <ErrorBox error={kids.error} onRetry={kids.reload} />;
  else if (!studentId) body = <Card><Empty title="No student linked to this account" text="Ask the school administration to link a student to your account." /></Card>;
  else body = <Async state={data}>{(d) => children(d, data.reload, studentId)}</Async>;

  return (
    <div className="space-y-5">
      <PageHeader title={title} subtitle={subtitle}>
        {isParent && <ChildPicker children={kidList} value={studentId} onChange={setChildId} />}
      </PageHeader>
      {body}
    </div>
  );
}

const Stat = ({ icon: Icon, tone, label, value, sub }) => (
  <div className="panel p-4 flex items-center gap-3">
    <div className={`w-10 h-10 rounded-xl ${tone} flex items-center justify-center shrink-0`}><Icon size={19} /></div>
    <div className="min-w-0"><p className="text-[11px] text-slate-400 font-semibold">{label}</p><p className="text-xl font-extrabold text-slate-800 truncate">{value}</p>{sub && <p className="text-[10px] text-slate-400">{sub}</p>}</div>
  </div>
);

function Overview() {
  const { user, go } = useApp();
  const { studentId } = useChild();
  const stats = useLoad(async () => {
    if (!studentId) return null;
    const [profile, att, res, tt] = await Promise.all([
      api.get("portal/profile", { student_id: studentId }), api.get("portal/attendance", { student_id: studentId }),
      api.get("portal/results", { student_id: studentId }), api.get("portal/timetable", { student_id: studentId }),
    ]);
    return { profile, att, res, tt };
  }, [studentId]);
  return (
    <Section title={user.role === "Student" ? `Hello, ${user.name.split(" ")[0]}!` : "Your child’s overview"} subtitle="A summary of school life. Use the menu for full details." endpoint="portal/profile">
      {(profile) => (
        <>
          <section className="rounded-2xl p-5 md:p-6 text-white relative overflow-hidden" style={{ background: "linear-gradient(115deg,#147f91 0%,#20b9bd 58%,#75d9d2 100%)" }}>
            <div className="relative flex flex-wrap items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center text-lg font-extrabold">{profile.student.full_name.split(" ").map((x) => x[0]).slice(0, 2).join("").toUpperCase()}</div>
                <div><p className="text-white/75 text-xs font-semibold">{user.role === "Student" ? "My student profile" : "Currently viewing"}</p><h2 className="text-xl md:text-2xl font-extrabold mt-1">{profile.student.full_name}</h2><p className="text-white/80 text-xs mt-1">{profile.student.class_name || "No class yet"}{profile.academic_year ? ` · ${profile.academic_year}` : ""}</p></div>
              </div>
              <div className="text-sm text-white/85 flex items-center gap-2"><GraduationCap size={18} /> Wahiba Help Academy</div>
            </div>
          </section>
          <Async state={stats}>
            {({ att, res, tt }) => (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <button className="text-left" onClick={() => go("my-attendance")}><Stat icon={CheckCircle2} tone="bg-emerald-50 text-emerald-600" label="Attendance rate" value={att.rate === null ? "—" : `${att.rate}%`} sub={`${att.summary.Absent} absence(s)`} /></button>
                <button className="text-left" onClick={() => go("results")}><Stat icon={TrendingUp} tone="bg-blue-50 text-blue-600" label="Average (out of 20)" value={res.average_out_of_20 === null ? "—" : num(res.average_out_of_20, 2)} sub={`${res.items.length} graded exam(s)`} /></button>
                <button className="text-left" onClick={() => go("my-timetable")}><Stat icon={CalendarDays} tone="bg-violet-50 text-violet-600" label="Lessons per week" value={tt.slots.length} sub="Open timetable" /></button>
              </div>
            )}
          </Async>
        </>
      )}
    </Section>
  );
}

function MyTimetable() {
  return (
    <Section title="Timetable" subtitle="Weekly lessons for the class." endpoint="portal/timetable">
      {(d) => (
        <Card>
          <div className="flex justify-between items-center mb-3 no-print"><h3 className="font-bold text-slate-800">{d.class_name || "No class yet"}</h3><Button variant="dark" onClick={() => window.print()}>Print</Button></div>
          {d.slots.length ? <TimetableGrid slots={d.slots} /> : <Empty title="No timetable entries" text="No lessons have been scheduled for this class yet." />}
        </Card>
      )}
    </Section>
  );
}

function MyAttendance() {
  return (
    <Section title="Attendance" subtitle="Attendance recorded by the school." endpoint="portal/attendance">
      {(d) => (
        <>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            <div className="panel p-4 col-span-2 md:col-span-1"><p className="text-xs text-slate-400 font-semibold">Attendance rate</p><p className="text-3xl font-extrabold text-slate-800 mt-1">{d.rate === null ? "—" : `${d.rate}%`}</p></div>
            {["Present", "Late", "Excused", "Absent"].map((k) => <div key={k} className="panel p-4"><p className="text-xs text-slate-400 font-semibold">{k}</p><p className="text-2xl font-extrabold text-slate-800 mt-1">{d.summary[k]}</p></div>)}
          </div>
          <Card>
            {d.items.length === 0 ? <Empty title="No attendance recorded yet" /> : (
              <Table head={["Date", "Status", "Note"]}>
                {d.items.map((i) => <tr key={i.attendance_date}><td className="py-3 px-4 font-semibold">{fmtDate(i.attendance_date)}</td><td className="py-3 px-4"><Badge status={i.status} /></td><td className="py-3 px-4 text-ink-secondary">{i.notes || "—"}</td></tr>)}
              </Table>
            )}
          </Card>
        </>
      )}
    </Section>
  );
}

function Results() {
  return (
    <Section title="Results" subtitle="Marks from graded exams." endpoint="portal/results">
      {(d) => (
        <Card>
          <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
            <h3 className="font-bold text-slate-800">Exam results</h3>
            <div className="rounded-xl bg-cyan-50 px-4 py-2"><span className="text-[10px] text-cyan-700 block">Average (out of 20)</span><b className="text-xl text-cyan-800">{d.average_out_of_20 === null ? "—" : num(d.average_out_of_20, 2)}</b></div>
          </div>
          {d.items.length === 0 ? <Empty title="No results yet" text="Results appear here once teachers enter the grades." /> : (
            <Table minWidth={640} head={["Subject", "Exam", "Date", "Mark", "Out of 20", "Remarks"]}>
              {d.items.map((i) => (
                <tr key={i.exam_id}><td className="py-3 px-4 font-semibold">{i.subject_name}</td><td className="py-3 px-4">{i.exam}</td><td className="py-3 px-4 text-xs">{fmtDate(i.exam_date)}</td>
                  <td className="py-3 px-4">{num(i.marks_obtained, 2)} / {num(i.total_marks)}</td>
                  <td className="py-3 px-4"><div className="flex items-center gap-2"><b>{i.score_out_of_20 === null ? "—" : num(i.score_out_of_20, 2)}</b>{i.score_out_of_20 !== null && <div className="h-2 w-20 rounded-full bg-slate-100 overflow-hidden"><div className="h-full bg-[#28b8ae]" style={{ width: `${i.score_out_of_20 * 5}%` }} /></div>}</div></td>
                  <td className="py-3 px-4 text-ink-secondary">{i.remarks || "—"}</td></tr>
              ))}
            </Table>
          )}
        </Card>
      )}
    </Section>
  );
}

function SubmitBox({ a, onDone }) {
  const { run } = useApp();
  const [text, setText] = useState(a.submission_text || "");
  const locked = a.submission_status === "Graded";
  const send = async () => { if (await run(() => api.post("portal/submit", { assignment_id: a.assignment_id, submission_text: text }))) onDone(); };
  if (a.assignment_status !== "Published" && !a.submission_id) return <p className="text-xs text-slate-400">Closed — no submission was made.</p>;
  return (
    <div className="space-y-2">
      <Textarea rows={3} value={text} disabled={locked || a.assignment_status !== "Published"} onChange={(e) => setText(e.target.value)} placeholder="Write or paste your answer here…" />
      {!locked && a.assignment_status === "Published" && <div className="flex justify-end"><Button onClick={send} disabled={!text.trim()}>{a.submission_id ? "Update submission" : "Submit"}</Button></div>}
    </div>
  );
}

function Homework() {
  const { user } = useApp();
  return (
    <Section title="Homework" subtitle="Assignments published by teachers." endpoint="portal/assignments">
      {(d, reload) => d.items.length === 0 ? <Card><Empty title="No homework published yet" /></Card> : (
        <div className="space-y-3">
          {d.items.map((a) => (
            <Card key={a.assignment_id} className="space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div><h3 className="font-bold text-slate-800">{a.title}</h3><p className="text-xs text-slate-400">{a.subject_name} · due {fmtDateTime(a.due_date)}{a.total_marks ? ` · ${num(a.total_marks)} marks` : ""}</p></div>
                <div className="flex gap-2 items-center">{a.submission_status ? <Badge status={a.submission_status} /> : <Badge status={a.assignment_status === "Closed" ? "Closed" : "Pending"} />}{a.grade !== null && a.grade !== undefined && <b className="text-sm">{num(a.grade, 2)}{a.total_marks ? ` / ${num(a.total_marks)}` : ""}</b>}</div>
              </div>
              {a.description && <p className="text-sm text-slate-600 whitespace-pre-wrap">{a.description}</p>}
              {a.feedback && <p className="text-sm bg-emerald-50 text-emerald-800 rounded-xl px-3 py-2"><b>Teacher feedback:</b> {a.feedback}</p>}
              {user.role === "Student" ? <SubmitBox a={a} onDone={reload} /> : (a.submission_text && <p className="text-xs bg-slate-50 rounded-xl p-3 whitespace-pre-wrap"><b>Submitted work:</b> {a.submission_text}</p>)}
            </Card>
          ))}
        </div>
      )}
    </Section>
  );
}

function Exams() {
  return (
    <Section title="Exams" subtitle="Exam schedule for the class." endpoint="portal/exams">
      {(d) => (
        <Card>
          {d.items.length === 0 ? <Empty title="No exams scheduled" /> : (
            <Table minWidth={640} head={["Exam", "Subject", "Date", "Duration", "Marks"]}>
              {d.items.map((e) => <tr key={e.exam_id}><td className="py-3 px-4 font-semibold">{e.title}</td><td className="py-3 px-4">{e.subject_name}</td><td className="py-3 px-4 text-xs">{fmtDateTime(e.exam_date)}</td><td className="py-3 px-4">{e.duration_minutes ? `${e.duration_minutes} min` : "—"}</td><td className="py-3 px-4">{num(e.total_marks)}</td></tr>)}
            </Table>
          )}
        </Card>
      )}
    </Section>
  );
}

function Profile() {
  const { user } = useApp();
  const [pwd, setPwd] = useState(false);
  return (
    <Section title="My Profile" subtitle="Account and student information." endpoint="portal/profile">
      {(d) => (
        <div className="grid lg:grid-cols-2 gap-4">
          <Card>
            <h3 className="font-bold text-slate-800 mb-3">Student details</h3>
            {[["Full name", d.student.full_name], ["Student code", d.student.student_number], ["Class", d.student.class_name || "Not assigned"], ["Room", d.student.room_number || "—"], ["Academic year", d.academic_year || "—"], ["Enrolled on", fmtDate(d.student.enrollment_date)]].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 py-3 border-t border-slate-100 text-sm"><span className="text-slate-400">{k}</span><b className="text-slate-700 text-right">{v}</b></div>
            ))}
          </Card>
          <Card>
            <h3 className="font-bold text-slate-800 mb-3">Parents / guardians</h3>
            {d.parents.length === 0 ? <p className="text-sm text-slate-400">No parent linked.</p> : d.parents.map((p) => (
              <div key={p.email} className="py-3 border-t border-slate-100 text-sm"><b>{p.full_name}</b> <span className="text-xs text-slate-400">{p.relationship || ""}</span><div className="text-xs text-slate-500">{p.phone || ""} {p.email}</div></div>
            ))}
            <div className="border-t border-slate-100 mt-3 pt-4"><p className="text-xs text-slate-400 mb-2">Signed in as <b className="font-mono">{user.login_code}</b> ({user.role})</p><Button variant="tint" onClick={() => setPwd(true)}>Change my password</Button></div>
          </Card>
          {pwd && <ChangePasswordModal onClose={() => setPwd(false)} />}
        </div>
      )}
    </Section>
  );
}

/* ---------- sections that do not depend on a student ---------- */
function Announcements() {
  const { user } = useApp();
  const list = useLoad(() => api.get("announcements"), []);
  const markRead = async (a) => { if (user.role !== "Admin" && !a.read_at) { try { await api.post(`announcements/${a.announcement_id}/read`); list.reload(); } catch { /* ignore */ } } };
  return (
    <div className="space-y-5">
      <PageHeader title="Announcements" subtitle="News and notices from the school." />
      <Async state={list}>
        {({ announcements }) => announcements.length === 0 ? <Card><Empty title="No announcements" /></Card> : announcements.map((a) => (
          <Card key={a.announcement_id} className="space-y-1 cursor-default" >
            <div onClick={() => markRead(a)} className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 text-[#159ca6] flex items-center justify-center shrink-0"><FileText size={18} /></div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-bold text-slate-800">{a.title}{user.role !== "Admin" && !a.read_at && <span className="ml-2 text-[10px] bg-rose-500 text-white px-2 py-0.5 rounded-full">new</span>}</h3><Badge status={a.priority} /></div>
                <p className="text-sm text-slate-500 mt-1.5 whitespace-pre-wrap">{a.content}</p>
                <p className="text-[11px] text-slate-400 mt-2">{fmtDateTime(a.published_at)}</p>
              </div>
            </div>
          </Card>
        ))}
      </Async>
    </div>
  );
}

function Events() {
  const list = useLoad(() => api.get("events"), []);
  return (
    <div className="space-y-5">
      <PageHeader title="Events" subtitle="School activities and important dates." />
      <Async state={list}>
        {({ events }) => events.length === 0 ? <Card><Empty title="No events published" /></Card> : (
          <div className="grid md:grid-cols-2 gap-4">
            {events.map((e) => (
              <Card key={e.event_id} className="space-y-1">
                <div className="flex justify-between gap-2"><h3 className="font-bold text-slate-800">{e.title}</h3><Badge status={new Date(String(e.start_datetime).replace(" ", "T")) < new Date() ? "Completed" : "Scheduled"} /></div>
                <p className="text-xs text-slate-500">{fmtDateTime(e.start_datetime)}{e.location ? ` · ${e.location}` : ""}</p>
                {e.description && <p className="text-sm text-slate-600 pt-1">{e.description}</p>}
              </Card>
            ))}
          </div>
        )}
      </Async>
    </div>
  );
}

const MAP = { overview: Overview, "my-timetable": MyTimetable, "my-attendance": MyAttendance, results: Results, homework: Homework, exams: Exams, profile: Profile, announcements: Announcements, events: Events };

export default function Portal() {
  const { page } = useApp();
  const View = MAP[page] || Overview;
  return <View />;
}
