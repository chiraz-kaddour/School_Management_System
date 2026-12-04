import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";
import { ROLES, NAV_ITEMS } from "../data/constants";

export default function Users() {
  const {
    users,
    setUsers,
    modulePermissions,
    setModulePermissions,
    sessions,
    setSessions,
    auditLog,
    userTab,
    setUserTab,
    newUser,
    setNewUser,
    logAction,
    notifyToast,
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">User & Access Management</h1>
          <p className="text-sm text-slate-700">Accounts, roles, module access control, active sessions & audit trail</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[["accounts", "Accounts"], ["permissions", "Module Access"], ["sessions", "Active Sessions"], ["activity", "Activity & Audit"]].map(([k, l]) => (
            <button key={k} onClick={() => setUserTab(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${userTab === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      {userTab === "accounts" && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newUser.name || !newUser.email) return;
              const created = { id: `USR-00${users.length + 1}`, ...newUser, active: true, lastActive: "Just created" };
              setUsers([created, ...users]);
              logAction(`Created ${created.role} account for ${created.name}`, "Users");
              setNewUser({ name: "", email: "", role: "Teacher", phone: "" });
              notifyToast(`User ${created.name} created`);
            }}
            className="bg-white rounded-[24px] p-6 shadow-card grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
          >
            <div><label className="block text-xs font-semibold mb-1">Full Name</label><input required value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} placeholder="Full name" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Email</label><input required type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="user@wahiba-academy.dz" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Role</label><select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm">{ROLES.map((r) => <option key={r}>{r}</option>)}</select></div>
            <div><label className="block text-xs font-semibold mb-1">Phone</label><input value={newUser.phone} onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })} placeholder="+213..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-4 py-2.5 rounded-full text-xs font-semibold">+ Create Account</button>
          </form>

          <div className="bg-white rounded-[24px] p-6 shadow-card overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-ink-secondary">
                  <th className="py-3 px-4 rounded-l-xl">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Last Activity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 rounded-r-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4"><div className="font-semibold">{u.name}</div><div className="text-xs text-ink-secondary">{u.email}</div></td>
                    <td className="py-3 px-4 font-medium">{u.role}</td>
                    <td className="py-3 px-4 text-xs text-ink-secondary">{u.lastActive}</td>
                    <td className="py-3 px-4"><Badge status={u.active ? "Active" : "Inactive"} /></td>
                    <td className="py-3 px-4 flex gap-2">
                      <button
                        onClick={() => {
                          setUsers(users.map((x) => x.id === u.id ? { ...x, active: !x.active } : x));
                          logAction(`${u.active ? "Deactivated" : "Activated"} account ${u.name}`, "Users");
                        }}
                        className="bg-slate-100 px-3 py-1 rounded-full text-xs font-semibold"
                      >
                        {u.active ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => notifyToast(`Password reset link sent to ${u.email}`)}
                        className="bg-brand-tint text-brand-primary px-3 py-1 rounded-full text-xs font-semibold"
                      >
                        Reset Password
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {userTab === "permissions" && (
        <div className="bg-white rounded-[24px] p-6 shadow-card space-y-4 overflow-x-auto">
          <h3 className="font-semibold">Module Access Control by Role</h3>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-ink-secondary">
                <th className="py-2.5 px-3">Role</th>
                {NAV_ITEMS.map((m) => <th key={m.id} className="py-2.5 px-2 text-center">{m.label.split(" ")[0]}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ROLES.map((role) => (
                <tr key={role}>
                  <td className="py-2.5 px-3 font-semibold">{role}</td>
                  {NAV_ITEMS.map((m) => {
                    const checked = (modulePermissions[role] || []).includes(m.id);
                    return (
                      <td key={m.id} className="py-2.5 px-2 text-center">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const cur = modulePermissions[role] || [];
                            const next = checked ? cur.filter((id) => id !== m.id) : [...cur, m.id];
                            setModulePermissions({ ...modulePermissions, [role]: next });
                            logAction(`Updated ${role} access to ${m.label}`, "Permissions");
                          }}
                          className="accent-brand-primary"
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {userTab === "sessions" && (
        <div className="bg-white rounded-[24px] p-6 shadow-card space-y-3">
          <h3 className="font-semibold">Active User Sessions</h3>
          {sessions.map((s) => (
            <div key={s.id} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="text-sm font-semibold">{s.user}</div>
                <div className="text-xs text-ink-secondary">{s.device} · IP {s.ip} · Started {s.started}</div>
              </div>
              {s.current ? (
                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">Current Session</span>
              ) : (
                <button onClick={() => { setSessions(sessions.filter((x) => x.id !== s.id)); notifyToast(`Revoked session ${s.id}`); }} className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-semibold">Revoke Session</button>
              )}
            </div>
          ))}
        </div>
      )}

      {userTab === "activity" && (
        <div className="bg-white rounded-[24px] p-6 shadow-card space-y-3">
          <h3 className="font-semibold">Important System Actions & Account Activity</h3>
          {auditLog.map((log) => (
            <div key={log.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center text-sm">
              <div><span className="font-semibold">{log.actor}</span> — {log.action} <span className="text-xs text-ink-secondary">({log.module})</span></div>
              <span className="text-xs text-ink-secondary">{log.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
