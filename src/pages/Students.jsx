import { useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import Badge from "../components/Badge";
import TimetableGrid from "../components/TimetableGrid";
import { Card, PageHeader, Field, Input, Select, Button, Table, Modal, Async, useLoad, Empty } from "../components/ui";
import { todayISO, fmtDate } from "../utils/format";

const EMPTY = { full_name: "", email: "", phone: "", class_id: "", enrollment_date: todayISO(), parent_id: "", relationship: "Father" };

export default function Students() {
  const { user, meta, run, setCredentials } = useApp();
  const isAdmin = user.role === "Admin";
  const [view, setView] = useState("list");
  const [filters, setFilters] = useState({ search: "", class_id: "", status: "" });
  const [form, setForm] = useState(EMPTY);
  const [edit, setEdit] = useState(null);
  const [schedule, setSchedule] = useState(null);

  const list = useLoad(() => api.get("students", filters), [filters.search, filters.class_id, filters.status]);
  const parents = useLoad(() => (isAdmin ? api.get("parents") : Promise.resolve({ parents: [] })), []);
  const setF = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const register = async (e) => {
    e.preventDefault();
    const payload = {
      full_name: form.full_name, email: form.email, phone: form.phone, class_id: form.class_id || null, enrollment_date: form.enrollment_date,
      parents: form.parent_id ? [{ parent_id: Number(form.parent_id), relationship: form.relationship }] : [],
    };
    const res = await run(() => api.post("students", payload));
    if (res && res.credentials) {
      setCredentials(res.credentials);
      setForm({ ...EMPTY, enrollment_date: todayISO() });
      setView("list"); list.reload(); parents.reload();
    }
  };

  const save = async (e) => {
    e.preventDefault();
    const ok = await run(() => api.put(`students/${edit.student_id}`, { ...edit, class_id: edit.class_id || null }), "Student updated.");
    if (ok) { setEdit(null); list.reload(); }
  };

  const openSchedule = async (s) => {
    const r = await run(() => api.get("portal/timetable", { student_id: s.student_id }));
    if (r) setSchedule({ student: s, ...r });
  };

  const reset = async (s) => {
    if (!window.confirm(`Generate a new temporary password for ${s.full_name}? The old password stops working.`)) return;
    const r = await run(() => api.post(`users/${s.user_id}/reset-password`));
    if (r && r.credentials) setCredentials(r.credentials);
  };

  const students = list.data?.students || [];

  return (
    <div className="space-y-5">
      <PageHeader title={isAdmin ? "Student Management" : "My Students"} subtitle={`${students.length} student(s) shown`}>
        {isAdmin && (
          <>
            <Button variant={view === "list" ? "dark" : "light"} onClick={() => setView("list")}>Directory</Button>
            <Button variant={view === "form" ? "primary" : "tint"} onClick={() => setView("form")}>+ Register student</Button>
          </>
        )}
      </PageHeader>

      {view === "form" && isAdmin && (
        <Card>
          <form onSubmit={register} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Student full name *"><Input required value={form.full_name} onChange={setF("full_name")} placeholder="e.g. Amira Bensalah" /></Field>
            <Field label="Class"><Select value={form.class_id} onChange={setF("class_id")}><option value="">— No class yet —</option>{meta.classes.map((c) => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}</Select></Field>
            <Field label="E-mail (optional)" hint="Leave empty and the system creates one from the login code."><Input type="email" value={form.email} onChange={setF("email")} placeholder="student@example.com" /></Field>
            <Field label="Phone (optional)"><Input value={form.phone} onChange={setF("phone")} placeholder="+213 5.. .. .. .." /></Field>
            <Field label="Enrollment date"><Input type="date" value={form.enrollment_date} onChange={setF("enrollment_date")} /></Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Link to a parent"><Select value={form.parent_id} onChange={setF("parent_id")}><option value="">— None —</option>{(parents.data?.parents || []).map((p) => <option key={p.parent_id} value={p.parent_id}>{p.full_name}</option>)}</Select></Field>
              <Field label="Relationship"><Select value={form.relationship} onChange={setF("relationship")} disabled={!form.parent_id}><option>Father</option><option>Mother</option><option>Guardian</option></Select></Field>
            </div>
            <p className="md:col-span-2 text-xs text-slate-500">A login code (e.g. STU-2026-0013) and a temporary password are generated automatically and shown on the next screen.</p>
            <div className="md:col-span-2 flex justify-end gap-3">
              <Button variant="light" onClick={() => setView("list")}>Cancel</Button>
              <Button type="submit">Register &amp; generate login code</Button>
            </div>
          </form>
        </Card>
      )}

      {view === "list" && (
        <Card className="space-y-4">
          <div className="flex flex-wrap gap-2 no-print">
            <input value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} placeholder="Search name, code or e-mail…" className="bg-slate-100 rounded-full px-4 py-2 text-xs font-semibold w-64 outline-none" />
            <select value={filters.class_id} onChange={(e) => setFilters({ ...filters, class_id: e.target.value })} className="bg-slate-100 rounded-full px-3.5 py-2 text-xs font-semibold">
              <option value="">All classes</option>{meta.classes.map((c) => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}
            </select>
            {isAdmin && (
              <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })} className="bg-slate-100 rounded-full px-3.5 py-2 text-xs font-semibold">
                <option value="">Any status</option><option>Active</option><option>Inactive</option>
              </select>
            )}
          </div>
          <Async state={list}>
            {() => students.length === 0 ? <Empty title="No students found" text="Try another filter, or register a student." /> : (
              <Table minWidth={900} head={["Student", "Code", "Class", "Parent(s)", "Attendance", "Status", "Actions"]}>
                {students.map((s) => (
                  <tr key={s.student_id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4"><div className="font-semibold text-ink-primary">{s.full_name}</div><div className="text-xs text-ink-secondary">{s.email}</div></td>
                    <td className="py-3 px-4 font-mono text-xs">{s.student_number}</td>
                    <td className="py-3 px-4 font-medium">{s.class_name || <span className="text-amber-600 text-xs">No class</span>}</td>
                    <td className="py-3 px-4 text-xs text-ink-secondary">{s.parents.length ? s.parents.map((p) => `${p.full_name}${p.relationship ? ` (${p.relationship})` : ""}`).join(", ") : <span className="text-amber-600">None linked</span>}</td>
                    <td className="py-3 px-4 font-semibold">{s.attendance_rate === null ? "—" : `${s.attendance_rate}%`}</td>
                    <td className="py-3 px-4"><Badge status={s.status} /></td>
                    <td className="py-3 px-4"><div className="flex flex-wrap gap-1.5">
                      <Button small variant="tint" onClick={() => openSchedule(s)}>Timetable</Button>
                      {isAdmin && <Button small variant="soft" onClick={() => setEdit({ ...s, class_id: s.class_id || "" })}>Edit</Button>}
                      {isAdmin && <Button small variant="soft" onClick={() => reset(s)}>Reset password</Button>}
                    </div></td>
                  </tr>
                ))}
              </Table>
            )}
          </Async>
        </Card>
      )}

      {edit && (
        <Modal title={`Edit ${edit.full_name}`} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="space-y-3">
            <Field label="Full name"><Input required value={edit.full_name} onChange={(e) => setEdit({ ...edit, full_name: e.target.value })} /></Field>
            <Field label="E-mail"><Input required type="email" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></Field>
            <Field label="Phone"><Input value={edit.phone || ""} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Class"><Select value={edit.class_id} onChange={(e) => setEdit({ ...edit, class_id: e.target.value })}><option value="">— No class —</option>{meta.classes.map((c) => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}</Select></Field>
              <Field label="Status"><Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}><option>Active</option><option>Inactive</option></Select></Field>
            </div>
            <Field label="Enrollment date"><Input type="date" value={(edit.enrollment_date || "").slice(0, 10)} onChange={(e) => setEdit({ ...edit, enrollment_date: e.target.value })} /></Field>
            <p className="text-xs text-slate-500">Login code: <b className="font-mono">{edit.login_code}</b> · Linked parents are managed on the Parents page.</p>
            <div className="flex justify-end gap-2 pt-2"><Button variant="light" onClick={() => setEdit(null)}>Cancel</Button><Button type="submit">Save changes</Button></div>
          </form>
        </Modal>
      )}

      {schedule && (
        <Modal wide title={`Timetable · ${schedule.student.full_name}${schedule.class_name ? ` (${schedule.class_name})` : ""}`} onClose={() => setSchedule(null)}>
          {schedule.slots.length ? <TimetableGrid slots={schedule.slots} /> : <Empty title="No timetable yet" text={schedule.class_name ? `No lessons are scheduled for ${schedule.class_name}.` : "This student has no class yet."} />}
        </Modal>
      )}
    </div>
  );
}
