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
    t,
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary">{t.pages.users.title}</h1>
          <p className="text-sm text-slate-700">{t.pages.users.accountsTab} · {t.pages.users.permissionsTab} · {t.pages.users.sessionsTab}</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[["accounts", t.pages.users.accountsTab], ["permissions", t.pages.users.permissionsTab], ["sessions", t.pages.users.sessionsTab], ["activity", t.audit]].map(([k, l]) => (
          <button key={k} onClick={() => { setUserTab(k); document.getElementById(`users-${k}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className={`px-4 py-2 rounded-full text-xs font-semibold ${userTab === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      <section id="users-accounts" className="space-y-5 scroll-mt-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newUser.name || !newUser.email) return;
              const created = { id: `USR-00${users.length + 1}`, ...newUser, active: true, lastActive: "À l'instant" };
              setUsers([created, ...users]);
              logAction(`Created ${created.role} account for ${created.name}`, "Users");
              setNewUser({ name: "", email: "", role: "Teacher", phone: "" });
              notifyToast(`Utilisateur ${created.name} créé`);
            }}
            className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
          >
            <div><label className="block text-xs font-semibold mb-1">Nom complet</label><input required value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} placeholder="Nom complet" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Email</label><input required type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="utilisateur@wahiba-academy.dz" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Rôle</label><select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm">{ROLES.map((r) => <option key={r}>{r}</option>)}</select></div>
            <div><label className="block text-xs font-semibold mb-1">Téléphone</label><input value={newUser.phone} onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })} placeholder="+213..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-4 py-2.5 rounded-full text-xs font-semibold">+ {t.pages.users.createAccount}</button>
          </form>

          <div className="glass-card rounded-[24px] p-6">
            <div className="overflow-x-auto rounded-2xl border border-white/60 bg-white/25 backdrop-blur-sm">
              <table className="w-full text-left border-collapse">
                <thead className="bg-white/70 backdrop-blur-md border-b border-white/75">
                  <tr className="text-[11px] font-bold uppercase tracking-wider text-ink-primary">
                    <th className="py-3 px-4 rounded-tl-2xl">Utilisateur</th>
                    <th className="py-3 px-4">Rôle</th>
                    <th className="py-3 px-4">Dernière activité</th>
                    <th className="py-3 px-4">Statut</th>
                    <th className="py-3 px-4 rounded-tr-2xl">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/45 text-sm">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-white/50 transition-colors duration-150">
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
                        {u.active ? "Désactiver" : "Activer"}
                      </button>
                      <button
                        onClick={() => notifyToast(`Lien de réinitialisation envoyé à ${u.email}`)}
                        className="bg-brand-tint text-brand-primary px-3 py-1 rounded-full text-xs font-semibold"
                      >
                        Réinitialiser le mot de passe
                      </button>
                    </td>
                  </tr>
                ))}
                </tbody>
              </table>
            </div>
          </div>
      </section>

      <section id="users-permissions" className="scroll-mt-6">
        <div className="glass-card rounded-[24px] p-6 space-y-4 overflow-x-auto">
          <h3 className="font-semibold">Contrôle d'accès aux modules par rôle</h3>
          <div className="overflow-x-auto rounded-2xl border border-white/60 bg-white/25 backdrop-blur-sm">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-white/70 backdrop-blur-md border-b border-white/75">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-ink-primary">
                  <th className="py-2.5 px-3 rounded-tl-2xl">Rôle</th>
                  {NAV_ITEMS.map((m) => <th key={m.id} className="py-2.5 px-2 text-center">{m.label.split(" ")[0]}</th>)}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/45">
                {ROLES.map((role) => (
                  <tr key={role} className="hover:bg-white/50 transition-colors duration-150">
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
        </div>
      </section>

      <section id="users-sessions" className="scroll-mt-6">
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Sessions utilisateurs actives</h3>
          {sessions.map((s) => (
            <div key={s.id} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="text-sm font-semibold">{s.user}</div>
                <div className="text-xs text-ink-secondary">{s.device} · IP {s.ip} · Démarrée {s.started}</div>
              </div>
              {s.current ? (
                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">{t.common.active}</span>
              ) : (
                <button onClick={() => { setSessions(sessions.filter((x) => x.id !== s.id)); notifyToast(`Session ${s.id} révoquée`); }} className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-semibold">{t.common.delete}</button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section id="users-activity" className="scroll-mt-6">
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">{t.recentActions}</h3>
          {auditLog.map((log) => (
            <div key={log.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center text-sm">
              <div><span className="font-semibold">{log.actor}</span> — {log.action} <span className="text-xs text-ink-secondary">({log.module})</span></div>
              <span className="text-xs text-ink-secondary">{log.time}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
