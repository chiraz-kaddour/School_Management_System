import { useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import Badge from "../components/Badge";
import { Card, PageHeader, Field, Input, Select, Button, Table, Modal, Async, useLoad, Empty } from "../components/ui";

const EMPTY = { full_name: "", email: "", phone: "", occupation: "", student_id: "", relationship: "Father" };

export default function Parents() {
  const { run, setCredentials } = useApp();
  const [view, setView] = useState("list");
  const [form, setForm] = useState(EMPTY);
  const [edit, setEdit] = useState(null);
  const [link, setLink] = useState({ student_id: "", relationship: "Father" });
  const list = useLoad(() => api.get("parents"), []);
  const students = useLoad(() => api.get("students"), []);
  const setF = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const register = async (e) => {
    e.preventDefault();
    const payload = { full_name: form.full_name, email: form.email, phone: form.phone, occupation: form.occupation,
      children: form.student_id ? [{ student_id: Number(form.student_id), relationship: form.relationship }] : [] };
    const res = await run(() => api.post("parents", payload));
    if (res && res.credentials) { setCredentials(res.credentials); setForm(EMPTY); setView("list"); list.reload(); students.reload(); }
  };

  const save = async (e) => {
    e.preventDefault();
    const ok = await run(() => api.put(`parents/${edit.parent_id}`, edit), "Parent updated.");
    if (ok) { setEdit(null); list.reload(); }
  };
  const addChild = async () => {
    if (!link.student_id) return;
    const r = await run(() => api.post(`parents/${edit.parent_id}/children`, { student_id: Number(link.student_id), relationship: link.relationship }), "Child linked.");
    if (r && r.parent) { setEdit({ ...edit, children: r.parent.children }); list.reload(); students.reload(); setLink({ ...link, student_id: "" }); }
  };
  const removeChild = async (c) => {
    const r = await run(() => api.del(`parents/${edit.parent_id}/children/${c.student_id}`), "Child unlinked.");
    if (r && r.parent) { setEdit({ ...edit, children: r.parent.children }); list.reload(); students.reload(); }
  };
  const reset = async (p) => {
    if (!window.confirm(`Generate a new temporary password for ${p.full_name}?`)) return;
    const r = await run(() => api.post(`users/${p.user_id}/reset-password`));
    if (r && r.credentials) setCredentials(r.credentials);
  };

  const parents = list.data?.parents || [];
  const allStudents = students.data?.students || [];

  return (
    <div className="space-y-5">
      <PageHeader title="Parents & Guardians" subtitle="Each parent signs in with their own login code and sees only their linked children.">
        <Button variant={view === "list" ? "dark" : "light"} onClick={() => setView("list")}>Directory</Button>
        <Button variant={view === "form" ? "primary" : "tint"} onClick={() => setView("form")}>+ Register parent</Button>
      </PageHeader>

      {view === "form" && (
        <Card>
          <form onSubmit={register} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Full name *"><Input required value={form.full_name} onChange={setF("full_name")} /></Field>
            <Field label="Occupation"><Input value={form.occupation} onChange={setF("occupation")} /></Field>
            <Field label="E-mail (optional)" hint="Leave empty to generate one from the login code."><Input type="email" value={form.email} onChange={setF("email")} /></Field>
            <Field label="Phone"><Input value={form.phone} onChange={setF("phone")} /></Field>
            <Field label="Link to a student (optional)"><Select value={form.student_id} onChange={setF("student_id")}><option value="">— None —</option>{allStudents.map((s) => <option key={s.student_id} value={s.student_id}>{s.full_name}{s.class_name ? ` · ${s.class_name}` : ""}</option>)}</Select></Field>
            <Field label="Relationship"><Select value={form.relationship} onChange={setF("relationship")} disabled={!form.student_id}><option>Father</option><option>Mother</option><option>Guardian</option></Select></Field>
            <div className="md:col-span-2 flex justify-end gap-3"><Button variant="light" onClick={() => setView("list")}>Cancel</Button><Button type="submit">Register &amp; generate login code</Button></div>
          </form>
        </Card>
      )}

      {view === "list" && (
        <Card>
          <Async state={list}>
            {() => parents.length === 0 ? <Empty title="No parents registered" /> : (
              <Table minWidth={820} head={["Parent", "Code", "Contact", "Children", "Status", "Actions"]}>
                {parents.map((p) => (
                  <tr key={p.parent_id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4"><div className="font-semibold">{p.full_name}</div><div className="text-xs text-ink-secondary">{p.occupation || ""}</div></td>
                    <td className="py-3 px-4 font-mono text-xs">{p.login_code}</td>
                    <td className="py-3 px-4 text-xs text-ink-secondary"><div>{p.email}</div><div>{p.phone}</div></td>
                    <td className="py-3 px-4 text-xs">{p.children.length ? p.children.map((c) => `${c.full_name}${c.class_name ? ` (${c.class_name})` : ""}`).join(", ") : <span className="text-amber-600">No child linked</span>}</td>
                    <td className="py-3 px-4"><Badge status={p.status} /></td>
                    <td className="py-3 px-4"><div className="flex gap-1.5 flex-wrap"><Button small variant="tint" onClick={() => setEdit({ ...p, phone: p.phone || "", occupation: p.occupation || "" })}>Edit / children</Button><Button small variant="soft" onClick={() => reset(p)}>Reset password</Button></div></td>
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
            <div className="grid grid-cols-2 gap-3">
              <Field label="Phone"><Input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
              <Field label="Status"><Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value })}><option>Active</option><option>Inactive</option></Select></Field>
            </div>
            <Field label="Occupation"><Input value={edit.occupation} onChange={(e) => setEdit({ ...edit, occupation: e.target.value })} /></Field>
            <div className="flex justify-end"><Button type="submit">Save details</Button></div>
          </form>
          <div className="border-t border-slate-100 mt-4 pt-4 space-y-3">
            <h3 className="text-sm font-bold">Linked children</h3>
            {edit.children.length === 0 && <p className="text-xs text-slate-400">No child linked yet.</p>}
            {edit.children.map((c) => (
              <div key={c.student_id} className="bg-slate-50 rounded-xl px-3 py-2 flex items-center justify-between text-sm">
                <span><b>{c.full_name}</b> <span className="text-xs text-slate-500">{c.class_name || "no class"} · {c.relationship || "—"}</span></span>
                <Button small variant="danger" onClick={() => removeChild(c)}>Unlink</Button>
              </div>
            ))}
            <div className="flex gap-2 items-end">
              <Field label="Add a child" className="flex-1"><Select value={link.student_id} onChange={(e) => setLink({ ...link, student_id: e.target.value })}><option value="">Choose student…</option>{allStudents.filter((s) => !edit.children.some((c) => c.student_id === s.student_id)).map((s) => <option key={s.student_id} value={s.student_id}>{s.full_name}</option>)}</Select></Field>
              <Select value={link.relationship} onChange={(e) => setLink({ ...link, relationship: e.target.value })} className="!w-32"><option>Father</option><option>Mother</option><option>Guardian</option></Select>
              <Button onClick={addChild} disabled={!link.student_id}>Link</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
