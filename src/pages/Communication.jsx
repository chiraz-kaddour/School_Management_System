import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";

export default function Communication() {
  const {
    notifications,
    setNotifications,
    newNotif,
    setNewNotif,
    notifTypesConfig,
    setNotifTypesConfig,
    logAction,
    notifyToast,
    t,
  } = useApp();
  const tc = t.pages.communication;

  return (
    <div className="space-y-5">
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary">{tc.title}</h1>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newNotif.title) return;
            const created = { id: `NTF-${Date.now()}`, ...newNotif, time: "Just now" };
            setNotifications([created, ...notifications]);
            logAction(`Sent ${created.type}: ${created.title}`, "Communication");
            setNewNotif({ type: "General Announcement", audience: "All Parents & Students", title: "", body: "" });
            notifyToast("Notification published");
          }}
          className="lg:col-span-5 glass-card rounded-[24px] p-6 space-y-4"
        >
          <h3 className="font-semibold">Publish Announcement / Send Notification</h3>
          <div>
            <label className="block text-xs font-semibold mb-1">Notification Type</label>
            <select value={newNotif.type} onChange={(e) => setNewNotif({ ...newNotif, type: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm">
              {Object.keys(notifTypesConfig).filter((k) => notifTypesConfig[k]).map((k) => <option key={k}>{k}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Target Audience</label>
            <select value={newNotif.audience} onChange={(e) => setNewNotif({ ...newNotif, audience: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm">
              <option>All Parents & Students</option>
              <option>Parents</option>
              <option>Teachers</option>
              <option>Parents (Overdue Tuition)</option>
            </select>
          </div>
          <div><label className="block text-xs font-semibold mb-1">Title *</label><input required value={newNotif.title} onChange={(e) => setNewNotif({ ...newNotif, title: e.target.value })} placeholder="Announcement title" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1">Message</label><textarea rows="3" value={newNotif.body} onChange={(e) => setNewNotif({ ...newNotif, body: e.target.value })} placeholder="Details..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
          <button type="submit" className="w-full bg-brand-primary text-white py-2.5 rounded-full text-xs font-semibold">Send Notification</button>
        </form>

        <div className="lg:col-span-7 space-y-5">
          <div className="glass-card rounded-[24px] p-6 space-y-3">
            <h3 className="font-semibold">Sent Notifications & Announcements</h3>
            {notifications.map((n) => (
              <div key={n.id} className="bg-slate-50 rounded-xl p-4 space-y-1">
                <div className="flex justify-between items-center gap-2"><span className="font-semibold text-sm">{n.title}</span><Badge status={n.type} /></div>
                <p className="text-xs text-ink-secondary">{n.body}</p>
                <div className="text-[11px] text-ink-muted">{n.audience} · {n.time}</div>
              </div>
            ))}
          </div>

          <div className="glass-card rounded-[24px] p-6 space-y-3">
            <h3 className="font-semibold text-sm">Configure Notification Types</h3>
            <div className="grid grid-cols-2 gap-3">
              {Object.keys(notifTypesConfig).map((k) => (
                <label key={k} className="bg-slate-50 rounded-xl p-3 flex items-center justify-between text-xs font-semibold cursor-pointer">
                  <span>{k}</span>
                  <input type="checkbox" checked={notifTypesConfig[k]} onChange={() => setNotifTypesConfig({ ...notifTypesConfig, [k]: !notifTypesConfig[k] })} className="accent-brand-primary" />
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
