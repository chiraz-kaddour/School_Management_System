import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";
import { formatDZD, formatDayFr } from "../utils/format";

export default function Portal() {
  const {
    currentRole,
    students,
    setStudents,
    subjects,
    timetable,
    invoices,
    portalChildId,
    setPortalChildId,
    portalPhoneEdit,
    setPortalPhoneEdit,
    notifications,
    notifyToast,
    t,
  } = useApp();
  const tp = t.pages.portal;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary">{tp.title}</h1>
          <p className="text-sm text-slate-700">Academic results, attendance history, schedule, tuition & announcements</p>
        </div>
        {currentRole !== "Student" && (
          <select value={portalChildId} onChange={(e) => setPortalChildId(e.target.value)} className="bg-white rounded-full px-4 py-2 text-xs font-semibold shadow-sm">
            {students.slice(0, 3).map((s) => <option key={s.id} value={s.id}>Child: {s.name} ({s.class})</option>)}
          </select>
        )}
      </div>

      {(() => {
        const child = students.find((s) => s.id === portalChildId) || students[0];
        const childInvoices = invoices.filter((i) => i.student === child.name);
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="glass-card rounded-[24px] p-6 space-y-3">
              <h3 className="font-semibold">Academic Results · {child.name} ({child.class})</h3>
              {subjects.slice(0, 5).map((sub, i) => (
                <div key={sub.id} className="bg-slate-50 rounded-xl p-3 flex justify-between text-sm">
                  <span className="font-medium">{sub.name} (Coeff {sub.coeff})</span>
                  <span className="font-bold text-brand-primary">{(15.5 + (i % 3) * 1.1).toFixed(2)} / 20</span>
                </div>
              ))}
            </div>

            <div className="glass-card rounded-[24px] p-6 space-y-3">
              <h3 className="font-semibold">Attendance History & Schedule</h3>
              <div className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center text-sm">
                <span>Overall Attendance Rate</span>
                <span className="font-bold text-emerald-700">{child.attendance}</span>
              </div>
              <div className="text-xs font-semibold text-ink-secondary pt-1">Upcoming Lessons ({child.class})</div>
              {timetable.filter((t) => t.class === child.class).slice(0, 3).map((t) => (
                <div key={t.id} className="bg-slate-50 rounded-xl p-3 flex justify-between text-xs">
                  <span className="font-semibold">{formatDayFr(t.day)} · {t.time}</span>
                  <span>{t.subject} ({t.room})</span>
                </div>
              ))}
            </div>

            <div className="glass-card rounded-[24px] p-6 space-y-3">
              <h3 className="font-semibold">Tuition Fees (DZD)</h3>
              {childInvoices.length > 0 ? childInvoices.map((inv) => (
                <div key={inv.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center text-sm">
                  <div><div className="font-semibold">{inv.id}</div><div className="text-xs text-ink-secondary">{inv.installments} · {inv.date}</div></div>
                  <div className="flex items-center gap-2"><span className="font-bold">{formatDZD(inv.amount)}</span><Badge status={inv.status} /></div>
                </div>
              )) : <p className="text-xs text-ink-secondary">No pending invoices for {child.name}.</p>}
            </div>

            <div className="glass-card rounded-[24px] p-6 space-y-3">
              <h3 className="font-semibold">Update Permitted Contact Information</h3>
              <div className="flex gap-2">
                <input value={portalPhoneEdit} onChange={(e) => setPortalPhoneEdit(e.target.value)} className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2 text-sm" />
                <button onClick={() => { setStudents(students.map((s) => s.id === child.id ? { ...s, phone: portalPhoneEdit } : s)); notifyToast("Contact phone updated"); }} className="bg-brand-primary text-white px-5 py-2 rounded-full text-xs font-semibold">Update</button>
              </div>
              <h4 className="font-semibold text-xs text-ink-secondary pt-2">School Announcements</h4>
              {notifications.slice(0, 2).map((n) => (
                <div key={n.id} className="bg-slate-50 rounded-xl p-3 text-xs">
                  <div className="font-semibold">{n.title}</div>
                  <div className="text-ink-secondary mt-0.5">{n.body}</div>
                </div>
              ))}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
