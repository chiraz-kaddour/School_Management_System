import { useApp } from "../context/AppContext";

export default function Settings() {
  const {
    schoolConfig,
    setSchoolConfig,
    auditLog,
    subjects,
    setSubjects,
    settingsTab,
    setSettingsTab,
    handleBackupData,
    handleRestoreBackup,
    t,
  } = useApp();
  const ts = t.pages.settings;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary">{ts.title}</h1>
        <div className="flex gap-2 flex-wrap">
          {[["school", ts.tabs.school], ["coefficients", ts.tabs.coefficients], ["backup", ts.tabs.backup], ["audit", ts.tabs.logs]].map(([k, l]) => (
            <button key={k} onClick={() => { setSettingsTab(k); document.getElementById(`settings-${k}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className={`px-4 py-2 rounded-full text-xs font-semibold ${settingsTab === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      <section id="settings-school" className="space-y-5 scroll-mt-6">
        <h2 className="text-lg font-bold text-ink-primary">{ts.schoolIdentity}</h2>
        <div className="space-y-5">
          <div className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-xs font-semibold mb-1.5">{ts.schoolName}</label><input value={schoolConfig.name} onChange={(e) => setSchoolConfig({ ...schoolConfig, name: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1.5">{ts.director}</label><input value={schoolConfig.director} onChange={(e) => setSchoolConfig({ ...schoolConfig, director: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1.5">{ts.address}</label><input value={schoolConfig.address} onChange={(e) => setSchoolConfig({ ...schoolConfig, address: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">{ts.appLanguage}</label>
              <select value={schoolConfig.language} onChange={(e) => setSchoolConfig({ ...schoolConfig, language: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm">
                <option>English</option><option>Français</option><option>العربية</option>
              </select>
            </div>
            <div><label className="block text-xs font-semibold mb-1.5">{ts.academicYear}</label><input value={schoolConfig.academicYear || "2026 - 2027"} onChange={(e) => setSchoolConfig({ ...schoolConfig, academicYear: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1.5">{ts.contactPhone}</label><input value={schoolConfig.phone || "+213 21 00 00 00"} onChange={(e) => setSchoolConfig({ ...schoolConfig, phone: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1.5">{ts.contactEmail}</label><input type="email" value={schoolConfig.email || "contact@school.dz"} onChange={(e) => setSchoolConfig({ ...schoolConfig, email: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">{ts.currency}</label>
              <select value={schoolConfig.currency || "DZD"} onChange={(e) => setSchoolConfig({ ...schoolConfig, currency: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm">
                <option value="DZD">DZD (Dinar algérien)</option>
                <option value="EUR">EUR (Euro)</option>
                <option value="USD">USD (Dollar américain)</option>
              </select>
            </div>
          </div>

          <div className="glass-card rounded-[24px] p-6 space-y-4">
            <h3 className="font-semibold text-base text-ink-primary">Préférences système</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                ["emailNotifications", "Notifications par email", "Envoyer les alertes de frais et d'absence par email"],
                ["smsAlerts", "Alertes SMS aux parents", "Notifier les parents en cas d'absence de l'élève"],
                ["autoBackup", "Sauvegarde automatique quotidienne", "Conserver des copies quotidiennes des données scolaires"],
              ].map(([key, title, desc]) => (
                <label key={key} className="bg-slate-50 rounded-2xl p-4 flex items-start justify-between gap-3 cursor-pointer border border-slate-100 hover:border-slate-200 transition">
                  <div>
                    <div className="text-sm font-semibold text-ink-primary">{title}</div>
                    <div className="text-xs text-ink-secondary mt-0.5">{desc}</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={schoolConfig[key] ?? true}
                    onChange={(e) => setSchoolConfig({ ...schoolConfig, [key]: e.target.checked })}
                    className="mt-1 h-4 w-4 rounded text-brand-primary"
                  />
                </label>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="settings-coefficients" className="scroll-mt-6">
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Configuration des coefficients des matières</h3>
          {subjects.map((sub) => (
            <div key={sub.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center text-sm">
              <span className="font-semibold">{sub.name}</span>
              <input type="number" min="1" max="6" value={sub.coeff} onChange={(e) => setSubjects(subjects.map((x) => x.id === sub.id ? { ...x, coeff: Number(e.target.value) } : x))} className="w-20 bg-white border border-slate-200 rounded-lg px-3 py-1 text-center font-bold" />
            </div>
          ))}
        </div>
      </section>

      <section id="settings-backup" className="scroll-mt-6">
        <div className="glass-card rounded-[24px] p-6 flex flex-wrap gap-4 items-center justify-between">
          <div>
            <h3 className="font-semibold">Sauvegarde et restauration des données</h3>
            <p className="text-xs text-ink-secondary mt-1">Exportez tous les élèves, enseignants, emplois du temps et données financières en JSON ou restaurez depuis une sauvegarde.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleBackupData} className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">Télécharger la sauvegarde (.json)</button>
            <label className="bg-ink-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer">
              Restaurer une sauvegarde
              <input type="file" accept=".json" onChange={handleRestoreBackup} className="hidden" />
            </label>
          </div>
        </div>
      </section>

      <section id="settings-audit" className="scroll-mt-6">
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Revue des modifications importantes</h3>
          {auditLog.map((log) => (
            <div key={log.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center text-xs">
              <span><strong>{log.actor}</strong> · {log.action} ({log.module})</span>
              <span className="text-ink-secondary">{log.time}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
