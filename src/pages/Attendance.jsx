import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";

export default function Attendance() {
  const {
    students,
    classesList,
    attendanceView,
    setAttendanceView,
    rollCallClass,
    setRollCallClass,
    rollCallSubject,
    setRollCallSubject,
    rollCall,
    setRollCall,
    attendancePolicy,
    setAttendancePolicy,
    notifyToast,
    t,
  } = useApp();
  const tat = t.pages.attendance;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary">{tat.title}</h1>
        <div className="flex gap-2 flex-wrap">
          {[["overview", tat.summary], ["record", tat.dailyRoll], ["policies", t.common.status]].map(([k, l]) => (
            <button key={k} onClick={() => setAttendanceView(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${attendanceView === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      {attendanceView === "overview" && (
        <div className="glass-card rounded-[24px] p-6 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h3 className="font-semibold">Historique des présences et justifications d’absence</h3>
            <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">Taux de présence de l’établissement : 95.4%</span>
          </div>
          {students.map((s) => {
            const rec = rollCall[s.id];
            const st = rec ? rec.status : "Present";
            return (
              <div key={s.id} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <div className="text-sm font-semibold">{s.name} · {s.class}</div>
                  <div className="text-xs text-ink-secondary">
                    Taux : {s.attendance} {rec?.justification ? `· Justificatif : ${rec.justification}` : ""}
                  </div>
                </div>
                <Badge status={st} />
              </div>
            );
          })}
        </div>
      )}

      {attendanceView === "record" && (
        <div className="glass-card rounded-[24px] p-6 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-3">
            <div className="flex flex-wrap gap-2">
              <select value={rollCallClass} onChange={(e) => setRollCallClass(e.target.value)} className="bg-slate-100 rounded-full px-4 py-2 text-xs font-semibold">
                {classesList.map((c) => <option key={c.id} value={c.name}>Classe {c.name}</option>)}
              </select>
              <select value={rollCallSubject} onChange={(e) => setRollCallSubject(e.target.value)} className="bg-slate-100 rounded-full px-4 py-2 text-xs font-semibold">
                <option>Mathématiques (08:00–09:00)</option>
                <option>Physique et technologie (10:00–11:00)</option>
                <option>Langue arabe (13:00–14:00)</option>
                <option>Langue anglaise (15:00–16:00)</option>
              </select>
            </div>
            <button
              onClick={() => {
                const next = { ...rollCall };
                students.slice(0, 5).forEach((s) => { next[s.id] = { status: "Present", justification: "" }; });
                setRollCall(next);
                notifyToast(`Marked all ${rollCallClass} students Present`);
              }}
              className="bg-ink-primary text-white px-4 py-2 rounded-full text-xs font-semibold"
            >
              Mark All Present
            </button>
          </div>
          {students.slice(0, 5).map((s) => {
            const entry = rollCall[s.id] || { status: "Present", justification: "" };
            return (
              <div key={s.id} className="bg-slate-50 rounded-xl p-3.5 space-y-2">
                <div className="flex flex-wrap justify-between items-center gap-3">
                  <div><div className="text-sm font-semibold">{s.name}</div><div className="text-xs text-ink-secondary">{s.id} · {s.class}</div></div>
                  <div className="flex gap-2">
                    {["Present", "Absent"].map((opt) => {
                      const active = entry.status === opt;
                      const activeCls = opt === "Present" ? "bg-emerald-600 text-white" : "bg-red-600 text-white";
                      return (
                        <button key={opt} onClick={() => setRollCall({ ...rollCall, [s.id]: { ...entry, status: opt } })} className={`px-4 py-1.5 rounded-full text-xs font-semibold ${active ? activeCls : "bg-white text-ink-secondary border border-slate-200"}`}>{opt}</button>
                      );
                    })}
                  </div>
                </div>
                {entry.status === "Absent" && (
                  <input
                    value={entry.justification}
                    onChange={(e) => setRollCall({ ...rollCall, [s.id]: { ...entry, justification: e.target.value } })}
                    placeholder="Add absence justification (e.g. Medical note, family reason)..."
                    className="w-full bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-xs"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {attendanceView === "policies" && (
        <div className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className="block text-xs font-semibold mb-1.5">Medical Note Required After (Days)</label><input type="number" value={attendancePolicy.requireMedicalNoteDays} onChange={(e) => setAttendancePolicy({ ...attendancePolicy, requireMedicalNoteDays: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1.5">Warning Threshold (%)</label><input type="number" value={attendancePolicy.autoFlagThreshold} onChange={(e) => setAttendancePolicy({ ...attendancePolicy, autoFlagThreshold: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
        </div>
      )}
    </div>
  );
}
