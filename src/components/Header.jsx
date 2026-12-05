import { useEffect, useState } from "react";
import { Bell, LogOut, KeyRound } from "lucide-react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import { fmtDateTime } from "../utils/format";
import { ChangePasswordModal } from "../pages/ChangePassword";

export default function Header() {
  const { user, logout, lang, setLang, t } = useApp();
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [pwd, setPwd] = useState(false);

  const count = () => api.get("notifications/count").then((r) => setUnread(r.unread)).catch(() => {});
  useEffect(() => { count(); const id = setInterval(count, 60000); return () => clearInterval(id); }, []);

  const toggle = async () => {
    const next = !open;
    setOpen(next);
    if (next) {
      try { const r = await api.get("notifications"); setItems(r.notifications); setUnread(r.unread); } catch { /* ignore */ }
    }
  };
  const markAll = async () => {
    try { await api.post("notifications/read", { all: true }); setUnread(0); setItems(items.map((n) => ({ ...n, is_read: true }))); } catch { /* ignore */ }
  };

  const initials = user.name.split(" ").filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("");

  return (
    <header className="no-print panel px-4 py-3 flex flex-wrap items-center justify-between gap-3 relative z-20">
      <div>
        <div className="text-xs text-slate-400">{t.hello}</div>
        <div className="text-sm font-bold text-slate-800">{user.name}</div>
      </div>
      <div className="flex items-center gap-3 ml-auto">
        <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language" className="bg-[#f6f8fb] border border-slate-100 text-slate-600 px-3 py-2 rounded-xl text-xs font-semibold outline-none">
          <option value="Français">Français</option><option value="English">English</option><option value="العربية">العربية</option>
        </select>
        <div className="relative">
          <button onClick={toggle} aria-label="Notifications" className="relative w-9 h-9 rounded-xl bg-[#f6f8fb] text-slate-500 flex items-center justify-center hover:bg-cyan-50">
            <Bell size={17} />
            {unread > 0 && <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">{unread}</span>}
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-80 max-w-[85vw] bg-white border border-slate-100 rounded-2xl shadow-pill p-3 space-y-2 max-h-96 overflow-y-auto">
              <div className="flex items-center justify-between px-1">
                <b className="text-sm">Notifications</b>
                <button onClick={markAll} className="text-[11px] font-semibold text-brand-primary">Mark all read</button>
              </div>
              {items.length === 0 && <p className="text-xs text-slate-400 px-1 py-4 text-center">No notifications yet.</p>}
              {items.map((n) => (
                <div key={n.notification_id} className={`rounded-xl p-3 text-xs ${n.is_read ? "bg-slate-50" : "bg-blue-50"}`}>
                  <div className="font-semibold text-slate-800">{n.title}</div>
                  <div className="text-slate-500 mt-0.5">{n.message}</div>
                  <div className="text-[10px] text-slate-400 mt-1">{fmtDateTime(n.created_at)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <button onClick={() => setPwd(true)} title="Change password" aria-label="Change password" className="w-9 h-9 rounded-xl text-slate-400 hover:text-brand-primary hover:bg-blue-50 flex items-center justify-center"><KeyRound size={17} /></button>
        <div className="flex items-center gap-2 pl-2 border-l border-slate-100">
          <span className="w-9 h-9 rounded-full bg-[#dff7f7] text-[#168d98] text-xs font-extrabold flex items-center justify-center">{initials}</span>
          <div className="hidden sm:block"><div className="text-xs font-bold text-slate-800">{user.role}</div><div className="text-[10px] text-slate-400">{user.login_code}</div></div>
        </div>
        <button onClick={logout} title={t.signOut} aria-label={t.signOut} className="w-9 h-9 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center"><LogOut size={17} /></button>
      </div>
      {pwd && <ChangePasswordModal onClose={() => setPwd(false)} />}
    </header>
  );
}
