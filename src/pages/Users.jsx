import { useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import Badge from "../components/Badge";
import { Card, PageHeader, Field, Input, Select, Button, Table, Async, useLoad, Empty } from "../components/ui";
import { fmtDate } from "../utils/format";

export default function Users() {
  const { user, run, setCredentials } = useApp();
  const [role, setRole] = useState("");
  const [form, setForm] = useState({ full_name: "", email: "", phone: "" });
  const list = useLoad(() => api.get("users", { role }), [role]);
  const s = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const createAdmin = async (e) => {
    e.preventDefault();
    const r = await run(() => api.post("users", form));
    if (r && r.credentials) { setCredentials(r.credentials); setForm({ full_name: "", email: "", phone: "" }); list.reload(); }
  };
  const toggle = async (u) => {
    const next = u.status === "Active" ? "Inactive" : "Active";
    if (await run(() => api.put(`users/${u.user_id}/status`, { status: next }), `Account ${next === "Active" ? "activated" : "deactivated"}.`)) list.reload();
  };
  const reset = async (u) => {
    if (!window.confirm(`Generate a new temporary password for ${u.full_name}?`)) return;
    const r = await run(() => api.post(`users/${u.user_id}/reset-password`));
    if (r && r.credentials) { setCredentials(r.credentials); list.reload(); }
  };

  return (
    <div className="space-y-5">
      <PageHeader title="Users & Access" subtitle="Every account, its role and login code. Roles are set when the person is registered.">
        <select value={role} onChange={(e) => setRole(e.target.value)} className="bg-white rounded-full px-4 py-2 text-xs font-semibold">
          <option value="">All roles</option><option>Admin</option><option>Teacher</option><option>Parent</option><option>Student</option>
        </select>
      </PageHeader>

      <Card>
        <form onSubmit={createAdmin} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <Field label="New administrator — full name *"><Input required value={form.full_name} onChange={s("full_name")} /></Field>
          <Field label="E-mail (optional)"><Input type="email" value={form.email} onChange={s("email")} /></Field>
          <Field label="Phone"><Input value={form.phone} onChange={s("phone")} /></Field>
          <Button type="submit">+ Create admin account</Button>
        </form>
        <p className="text-[11px] text-slate-400 mt-2">Students, parents and teachers are registered from their own pages.</p>
      </Card>

      <Card>
        <Async state={list}>
          {({ users }) => users.length === 0 ? <Empty title="No accounts" /> : (
            <Table minWidth={900} head={["User", "Role", "Login code", "Created", "Status", "Actions"]}>
              {users.map((u) => (
                <tr key={u.user_id}>
                  <td className="py-3 px-4"><div className="font-semibold">{u.full_name}</div><div className="text-xs text-ink-secondary">{u.email}</div></td>
                  <td className="py-3 px-4 font-medium">{u.role}</td>
                  <td className="py-3 px-4 font-mono text-xs">{u.login_code || <span className="text-amber-600">none (reset to create)</span>}</td>
                  <td className="py-3 px-4 text-xs text-ink-secondary">{fmtDate(u.created_at)}{Number(u.must_change_password) ? <div className="text-amber-600">Temporary password</div> : null}</td>
                  <td className="py-3 px-4"><Badge status={u.status} /></td>
                  <td className="py-3 px-4"><div className="flex gap-1.5 flex-wrap">
                    <Button small variant="soft" disabled={u.user_id === user.user_id} onClick={() => toggle(u)}>{u.status === "Active" ? "Deactivate" : "Activate"}</Button>
                    <Button small variant="tint" onClick={() => reset(u)}>Reset password</Button>
                  </div></td>
                </tr>
              ))}
            </Table>
          )}
        </Async>
      </Card>
    </div>
  );
}
