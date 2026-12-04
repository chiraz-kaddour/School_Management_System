import { useApp } from "../context/AppContext";
import { ROLES } from "../data/constants";
import { Bell } from "lucide-react";

export default function Header() {
  const {
    setIsAuthenticated,
    currentRole,
    globalSearch,
    setGlobalSearch,
    switchRole,
    setActivePage,
    notifications,
    users,
    schoolConfig,
    t,
  } = useApp();

  const activeUserName = users.find((u) => u.role === currentRole)?.name || schoolConfig.director;
  const initials = activeUserName
    .split(" ")
    .filter((w) => !["Mme", "Mr.", "Prof."].includes(w))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "WA";

  return (
    <header className="bg-white rounded-full px-4 py-2.5 shadow-pill flex flex-wrap items-center justify-between gap-3">
      <input
        type="text"
        value={globalSearch}
        onChange={(e) => setGlobalSearch(e.target.value)}
        placeholder={t.searchPlaceholder}
        className="bg-slate-50 rounded-full px-4 py-2 text-sm w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
      />
      <div className="flex items-center gap-2.5 flex-wrap">
        <select
          value={currentRole}
          onChange={(e) => switchRole(e.target.value)}
          title="Switch active role to test module access"
          className="bg-brand-tint text-brand-primary px-3.5 py-1.5 rounded-full text-xs font-semibold focus:outline-none cursor-pointer"
        >
          {ROLES.map((r) => <option key={r} value={r}>{t.rolePrefix}: {r}</option>)}
        </select>
        <button
          onClick={() => setActivePage(currentRole === "Parent" || currentRole === "Student" ? "portal" : "communication")}
          title={t.announcements}
          className="relative w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-ink-primary transition"
        >
          <Bell className="w-4 h-4" />
          {notifications.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
              {notifications.length}
            </span>
          )}
        </button>
        <div className="hidden sm:flex items-center gap-2 bg-slate-100 pl-1.5 pr-3 py-1 rounded-full">
          <span className="w-6 h-6 rounded-full bg-brand-primary text-white text-[10px] font-bold flex items-center justify-center">
            {initials}
          </span>
          <span className="text-xs font-semibold text-ink-primary">{activeUserName}</span>
        </div>
        <button
          onClick={() => setIsAuthenticated(false)}
          className="bg-ink-primary text-white px-4 py-1.5 rounded-full text-xs font-semibold hover:opacity-90 transition"
        >
          {t.signOut}
        </button>
      </div>
    </header>
  );
}
