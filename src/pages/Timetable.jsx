import { useApp } from "../context/AppContext";
import { TIMETABLE_SLOTS } from "../data/constants";

export default function Timetable() {
  const {
    teachers,
    classesList,
    subjects,
    timetable,
    setTimetable,
    timetableClass,
    setTimetableClass,
    newSlot,
    setNewSlot,
    logAction,
    notifyToast,
    timetableOverlap,
    handleExportTimetable,
    t,
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary">{t.pages.timetable.title} · {timetableClass}</h1>
        <div className="flex gap-2 flex-wrap">
          <select
            value={timetableClass}
            onChange={(e) => {
              setTimetableClass(e.target.value);
              setNewSlot({ ...newSlot, class: e.target.value });
            }}
            className="bg-white rounded-full px-4 py-2 text-xs font-semibold"
          >
            {classesList.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <button onClick={handleExportTimetable} className="bg-white border border-slate-200 px-4 py-2 rounded-full text-xs font-semibold">Exporter l’emploi du temps</button>
          <button onClick={() => notifyToast("Les enseignants et élèves concernés ont été notifiés")} className="bg-ink-primary text-white px-4 py-2 rounded-full text-xs font-semibold">Notifier les personnes concernées</button>
        </div>
      </div>

      {/* Modify / Assign Slot with Overlap Detection */}
      <div className="glass-card rounded-[24px] p-6 md:p-7 space-y-4">
        <h3 className="font-semibold text-base">Modifier l’emploi du temps / Assigner un cours</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end">
          <div><label className="block text-xs font-semibold mb-1.5">Jour</label><select value={newSlot.day} onChange={(e) => setNewSlot({ ...newSlot, day: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm">{[["Sunday", "Dimanche"], ["Monday", "Lundi"], ["Tuesday", "Mardi"], ["Wednesday", "Mercredi"], ["Thursday", "Jeudi"]].map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
          <div><label className="block text-xs font-semibold mb-1.5">Créneau horaire (08:00–16:00)</label><select value={newSlot.time} onChange={(e) => setNewSlot({ ...newSlot, time: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm">{TIMETABLE_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}</select></div>
          <div><label className="block text-xs font-semibold mb-1.5">Matière</label><select value={newSlot.subject} onChange={(e) => setNewSlot({ ...newSlot, subject: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm">{subjects.map((s) => <option key={s.id}>{s.name}</option>)}</select></div>
          <div><label className="block text-xs font-semibold mb-1.5">Enseignant</label><select value={newSlot.teacher} onChange={(e) => setNewSlot({ ...newSlot, teacher: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm">{teachers.map((t) => <option key={t.id}>{t.name}</option>)}</select></div>
          <div><label className="block text-xs font-semibold mb-1.5">Salle</label><select value={newSlot.room} onChange={(e) => setNewSlot({ ...newSlot, room: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm"><option>R101</option><option>R204</option><option>R205</option><option>R301</option><option>R302</option><option>R303</option><option>Lab 1</option><option>Lab 2</option></select></div>
          <button
            disabled={Boolean(timetableOverlap)}
            onClick={() => {
              setTimetable([...timetable, { id: `TT-${Date.now()}`, ...newSlot, class: timetableClass }]);
              logAction(`Cours assigné : ${newSlot.subject} en ${timetableClass} (${newSlot.day} ${newSlot.time})`, "Emploi du temps");
              notifyToast("Cours ajouté à l’emploi du temps");
            }}
            className={`px-4 py-2.5 rounded-full text-sm font-semibold ${timetableOverlap ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-brand-primary text-white"}`}
          >
            + Ajouter un créneau
          </button>
        </div>
        {timetableOverlap && (
          <div className="bg-red-50 text-red-700 px-4 py-2 rounded-xl text-xs font-semibold">
            Chevauchement détecté : {timetableOverlap.teacher} / {timetableOverlap.room} est déjà réservé(e) le {({ Sunday: "Dimanche", Monday: "Lundi", Tuesday: "Mardi", Wednesday: "Mercredi", Thursday: "Jeudi" }[timetableOverlap.day] || timetableOverlap.day)} à {timetableOverlap.time}.
          </div>
        )}
      </div>

      <div className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-5 gap-4">
        {[["Sunday", "Dimanche"], ["Monday", "Lundi"], ["Tuesday", "Mardi"], ["Wednesday", "Mercredi"], ["Thursday", "Jeudi"]].map(([day, dayLabel]) => (
          <div key={day} className="space-y-3">
            <div className="font-bold text-sm px-1">{dayLabel}</div>
            {timetable
              .filter((t) => t.day === day && t.class === timetableClass)
              .sort((a, b) => a.time.localeCompare(b.time))
              .map((slot) => (
                <div key={slot.id} className="rounded-2xl p-4 space-y-1 bg-blue-50 text-brand-primary">
                  <div className="text-[11px] font-bold">{slot.time}</div>
                  <div className="text-sm font-bold text-ink-primary">{slot.subject}</div>
                  <div className="text-[11px] text-ink-secondary">{slot.teacher} · {slot.room}</div>
                </div>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
}
