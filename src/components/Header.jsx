import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "../context/AppContext";
import { ROLES } from "../data/constants";
import { Bell, LogOut, Palette, Search, UserCog, X, ArrowRight } from "lucide-react";
import { BlurCrossfadeIcon, MorphIcon } from "./AnimatedIcons";

const THEMES = [
  { id: "aurora", label: "Aurora (Director)", bg: "linear-gradient(135deg, #6ee7b7 0%, #3b82f6 52%, #8b5cf6 100%)" },
  { id: "sunset", label: "Sunset", bg: "linear-gradient(120deg, #4a2038 0%, #71334b 48%, #552341 100%)" },
  { id: "graphite", label: "Graphite", bg: "linear-gradient(135deg, #cbd5e1 0%, #94a3b8 52%, #64748b 100%)" },
  { id: "admin", label: "Admin", bg: "linear-gradient(135deg, #bae6fd 0%, #c7d2fe 52%, #ddd6fe 100%)" },
  { id: "teacher", label: "Teacher", bg: "linear-gradient(135deg, #a7f3d0 0%, #99f6e4 52%, #bae6fd 100%)" },
  { id: "accountant", label: "Accountant", bg: "linear-gradient(135deg, #fde68a 0%, #fed7aa 52%, #fecaca 100%)" },
  { id: "secretary", label: "School Secretary", bg: "linear-gradient(135deg, #fbcfe8 0%, #e9d5ff 52%, #c7d2fe 100%)" },
  { id: "it_admin", label: "IT Admin", bg: "linear-gradient(135deg, #cbd5e1 0%, #94a3b8 52%, #93c5fd 100%)" },
  { id: "parent", label: "Parent", bg: "linear-gradient(135deg, #d9f99d 0%, #a7f3d0 52%, #99f6e4 100%)" },
  { id: "student", label: "Student", bg: "linear-gradient(135deg, #fed7aa 0%, #fde68a 52%, #bae6fd 100%)" },
];

