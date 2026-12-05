import { useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import Badge from "../components/Badge";
import TimetableGrid from "../components/TimetableGrid";
import { Card, PageHeader, Tabs, Field, Input, Select, Button, Table, Modal, Async, useLoad, Empty } from "../components/ui";
import { todayISO } from "../utils/format";

export default function Teachers() {
  const { meta, run, setCredentials, loadMeta } = useApp();
  const [tab, setTab] = useState("list");
  const [form, setForm] = useState({ full_name: "", email: "", phone: "", hire_date: todayISO() });
  const [asg, setAsg] = useState({ class_id: "", subject_id: "", teacher_id: "" });
  const [edit, setEdit] = useState(null);
  const [sched, setSched] = useState(null);
  const list = useLoad(() => api.get("teachers"), []);
  const setF = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const teachers = list.data?.teachers || [];

  const register = async (e) => {
    e.preventDefault();
    const res = await run(() => api.post("teachers", form));
    if (res && res.credentials) {
      setCredentials(res.credentials);
      setForm({ full_name: "", email: "", phone: "", hire_date: todayISO() });
      setTab("list"); list.reload(); loadMeta();
    }
  };
  const save = async (e) => {
    e.preventDefault();
    const ok = await run(() => api.put(`teachers/${edit.teacher_id}`, edit), "Teacher updated.");
    if (ok) { setEdit(null); list.reload(); loadMeta(); }
  };
  const assign = async (e) => {
    e.preventDefault();
    const ok = await run(() => api.post("class-subjects", { class_id: Number(asg.class_id), subject_id: Number(asg.subject_id), teacher_id: Number(asg.teacher_id) }), "Teaching assignment added.");
    if (ok) { setAsg({ ...asg, subject_id: "" }); list.reload(); }
  };
  const unassign = async (a) => {
    if (!window.confirm(`Remove ${a.subject_name} in ${a.class_name}? Its timetable lessons, exams and homework will be deleted too.`)) return;
    if (await run(() => api.del(`class-subjects/${a.class_subject_id}`), "Assignment removed.")) list.reload();
  };
  const showSchedule = async (t) => {
    const r = await run(() => api.get("timetable", { teacher_id: t.teacher_id }));
    if (r) setSched({ teacher: t, slots: r.slots });
  };
  const reset = async (t) => {
    if (!window.confirm(`Generate a new temporary password for ${t.full_name}?`)) return;
    const r = await run(() => api.post(`users/${t.user_id}/reset-password`));
    if (r && r.credentials) setCredentials(r.credentials);
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Teachers" subtitle="Register teachers, then assign them to classes and subjects.">
        <Tabs value={tab} onChange={setTab} tabs={[["list", "Teachers"], ["assign", "Teaching assignments"], ["add", "+ Register teacher"]]} />
      </PageHeader>

      {tab === "list" && (
        <Card>
          <Async state={list}>
            {() => teachers.length === 0 ? <Empty title="No teachers yet" text="Register your first teacher." /> : (
              <Table minWidth={880} head={["Teacher", "Code", "Teaches", "Hours / week", "Status", "Actions"]}>
                {teachers.map((t) => (
                  <tr key={t.teacher_id}>
                    <td className="py-3 px-4"><div className="font-semibold">{t.full_name}</div><div className="text-xs text-ink-secondary">{t.email}</div></td>
                    <td className="py-3 px-4 font-mono text-xs">{t.employee_number}</td>
                    <td className="py-3 px-4 text-xs text-ink-secondary max-w-xs">{t.assignments.length ? t.assignments.map((a) => `${a.subject_name} (${a.class_name})`).join(", ") : <span className="text-amber-600">Not assigned yet</span>}</td>
                    <td className="py-3 px-4 font-semibold">{t.weekly_hours} h</td>
                    <td className="py-3 px-4"><Badge status={t.status} /></td>
                    <td className="py-3 px-4"><div className="flex gap-1.5 flex-wrap">
                      <Button small variant="tint" onClick={() => showSchedule(t)}>Schedule</Button>
                      <Button small variant="soft" onClick={() => setEdit({ ...t, phone: t.phone || "", hire_date: (t.hire_date || "").slice(0, 10) })}>Edit</Button>
                      <Button small variant="soft" onClick={() => reset(t)}>Reset password</Button>
                    </div></td>
                  </tr>
                ))}
              </Table>
            )}
          </Async>
        </Card>
      )}

      {tab === "assign" && (
        <div className="space-y-4">
          <Card>
            <form onSubmit={assign} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
              <Field label="Class"><Select required value={asg.class_id} onChange={(e) => setAsg({ ...asg, class_id: e.target.value })}><option value="">Choose…</option>{meta.classes.map((c) => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}</Select></Field>
              <Field label="Subject"><Select required value={asg.subject_id} onChange={(e) => setAsg({ ...asg, subject_id: e.target.value })}><option value="">Choose…</option>{meta.subjects.map((s) => <option key={s.subject_id} value={s.subject_id}>{s.subject_name}</option>)}</Select></Field>
              <Field label="Teacher"><Select required value={asg.teacher_id} onChange={(e) => setAsg({ ...asg, teacher_id: e.target.value })}><option value="">Choose…</option>{meta.teachers.map((t) => <option key={t.teacher_id} value={t.teacher_id}>{t.full_name}</option>)}</Select></Field>
              <Button type="submit">+ Assign</Button>
            </form>
          </Card>
          <Card>
            <Async state={list}>
              {() => {
                const all = teachers.flatMap((t) => t.assignments.map((a) => ({ ...a, teacher: t.full_name })));
                return all.length === 0 ? <Empty title="No assignments yet" /> : (
                  <Table head={["Class", "Subject", "Teacher", ""]}>
                    {all.sort((a, b) => a.class_name.localeCompare(b.class_name)).map((a) => (
                      <tr key={a.class_subject_id}><td className="py-3 px-4 font-semibold">{a.class_name}</td><td className="py-3 px-4">{a.subject_name}</td><td className="py-3 px-4">{a.teacher}</td>
                        <td className="py-3 px-4 text-right"><Button small variant="danger" onClick={() => unassign(a)}>Remove</Button></td></tr>
                    ))}
                  </Table>
                );
              }}
            </Async>
          </Card>
        </div>
      )}

      {tab === "add" && (
        <Card>
          <form onSubmit={register} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Full name *"><Input required value={form.full_name} onChange={setF("full_name")} placeholder="e.g. Amine Dali" /></Field>
            <Field label="Hire date"><Input type="date" value={form.hire_date} onChange={setF("hire_date")} /></Field>
            <Field label="E-mail (optional)" hint="Leave empty to generate one from the login code."><Input type="email" value={form.email} onChange={setF("email")} /></Field>
            <Field label="Phone"><Input value={form.phone} onChange={setF("phone")} /></Field>
            <p className="md:col-span-2 text-xs text-slate-500">A login code (e.g. TCH-2026-0008) and a temporary password are generated automatically.</p>
            <div className="md:col-span-2 flex justify-end"><Button type="submit">Register &amp; generate login code</Button></div>
          </form>
        </Card>
      )}

      {edit && (
        <Modal title={`Edit ${edit.full_name}`} onClose={() => setEdit(null)}>
          <form onSubmit={save} className="space-y-3">
            <Field label="Full name"><Input required value={edit.full_name} onChange={(e) => setEdit({ ...edit, full_name: e.target.value })} /></Field>
            <Field label="E-mail"><Input required type="email" value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Phone"><Input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
              <Field label="Hire date"><Input type="date" value={edit.hire_date} onChange={(e) => setEdit({ ...edit, hire_date: e.target.value })} /></Field>
            </div>
            <Field label="Status"><Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}><option>Active</option><option>Inactive</option></Select></Field>
            <div className="flex justify-end gap-2"><Button variant="light" onClick={() => setEdit(null)}>Cancel</Button><Button type="submit">Save</Button></div>
          </form>
        </Modal>
      )}

      {sched && (
        <Modal wide title={`Schedule · ${sched.teacher.full_name}`} onClose={() => setSched(null)}>
          {sched.slots.length ? <TimetableGrid slots={sched.slots} mode="teacher" /> : <Empty title="No lessons scheduled yet" />}
        </Modal>
      )}
    </div>
  );
}
