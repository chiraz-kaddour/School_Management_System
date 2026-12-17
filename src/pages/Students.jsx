import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";

export default function Students() {
  const {
    students,
    setStudents,
    studentView,
    setStudentView,
    selectedStudent,
    setSelectedStudent,
    editingStudent,
    setEditingStudent,
    studentFilter,
    setStudentFilter,
    classFilter,
    setClassFilter,
    newStudent,
    setNewStudent,
    classesList,
    logAction,
    notifyToast,
    filteredStudents,
    canViewHealth,
    handleCreateStudent,
    handleImportCSV,
    t,
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary">{t.pages.students.title}</h1>
          <p className="text-sm text-slate-700">{students.length} fiches affichées · Niveaux : CEM & Lycée</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="bg-white border border-slate-200 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer hover:bg-slate-50">
            Importer un fichier CSV / Excel
            <input type="file" accept=".csv,.txt" onChange={handleImportCSV} className="hidden" />
          </label>
          <button onClick={() => setStudentView("list")} className={`px-4 py-2 rounded-full text-xs font-semibold ${studentView === "list" ? "bg-ink-primary text-white" : "bg-white text-ink-primary"}`}>Liste des élèves</button>
          <button onClick={() => setStudentView("form")} className={`px-4 py-2 rounded-full text-xs font-semibold ${studentView === "form" ? "bg-brand-primary text-white" : "bg-white text-brand-primary"}`}>+ Inscrire un élève</button>
        </div>
      </div>

      {studentView === "list" && (
        <div className="glass-card rounded-[24px] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {[["All", "Tous"], ["Active", "Actif"], ["Pending", "En attente"], ["Overdue Fee", "Frais impayés"], ["Archived", "Archivé"]].map(([f, label]) => (
                <button key={f} onClick={() => setStudentFilter(f)} className={`px-4 py-1.5 rounded-full text-xs font-semibold ${studentFilter === f ? "bg-ink-primary text-white" : "bg-slate-100 text-ink-secondary"}`}>{label}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="bg-slate-100 rounded-full px-3.5 py-1.5 text-xs font-semibold">
                <option value="All">Toutes les classes</option>
                {classesList.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-white/60 bg-white/25 backdrop-blur-sm">
            <table className="w-full text-left border-collapse">
              <thead className="bg-white/70 backdrop-blur-md border-b border-white/75">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-ink-primary">
                  <th className="py-3 px-4 rounded-tl-2xl">{t.common.student}</th>
                  <th className="py-3 px-4">{t.common.class}</th>
                  <th className="py-3 px-4">{t.common.phone}</th>
                  <th className="py-3 px-4">{t.nav.attendance}</th>
                  <th className="py-3 px-4">{t.common.status}</th>
                  <th className="py-3 px-4 text-center rounded-tr-2xl">{t.common.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/45 text-sm">
                {filteredStudents.map((s) => {
                  const initials = s.name
                    .split(" ")
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase())
                    .join("");
                  return (
                    <tr key={s.id} className="group hover:bg-white/50 transition-colors duration-150">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-full bg-brand-primary/10 text-brand-primary text-xs font-bold flex items-center justify-center shrink-0">
                            {initials}
                          </span>
                          <div className="min-w-0">
                            <div className="font-semibold text-ink-primary truncate">{s.name}</div>
                            <div className="text-[11px] font-medium text-ink-muted">{s.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-ink-primary">{s.class}</td>
                      <td className="py-3 px-4 text-ink-secondary tabular-nums">{s.phone}</td>
                      <td className="py-3 px-4 font-semibold text-ink-primary tabular-nums">{s.attendance}</td>
                      <td className="py-3 px-4"><Badge status={s.status} /></td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => { setSelectedStudent(s); setEditingStudent({ ...s }); setStudentView("profile"); }}
                            className="bg-brand-tint text-brand-primary px-3 py-1 rounded-full text-xs font-semibold hover:bg-blue-100 transition"
                          >
                            {t.common.edit}
                          </button>
                          {s.status !== "Archived" && (
                            <button
                              onClick={() => { setStudents(students.map((x) => x.id === s.id ? { ...x, status: "Archived" } : x)); logAction(`Archived student ${s.name}`, "Students"); }}
                              className="glass-pill text-ink-secondary px-3 py-1 rounded-full text-xs font-semibold hover:bg-white/85 transition"
                            >
                              Archiver
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {studentView === "form" && (
        <form onSubmit={handleCreateStudent} className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Student Full Name *</label>
            <input required value={newStudent.name} onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })} placeholder="e.g. Amira Bensalah" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Class (CEM / Lycée) & Group</label>
            <div className="grid grid-cols-2 gap-2">
              <select value={newStudent.class} onChange={(e) => setNewStudent({ ...newStudent, class: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm">
                {classesList.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
              <select value={newStudent.group} onChange={(e) => setNewStudent({ ...newStudent, group: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm">
                <option>Group 1</option><option>Group 2</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Contact Phone</label>
            <input value={newStudent.phone} onChange={(e) => setNewStudent({ ...newStudent, phone: e.target.value })} placeholder="+213 554 00 00 00" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Address</label>
            <input value={newStudent.address} onChange={(e) => setNewStudent({ ...newStudent, address: e.target.value })} placeholder="Algiers" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" />
          </div>
          {canViewHealth && (
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Health Information (Restricted Access)</label>
              <input value={newStudent.health} onChange={(e) => setNewStudent({ ...newStudent, health: e.target.value })} placeholder="Allergies, medical notes..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" />
            </div>
          )}
          <div className="md:col-span-2 flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setStudentView("list")} className="px-5 py-2.5 rounded-full border border-slate-200 text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-6 py-2.5 rounded-full bg-brand-primary text-white text-xs font-semibold">Register & Generate ID</button>
          </div>
        </form>
      )}

      {studentView === "profile" && editingStudent && (
        <div className="glass-card rounded-[24px] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-3">
                <h2 className="text-xl font-bold">{selectedStudent.name}</h2>
                <Badge status={selectedStudent.status} />
              </div>
              <p className="text-sm text-ink-secondary mt-1">{selectedStudent.id} · {selectedStudent.academicYear} · {selectedStudent.class} ({selectedStudent.group})</p>
            </div>
            <button onClick={() => setStudentView("list")} className="px-5 py-2 rounded-full bg-slate-100 text-xs font-semibold">← Back to List</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="block text-xs font-semibold mb-1">Full Name</label><input value={editingStudent.name} onChange={(e) => setEditingStudent({ ...editingStudent, name: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Transfer Class / Group</label>
              <div className="grid grid-cols-2 gap-2">
                <select value={editingStudent.class} onChange={(e) => setEditingStudent({ ...editingStudent, class: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm">
                  {classesList.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
                <select value={editingStudent.group} onChange={(e) => setEditingStudent({ ...editingStudent, group: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm">
                  <option>Group 1</option><option>Group 2</option>
                </select>
              </div>
            </div>
            <div><label className="block text-xs font-semibold mb-1">Contact Phone</label><input value={editingStudent.phone} onChange={(e) => setEditingStudent({ ...editingStudent, phone: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Address</label><input value={editingStudent.address} onChange={(e) => setEditingStudent({ ...editingStudent, address: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm" /></div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Health Information {canViewHealth ? "(Restricted)" : "(Access Restricted)"}</label>
              {canViewHealth ? (
                <input value={editingStudent.health} onChange={(e) => setEditingStudent({ ...editingStudent, health: e.target.value })} className="w-full bg-amber-50/50 border border-amber-200 rounded-xl px-4 py-2 text-sm" />
              ) : (
                <div className="bg-slate-100 rounded-xl px-4 py-2 text-xs text-ink-secondary">Restricted to Director, Admin, and School Secretary.</div>
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <button
              onClick={() => {
                setStudents(students.map((s) => s.id === editingStudent.id ? editingStudent : s));
                setSelectedStudent(editingStudent);
                logAction(`Updated student ${editingStudent.name} (${editingStudent.class})`, "Students");
                notifyToast("Student record updated");
              }}
              className="bg-brand-primary text-white px-6 py-2.5 rounded-full text-xs font-semibold"
            >
              Save Changes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