export default function Header() {
  const {
    logout,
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

  const [showThemes, setShowThemes] = useState(false);
  const [showRoles, setShowRoles] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [activeTheme, setActiveTheme] = useState("aurora");
  const searchInputRef = useRef(null);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handleSelectTheme = (theme) => {
    setActiveTheme(theme.id);
    document.body.style.background = theme.bg;
    document.documentElement.setAttribute("data-theme", theme.id);
    setShowThemes(false);
  };

  const activeUser = users.find((u) => u.role === currentRole);
  const activeUserName = activeUser?.name || schoolConfig.director;
  const initials = activeUserName
    .split(" ")
    .filter((w) => !["Mme", "Mr.", "Prof."].includes(w))
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "WA";

  return (
    <>
    <header className="glass-header rounded-full px-4 py-2 flex flex-wrap items-center justify-between gap-3 relative z-30">
      {/* Search bar with icon */}
      <div className="glass-pill rounded-full px-4 py-2 flex items-center gap-3 w-full sm:w-[30rem] lg:w-[36rem] focus-within:ring-2 focus-within:ring-brand-primary/30 transition">
        <Search className="w-4 h-4 text-slate-500 shrink-0" />
        <input
          ref={searchInputRef}
          type="text"
          value={globalSearch}
          onChange={(e) => setGlobalSearch(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="bg-transparent text-sm w-full text-ink-primary placeholder:text-slate-500 focus:outline-none"
        />
      </div>

      {/* Right circular controls + profile */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Theme switcher circle */}
        <div className="relative">
          <button
            onClick={() => { setShowThemes((v) => !v); setShowRoles(false); }}
            title="Change theme"
            className="w-9 h-9 rounded-full glass-pill hover:bg-white/85 flex items-center justify-center text-ink-primary transition"
          >
            <BlurCrossfadeIcon active={showThemes} iconA={Palette} iconB={X} className="w-4 h-4" />
          </button>
          {showThemes && (
            <div className="absolute right-0 mt-2 w-44 glass-card rounded-2xl p-2 shadow-lg z-40 space-y-1 animate-elastic">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 py-1">Theme</div>
              {THEMES.map((th) => (
                <button
                  key={th.id}
                  onClick={() => handleSelectTheme(th)}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-medium transition ${
                    activeTheme === th.id ? "bg-brand-primary text-white" : "text-ink-primary hover:bg-white/70"
                  }`}
                >
                  <span className="w-3.5 h-3.5 rounded-full border border-white/80 shrink-0" style={{ background: th.bg }} />
                  {th.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Role switcher circle */}
        <div className="relative">
          <button
            onClick={() => { setShowRoles((v) => !v); setShowThemes(false); }}
            title={`${t.rolePrefix}: ${currentRole}`}
            className="w-9 h-9 rounded-full glass-pill hover:bg-white/85 flex items-center justify-center text-brand-primary transition"
          >
            <MorphIcon active={showRoles} variant="sliders-close" className="w-4 h-4" />
          </button>
          {showRoles && (
            <div className="absolute right-0 mt-2 w-48 glass-card rounded-2xl p-2 shadow-lg z-40 space-y-0.5 animate-elastic">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-500 px-2 py-1">Switch Role</div>
              {ROLES.map((r) => (
                <button
                  key={r}
                  onClick={() => { switchRole(r); setShowRoles(false); }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-medium transition ${
                    currentRole === r ? "bg-brand-primary text-white" : "text-ink-primary hover:bg-white/70"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Notification bell circle */}
        <button
          onClick={() => { setShowNotifications(true); setShowThemes(false); setShowRoles(false); }}
          title={t.announcements}
          className="relative w-9 h-9 rounded-full bg-white hover:bg-slate-50 shadow-sm flex items-center justify-center text-[#2d3339] transition"
        >
          <span className="relative inline-flex items-center justify-center">
            <Bell className="w-[18px] h-[18px]" strokeWidth={2.1} />
            {notifications.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white" />
            )}
          </span>
        </button>

        {/* Profile pill */}
        <button
          onClick={() => { setShowProfile(true); setShowThemes(false); setShowRoles(false); }}
          className="hidden sm:flex items-center gap-2.5 pl-1 pr-2.5 py-0.5 rounded-full hover:bg-white/60 transition cursor-pointer text-left"
        >
          <span className="w-9 h-9 rounded-full bg-sky-400 text-white text-xs font-bold flex items-center justify-center shadow-sm">
            {initials}
          </span>
          <div className="leading-tight">
            <div className="text-xs font-bold text-ink-primary">{activeUserName}</div>
            <div className="text-[10px] font-medium text-slate-500">{currentRole}</div>
          </div>
        </button>

        <button
          onClick={logout}
          title={t.signOut}
          aria-label={t.signOut}
          className="w-9 h-9 rounded-full bg-ink-primary text-white flex items-center justify-center hover:opacity-90 transition shadow-sm"
        >
          <LogOut className="w-5 h-5 text-white" strokeWidth={2.2} />
        </button>
      </div>
    </header>

    {showNotifications && createPortal(
      <div
        className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={() => setShowNotifications(false)}
      >
        <div
          className="w-full max-w-md bg-white/90 backdrop-blur-xl border border-white/80 rounded-[28px] p-5 shadow-2xl space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-ink-primary">{t.announcements || "Notifications"}</h3>
            <button
              onClick={() => setShowNotifications(false)}
              className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {notifications.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">No notifications right now.</p>
            ) : (
              notifications.map((n, idx) => (
                <div
                  key={n.id || idx}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/80 border border-slate-200/70 shadow-sm"
                >
                  <span className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-ink-primary shrink-0">
                    <Bell className="w-4 h-4" />
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-ink-primary truncate">{n.title || n.message || "Notification"}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{n.audience || n.category || "School Update"}</div>
                    {n.time && <div className="text-[10px] text-slate-400 mt-1">{n.time}</div>}
                  </div>
                  <span className="w-2 h-2 rounded-full bg-sky-400 shrink-0 mt-1.5" />
                </div>
              ))
            )}
          </div>
          <div className="flex items-center gap-2.5 pt-1">
            <button
              onClick={() => setShowNotifications(false)}
              className="flex-1 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-ink-primary transition"
            >
              Close
            </button>
            <button
              onClick={() => {
                setShowNotifications(false);
                setActivePage(currentRole === "Parent" || currentRole === "Student" ? "portal" : "communication");
              }}
              className="flex-1 py-2.5 rounded-full bg-ink-primary hover:opacity-90 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition"
            >
              View Details
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>,
      document.body
    )}

    {showProfile && createPortal(
      <div
        className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-sm flex items-center justify-center p-4"
        onClick={() => setShowProfile(false)}
      >
        <div
          className="w-full max-w-md bg-white/90 backdrop-blur-xl border border-white/80 rounded-[28px] p-6 shadow-2xl space-y-4"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <span className="w-12 h-12 rounded-full bg-sky-400 text-white text-base font-bold flex items-center justify-center shadow-sm">
                {initials}
              </span>
              <div>
                <h3 className="text-base font-bold text-ink-primary">{activeUserName}</h3>
                <p className="text-xs font-medium text-slate-500">{currentRole} · {schoolConfig.name}</p>
              </div>
            </div>
            <button
              onClick={() => setShowProfile(false)}
              className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/80 border border-slate-200/70 text-xs">
              <span className="font-semibold text-slate-600">Email</span>
              <span className="font-bold text-ink-primary">{activeUser?.email || "director@wahiba-academy.dz"}</span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/80 border border-slate-200/70 text-xs">
              <span className="font-semibold text-slate-600">Phone</span>
              <span className="font-bold text-ink-primary">{activeUser?.phone || "+213 550 10 20 30"}</span>
            </div>
            <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/80 border border-slate-200/70 text-xs">
              <span className="font-semibold text-slate-600">Status</span>
              <span className="font-bold text-emerald-600">Active</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <button
              onClick={() => setShowProfile(false)}
              className="flex-1 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-ink-primary transition"
            >
              Close
            </button>
            <button
              onClick={() => {
                setShowProfile(false);
                setActivePage("settings");
              }}
              className="flex-1 py-2.5 rounded-full bg-ink-primary hover:opacity-90 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition"
            >
              Settings
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>,
      document.body
    )}
    </>
  );
}
