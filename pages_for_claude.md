# School Management System — UI/UX Code Bundle


---
## src\index.css
```jsx
@tailwind base;
@tailwind components;
@tailwind utilities;

html {
  font-size: 90%;
}

body {
  font-family: "Plus Jakarta Sans", sans-serif;
  background: linear-gradient(135deg, #6ee7b7 0%, #3b82f6 52%, #8b5cf6 100%);
  min-height: 100vh;
  color: #0b0f19;
  transition: background 0.3s ease;
}

.action-tile-grad {
  background: linear-gradient(135deg, #1d8bf8 0%, #4f46e5 100%);
}

.brand-mark-grad {
  background: linear-gradient(135deg, #2dd4bf 0%, #1d8bf8 100%);
}

.showcase-grad {
  background: linear-gradient(145deg, #0b0f19 0%, #142d59 60%, #1d8bf8 100%);
}

.glass-panel {
  background: rgba(255, 255, 255, 0.40);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.55);
  box-shadow: 0 8px 32px rgba(15, 23, 42, 0.08);
}

.glass-card {
  background: rgba(248, 250, 252, 0.50);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 255, 255, 0.60);
  box-shadow: 0 4px 20px rgba(15, 23, 42, 0.05);
}

.glass-pill {
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.65);
}

```

---
## src\App.jsx
```jsx
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useApp } from "./context/AppContext";
import AuthScreen from "./pages/AuthScreen";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Toast from "./components/Toast";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Students from "./pages/Students";
import Teachers from "./pages/Teachers";
import Academics from "./pages/Academics";
import Attendance from "./pages/Attendance";
import Timetable from "./pages/Timetable";
import Finance from "./pages/Finance";
import Portal from "./pages/Portal";
import Communication from "./pages/Communication";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

const PAGES = {
  dashboard: Dashboard,
  users: Users,
  students: Students,
  teachers: Teachers,
  academics: Academics,
  attendance: Attendance,
  timetable: Timetable,
  finance: Finance,
  portal: Portal,
  communication: Communication,
  reports: Reports,
  settings: Settings,
};

export default function App() {
  const { isAuthenticated, setIsAuthenticated, setCurrentRole, setActivePage, activePage, schoolConfig } = useApp();
  const pageContainerRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !pageContainerRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        pageContainerRef.current,
        { opacity: 0, y: 12 },
        { opacity: 1, y: 0, duration: 0.35, ease: "power2.out", clearProps: "transform" }
      );
    }, pageContainerRef);
    return () => ctx.revert();
  }, [activePage, isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <AuthScreen
        onLogin={(role) => {
          setCurrentRole(role);
          setActivePage(role === "Parent" || role === "Student" ? "portal" : "dashboard");
          setIsAuthenticated(true);
        }}
        schoolName={schoolConfig.name}
      />
    );
  }

  const Page = PAGES[activePage] || Dashboard;

  return (
    <div className="min-h-screen p-3 md:p-5 flex flex-col lg:flex-row gap-4 max-w-[1600px] mx-auto">
      <Toast />
      <Sidebar />
      <main className="flex-1 flex flex-col gap-4 min-w-0">
        <Header />
        <div className="glass-panel rounded-[28px] p-5 md:p-6 flex-1">
          <div ref={pageContainerRef} key={activePage}>
            <Page />
          </div>
        </div>
      </main>
    </div>
  );
}

```

---
## src\components\Header.jsx
```jsx
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useApp } from "../context/AppContext";
import { ROLES } from "../data/constants";
import { Bell, LogOut, Palette, Search, UserCog, X, ArrowRight } from "lucide-react";

const THEMES = [
  { id: "aurora", label: "Aurora", bg: "linear-gradient(135deg, #6ee7b7 0%, #3b82f6 52%, #8b5cf6 100%)" },
  { id: "sunset", label: "Sunset", bg: "linear-gradient(135deg, #fdba74 0%, #f472b6 52%, #c084fc 100%)" },
  { id: "graphite", label: "Graphite", bg: "linear-gradient(135deg, #cbd5e1 0%, #94a3b8 52%, #64748b 100%)" },
];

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
    <header className="glass-panel rounded-full px-4 py-2 flex flex-wrap items-center justify-between gap-3 relative z-30">
      {/* Search bar with icon + Ctrl K */}
      <div className="glass-pill rounded-full px-3.5 py-1.5 flex items-center gap-2.5 w-full sm:w-96 focus-within:ring-2 focus-within:ring-brand-primary/30">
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
            <Palette className="w-4 h-4" />
          </button>
          {showThemes && (
            <div className="absolute right-0 mt-2 w-44 glass-card rounded-2xl p-2 shadow-lg z-40 space-y-1">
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
            <UserCog className="w-4 h-4" />
          </button>
          {showRoles && (
            <div className="absolute right-0 mt-2 w-48 glass-card rounded-2xl p-2 shadow-lg z-40 space-y-0.5">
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
          className="relative w-9 h-9 rounded-full glass-pill hover:bg-white/85 flex items-center justify-center text-ink-primary transition"
        >
          <Bell className="w-4 h-4" />
          {notifications.length > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
              {notifications.length}
            </span>
          )}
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
          onClick={() => setIsAuthenticated(false)}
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

```

---
## src\components\Sidebar.jsx
```jsx
import { useEffect, useRef } from "react";
import gsap from "gsap";
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  BookOpen,
  CalendarCheck,
  Clock,
  Wallet,
  MessageSquare,
  BarChart3,
  UserCheck,
  ShieldCheck,
  SlidersHorizontal,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import BrandMark from "./BrandMark";

const NAV_GROUPS = [
  { label: "OVERVIEW", ids: ["dashboard", "reports"] },
  { label: "PEOPLE", ids: ["students", "teachers", "portal", "users"] },
  { label: "ACADEMICS", ids: ["academics", "attendance", "timetable", "communication"] },
  { label: "SYSTEM", ids: ["finance", "settings"] },
];

const NAV_ICONS = {
  dashboard: LayoutDashboard,
  students: GraduationCap,
  teachers: Users,
  academics: BookOpen,
  attendance: CalendarCheck,
  timetable: Clock,
  finance: Wallet,
  communication: MessageSquare,
  reports: BarChart3,
  portal: UserCheck,
  users: ShieldCheck,
  settings: SlidersHorizontal,
};

export default function Sidebar() {
  const {
    activePage,
    setActivePage,
    schoolConfig,
    visibleNavItems,
    t,
  } = useApp();
  const navRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".sidebar-nav-item",
        { x: -12, opacity: 0 },
        { x: 0, opacity: 1, duration: 0.4, stagger: 0.035, ease: "power2.out", clearProps: "transform" }
      );
    }, navRef);
    return () => ctx.revert();
  }, []);

  return (
    <aside className="w-full lg:w-64 glass-panel rounded-[28px] p-5 flex flex-col justify-between shrink-0">
      <div className="space-y-5">
        <div className="flex items-center gap-2.5 px-2">
          <BrandMark size={34} label={schoolConfig.name} />
          <div>
            <span className="font-bold text-base tracking-tight text-ink-primary block leading-none">{schoolConfig.name}</span>
            <span className="text-[11px] font-medium text-ink-secondary">CEM & Lycée</span>
          </div>
        </div>
        <nav ref={navRef} className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
          {NAV_GROUPS.map((group) => {
            const items = visibleNavItems.filter((item) => group.ids.includes(item.id));
            if (items.length === 0) return null;
            return (
              <div key={group.label} className="flex lg:flex-col gap-0.5 lg:mb-2">
                <div className="hidden lg:block text-[10px] font-bold tracking-wider uppercase text-slate-700/85 px-3 pt-1.5 pb-1">
                  {group.label}
                </div>
                {items.map((item) => {
                  const active = activePage === item.id;
                  const Icon = NAV_ICONS[item.id] || LayoutDashboard;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActivePage(item.id)}
                      className={`sidebar-nav-item group flex items-center gap-3 px-3.5 py-2 rounded-full text-sm transition-all duration-200 whitespace-nowrap ${
                        active
                          ? "bg-brand-primary text-white font-semibold shadow-sm"
                          : "text-slate-800 hover:bg-white/75 hover:text-brand-primary font-medium"
                      }`}
                    >
                      <Icon className={`w-4 h-4 shrink-0 transition-colors ${active ? "text-white" : "text-slate-700 group-hover:text-brand-primary"}`} strokeWidth={active ? 2.2 : 2} />
                      {t.nav[item.id] || item.label}
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>
      <div className="hidden lg:block glass-card rounded-2xl p-3.5 mt-6 space-y-1">
        <div className="text-xs font-semibold text-ink-primary">{schoolConfig.name}</div>
        <div className="text-[11px] text-ink-secondary">CEM & Lycée · {schoolConfig.language}</div>
      </div>
    </aside>
  );
}

```

---
## src\pages\Academics.jsx
```jsx
import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";
import { LEVEL_OPTIONS } from "../data/constants";

export default function Academics() {
  const {
    academicTab,
    setAcademicTab,
    terms,
    setTerms,
    newTerm,
    setNewTerm,
    classesList,
    setClassesList,
    newClass,
    setNewClass,
    subjects,
    setSubjects,
    newSubject,
    setNewSubject,
    academicRules,
    setAcademicRules,
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink-primary">Academic Structure</h1>
        <div className="flex gap-2 flex-wrap">
          {[["classes", "Classes & Groups"], ["subjects", "Subjects & Coefficients"], ["rules", "Academic Rules"]].map(([k, l]) => (
            <button key={k} onClick={() => setAcademicTab(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${academicTab === k ? "bg-ink-primary text-white" : "bg-white text-ink-primary"}`}>{l}</button>
          ))}
        </div>
      </div>

      {academicTab === "classes" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newClass.name) return;
              setClassesList([...classesList, { id: `CLS-${Date.now()}`, name: newClass.name, level: newClass.level, groups: ["Group 1", "Group 2"], studentsCount: 0 }]);
              setNewClass({ name: "", level: "1AM (CEM)" });
            }}
            className="glass-card rounded-[24px] p-5 flex flex-wrap gap-3 items-end"
          >
            <div className="flex-1 min-w-[160px]"><label className="block text-xs font-semibold mb-1">Class Name</label><input required value={newClass.name} onChange={(e) => setNewClass({ ...newClass, name: e.target.value })} placeholder="e.g. 2AM-B or 1AS-B" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div className="flex-1 min-w-[160px]"><label className="block text-xs font-semibold mb-1">Level (CEM / Lycée)</label><select value={newClass.level} onChange={(e) => setNewClass({ ...newClass, level: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm">{LEVEL_OPTIONS.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}</select></div>
            <button type="submit" className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">+ Create Class</button>
          </form>
          <div className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {classesList.map((c) => (
              <div key={c.id} className="bg-slate-50 rounded-2xl p-4 flex justify-between items-center gap-2">
                <div>
                  <div className="font-semibold text-sm">{c.name}</div>
                  <div className="text-xs text-ink-secondary">Divided into: {c.groups.join(", ")}</div>
                </div>
                <span className="bg-white border border-slate-200 px-3 py-1 rounded-full text-xs font-semibold">{c.studentsCount} students</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {academicTab === "subjects" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newSubject.name) return;
              setSubjects([...subjects, { id: `SUB-${subjects.length + 1}`, name: newSubject.name, coeff: Number(newSubject.coeff) || 1, level: "CEM & Lycée" }]);
              setNewSubject({ name: "", coeff: 2 });
            }}
            className="glass-card rounded-[24px] p-5 flex flex-wrap gap-3 items-end"
          >
            <div className="flex-1 min-w-[180px]"><label className="block text-xs font-semibold mb-1">Subject Name</label><input required value={newSubject.name} onChange={(e) => setNewSubject({ ...newSubject, name: e.target.value })} placeholder="e.g. Islamic Education" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div className="w-32"><label className="block text-xs font-semibold mb-1">Coefficient</label><input type="number" min="1" max="6" value={newSubject.coeff} onChange={(e) => setNewSubject({ ...newSubject, coeff: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">+ Add Subject</button>
          </form>
          <div className="glass-card rounded-[24px] p-6 space-y-2.5">
            {subjects.map((sub) => (
              <div key={sub.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center text-sm">
                <span className="font-semibold">{sub.name} <span className="text-xs text-ink-secondary">({sub.level})</span></span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-secondary">Coeff:</span>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={sub.coeff}
                    onChange={(e) => setSubjects(subjects.map((x) => x.id === sub.id ? { ...x, coeff: Number(e.target.value) } : x))}
                    className="w-16 bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-center"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {academicTab === "rules" && (
        <div className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div><label className="block text-xs font-semibold mb-1.5">Minimum Attendance Rate (%)</label><input type="number" value={academicRules.minAttendancePct} onChange={(e) => setAcademicRules({ ...academicRules, minAttendancePct: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1.5">Absence Justification Deadline (Days)</label><input type="number" value={academicRules.justificationDeadlineDays} onChange={(e) => setAcademicRules({ ...academicRules, justificationDeadlineDays: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1.5">Max Unjustified Absences / Term</label><input type="number" value={academicRules.maxUnjustifiedAbsences} onChange={(e) => setAcademicRules({ ...academicRules, maxUnjustifiedAbsences: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
        </div>
      )}
    </div>
  );
}

```

---
## src\pages\Attendance.jsx
```jsx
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
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink-primary">Attendance & Absence Management</h1>
        <div className="flex gap-2 flex-wrap">
          {[["overview", "History & Rates"], ["record", "Record Roll Call"], ["policies", "Policies"]].map(([k, l]) => (
            <button key={k} onClick={() => setAttendanceView(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${attendanceView === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      {attendanceView === "overview" && (
        <div className="glass-card rounded-[24px] p-6 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <h3 className="font-semibold">Previous Attendance & Absence Justifications</h3>
            <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">School Attendance Rate: 95.4%</span>
          </div>
          {students.map((s) => {
            const rec = rollCall[s.id];
            const st = rec ? rec.status : "Present";
            return (
              <div key={s.id} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
                <div>
                  <div className="text-sm font-semibold">{s.name} · {s.class}</div>
                  <div className="text-xs text-ink-secondary">
                    Rate: {s.attendance} {rec?.justification ? `· Justification: ${rec.justification}` : ""}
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
                {classesList.map((c) => <option key={c.id} value={c.name}>Class {c.name}</option>)}
              </select>
              <select value={rollCallSubject} onChange={(e) => setRollCallSubject(e.target.value)} className="bg-slate-100 rounded-full px-4 py-2 text-xs font-semibold">
                <option>Mathematics (08:00–09:00)</option>
                <option>Physics & Technology (10:00–11:00)</option>
                <option>Arabic Language (13:00–14:00)</option>
                <option>English Language (15:00–16:00)</option>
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

```

---
## src\pages\AuthScreen.jsx
```jsx
import { useState } from "react";
import BrandMark from "../components/BrandMark";
import { useApp } from "../context/AppContext";

export default function AuthScreen({ onLogin, schoolName }) {
  const { t, schoolConfig, setSchoolConfig } = useApp();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("director@wahiba-academy.dz");
  const [password, setPassword] = useState("Hello There!");
  const [showPass, setShowPass] = useState(false);

  return (
    <div className="min-h-screen p-6 md:p-10 flex flex-col items-center justify-center gap-7">
      <div className="bg-white rounded-full px-5 py-2.5 shadow-pill flex items-center gap-6 flex-wrap justify-center">
        <div className="flex items-center gap-2.5">
          <BrandMark size={28} label={schoolName} />
          <span className="font-bold text-base tracking-tight text-ink-primary">{schoolName}</span>
        </div>
        <div className="hidden sm:flex items-center gap-5 text-sm font-medium text-ink-secondary">
          <button onClick={() => setMode("login")} className="hover:text-ink-primary">{t.auth.signIn}</button>
          <button onClick={() => setMode("forgot")} className="hover:text-ink-primary">{t.auth.forgot}</button>
          <button onClick={() => setMode("change")} className="hover:text-ink-primary">{t.auth.changePwd}</button>
        </div>
        <select
          value={schoolConfig.language}
          onChange={(e) => setSchoolConfig({ ...schoolConfig, language: e.target.value })}
          className="bg-slate-100 rounded-full px-3 py-1 text-xs font-semibold text-ink-primary focus:outline-none cursor-pointer"
        >
          <option value="Français">Français</option>
          <option value="English">English</option>
          <option value="العربية">العربية</option>
        </select>
      </div>

      {mode === "login" && (
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-7">
          <div className="bg-white rounded-[28px] p-8 md:p-12 shadow-card flex flex-col justify-center gap-6">
            <BrandMark size={52} label={schoolName} />
            <div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary leading-tight">
                Manage{" "}
                <span className="bg-[#FFF033] px-2.5 py-0.5 rounded-lg inline-block">Wahiba Help</span>
                <br />
                Academy Portal
              </h1>
              <p className="text-ink-secondary text-sm md:text-base mt-3">
                {t.auth.subtitle}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-primary mb-1.5">{t.auth.email}</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-primary focus:bg-white transition" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-primary mb-1.5">{t.auth.password}</label>
                <div className="relative">
                  <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm pr-16 focus:outline-none focus:border-brand-primary focus:bg-white transition" />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand-primary">
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-ink-secondary cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  Keep session active
                </label>
                <button onClick={() => setMode("forgot")} className="font-semibold text-brand-primary hover:underline">{t.auth.forgot}</button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button onClick={() => onLogin("Director")} className="bg-brand-primary hover:bg-brand-hover text-white font-semibold text-sm px-8 py-3 rounded-full transition shadow-sm">
                {t.auth.signIn}
              </button>
            </div>
          </div>

          <div className="showcase-grad rounded-[28px] p-8 md:p-10 text-white flex flex-col justify-between gap-8 shadow-card">
            <div className="space-y-4">
              <span className="inline-block bg-white/15 border border-white/20 px-4 py-1.5 rounded-full text-xs font-semibold">
                {t.auth.yearBadge}
              </span>
              <h2 className="text-2xl md:text-3xl font-bold leading-snug">
                {schoolName}
              </h2>
              <p className="text-slate-200 text-sm leading-relaxed">
                {t.auth.desc}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[["480", t.auth.studentsLbl], ["95.4%", t.auth.attendanceLbl], ["36", t.auth.teachersLbl]].map(([val, lbl]) => (
                <div key={lbl} className="bg-white/10 border border-white/20 backdrop-blur rounded-2xl p-4">
                  <div className="text-xl md:text-2xl font-bold">{val}</div>
                  <div className="text-xs text-slate-200 mt-1">{lbl}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {["CEM & Lycée", "Smart Attendance", "Timetable", "DZD Finance", "Parent & Student Portal"].map((f) => (
                <span key={f} className="bg-white/15 border border-white/25 px-4 py-1.5 rounded-full text-xs font-semibold">{f}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {mode === "forgot" && (
        <div className="bg-white rounded-[28px] p-10 shadow-card w-full max-w-md space-y-6">
          <BrandMark size={48} label={schoolName} />
          <div>
            <h2 className="text-2xl font-bold text-ink-primary">Reset your password</h2>
            <p className="text-sm text-ink-secondary mt-2">Enter your {schoolName} email to receive a secure reset token.</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-primary mb-1.5">Registered Email</label>
            <input type="email" defaultValue="director@wahiba-academy.dz" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" />
          </div>
          <button onClick={() => setMode("change")} className="w-full bg-brand-primary text-white font-semibold text-sm py-3 rounded-full hover:bg-brand-hover transition">Continue to Password Reset</button>
          <button onClick={() => setMode("login")} className="text-xs font-semibold text-ink-secondary hover:text-ink-primary">← Return to Sign in</button>
        </div>
      )}

      {mode === "change" && (
        <div className="bg-white rounded-[28px] p-10 shadow-card w-full max-w-md space-y-5">
          <BrandMark size={48} label={schoolName} />
          <div>
            <h2 className="text-2xl font-bold text-ink-primary">Change / Set New Password</h2>
            <p className="text-sm text-ink-secondary mt-2">Choose a strong password with at least 8 characters.</p>
          </div>
          <div><label className="block text-xs font-semibold text-ink-primary mb-1.5">New Password</label><input type="password" defaultValue="••••••••••••" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" /></div>
          <div><label className="block text-xs font-semibold text-ink-primary mb-1.5">Confirm Password</label><input type="password" defaultValue="••••••••••••" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" /></div>
          <button onClick={() => setMode("login")} className="w-full bg-ink-primary text-white font-semibold text-sm py-3 rounded-full hover:opacity-90 transition">Save New Password</button>
          <button onClick={() => setMode("login")} className="text-xs font-semibold text-ink-secondary hover:text-ink-primary">← Return to Sign in</button>
        </div>
      )}
    </div>
  );
}

// --- MAIN APP ---

```

---
## src\pages\Communication.jsx
```jsx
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
  } = useApp();

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink-primary">Communication & Notifications</h1>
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

```

---
## src\pages\Dashboard.jsx
```jsx
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import gsap from "gsap";
import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";
import { formatDZD } from "../utils/format";
import { UserPlus, SquareCheck, SquarePen, CreditCard, X, ArrowRight } from "lucide-react";

export default function Dashboard() {
  const {
    setActivePage,
    schoolConfig,
    auditLog,
    students,
    setStudentView,
    teachers,
    staff,
    classesList,
    setAttendanceView,
    notifications,
    absentCountToday,
    totalCollected,
    totalExpected,
    totalExpenses,
    currentRole,
    allowedModules,
    users,
    t,
  } = useApp();

  const activeUserName = users.find((u) => u.role === currentRole)?.name || schoolConfig.director;
  const dashRef = useRef(null);
  const [activeStatModal, setActiveStatModal] = useState(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 1. Staggered card entrance
      gsap.fromTo(
        ".dash-animate-card",
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.055, ease: "power3.out", clearProps: "transform" }
      );

      // 2. KPI & Donut number count-ups
      gsap.utils.toArray(".kpi-count").forEach((el) => {
        const target = parseFloat(el.dataset.target || "0");
        const suffix = el.dataset.suffix || "";
        const decimals = parseInt(el.dataset.decimals || "0", 10);
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: target,
          duration: 1.0,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = proxy.val.toFixed(decimals) + suffix;
          },
        });
      });

      // 3. Donut ring clockwise arc sweep
      gsap.utils.toArray(".donut-arc").forEach((circle, i) => {
        const len = parseFloat(circle.dataset.circumference || "0");
        gsap.fromTo(
          circle,
          { strokeDashoffset: len },
          { strokeDashoffset: 0, duration: 1.0, delay: 0.15 + i * 0.12, ease: "power3.out" }
        );
      });

      // 4. Staggered attendance bar rise
      gsap.fromTo(
        ".attendance-bar",
        { scaleY: 0, transformOrigin: "bottom center" },
        { scaleY: 1, duration: 0.75, stagger: 0.06, delay: 0.2, ease: "power2.out" }
      );

      // 5. Finance line graph draw-in
      gsap.utils.toArray(".finance-line-path").forEach((path, i) => {
        const length = path.getTotalLength ? path.getTotalLength() : 700;
        gsap.fromTo(
          path,
          { strokeDasharray: length, strokeDashoffset: length },
          { strokeDashoffset: 0, duration: 1.2, delay: 0.25 + i * 0.15, ease: "power2.out" }
        );
      });
    }, dashRef);

    return () => ctx.revert();
  }, []);

  const canSeeAttendance = allowedModules.includes("attendance");
  const canSeeFinance = allowedModules.includes("finance");
  const canSeeStudents = allowedModules.includes("students") || ["Director", "Admin", "Accountant", "IT Admin"].includes(currentRole);
  const canSeeAudit = ["Director", "Admin", "Accountant", "IT Admin"].includes(currentRole);
  const canSeeReports = allowedModules.includes("reports");

  const quickActions = [
    allowedModules.includes("students") && [t.registerStudent, UserPlus, () => { setActivePage("students"); setStudentView("form"); }],
    canSeeAttendance && [t.recordAbsences, SquareCheck, () => { setActivePage("attendance"); setAttendanceView("record"); }],
    allowedModules.includes("communication") && [t.publishNotice, SquarePen, () => setActivePage("communication")],
    canSeeFinance && [t.recordPayment, CreditCard, () => setActivePage("finance")],
  ].filter(Boolean);

  const kpiCards = [
    canSeeStudents && [t.totalStudents, 470 + students.length, "", 0, "CEM & Lycée", "bg-emerald-50 text-emerald-700"],
    [t.teachersStaff, teachers.length + staff.length, "", 0, `${teachers.length} Teachers · ${staff.length} Staff`, "bg-blue-50 text-brand-primary"],
    ["Active Classes", classesList.length, "", 0, "CEM & Lycée", "bg-slate-100 text-slate-600"],
    canSeeAttendance && [t.absenceRate, 4.6, "%", 1, `${absentCountToday} absent in roll call`, "bg-red-50 text-red-700"],
  ].filter(Boolean);

  return (
    <div ref={dashRef} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-ink-primary">
            {t.goodMorning}{" "}
            <span className="bg-[#FFF033] px-2.5 py-0.5 rounded-lg inline-block">{activeUserName}</span>
          </h1>
          <p className="text-sm text-slate-700 mt-1">{schoolConfig.name} · {t.overviewSub}</p>
        </div>
        <div className="flex gap-2.5">
          {canSeeReports && (
            <button onClick={() => setActivePage("reports")} className="bg-white border border-slate-200 text-ink-primary px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm hover:bg-slate-50">
              {t.viewReports}
            </button>
          )}
          {allowedModules.includes("students") && (
            <button onClick={() => { setActivePage("students"); setStudentView("form"); }} className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm hover:bg-brand-hover">
              {t.newStudent}
            </button>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      {quickActions.length > 0 && (
        <div className="dash-animate-card glass-card rounded-[24px] p-5 grid grid-cols-2 md:grid-cols-4 gap-4">
          {quickActions.map(([label, Icon, action]) => (
            <button key={label} onClick={action} className="action-tile-grad text-white rounded-2xl py-5 px-4 flex flex-col items-center justify-center gap-2.5 hover:scale-[1.02] transition shadow-sm">
              <span className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
                <Icon className="w-[18px] h-[18px]" strokeWidth={2} />
              </span>
              <span className="text-sm font-semibold">{label}</span>
            </button>
          ))}
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map(([lbl, target, suffix, decimals, badge, cls]) => (
          <div
            key={lbl}
            onClick={() =>
              setActiveStatModal({
                title: lbl,
                subtitle: badge,
                value: `${target}${suffix}`,
                details: [
                  { label: "Current Value", val: `${target}${suffix}` },
                  { label: "Scope", val: schoolConfig.name },
                  { label: "Status", val: badge },
                ],
              })
            }
            className="dash-animate-card glass-card rounded-[24px] p-5 flex flex-col justify-between gap-3 hover:-translate-y-0.5 transition-transform duration-200 cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-ink-primary">{lbl}</span>
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${cls}`}>{badge}</span>
            </div>
            <div
              className="kpi-count text-3xl font-bold text-ink-primary"
              data-target={target}
              data-suffix={suffix}
              data-decimals={decimals}
            >
              {target}{suffix}
            </div>
          </div>
        ))}
      </div>

      {/* Main Dashboard Grid: Left/Center Charts (8 cols) + Right Activity Column (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left / Center Area (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Top Row: Students Donut + Weekly Attendance Grouped Bars */}
          {(canSeeStudents || canSeeAttendance) && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {/* Students Donut Widget */}
            {canSeeStudents && (
            <div
              onClick={() =>
                setActiveStatModal({
                  type: "students-donut",
                  title: t.students,
                  subtitle: "CEM & Lycée Gender Distribution",
                  value: `${470 + students.length} Total`,
                  page: "students",
                  pageLabel: "Open Students",
                  details: [
                    { label: `${t.boys} (55%)`, val: `${Math.round((470 + students.length) * 0.55)} students` },
                    { label: `${t.girls} (45%)`, val: `${Math.round((470 + students.length) * 0.45)} students` },
                  ],
                })
              }
              className={`${canSeeAttendance ? "md:col-span-5" : "md:col-span-12"} dash-animate-card glass-card rounded-[24px] p-6 flex flex-col justify-between space-y-4 cursor-pointer hover:-translate-y-0.5 transition-transform duration-200`}
            >
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-base text-ink-primary">{t.students}</h3>
                <span className="bg-slate-100 text-ink-secondary px-2.5 py-1 rounded-full text-[11px] font-semibold">CEM & Lycée</span>
              </div>
              <div className="flex items-center justify-center py-2">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                    <circle cx="60" cy="60" r="46" fill="none" stroke="#e2e8f0" strokeWidth="14" />
                    <circle
                      className="donut-arc"
                      data-circumference={2 * Math.PI * 46}
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="14"
                      strokeDasharray={`${2 * Math.PI * 46 * 0.55} ${2 * Math.PI * 46}`}
                      strokeLinecap="round"
                    />
                    <circle
                      className="donut-arc"
                      data-circumference={2 * Math.PI * 30}
                      cx="60"
                      cy="60"
                      r="30"
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="10"
                      strokeDasharray={`${2 * Math.PI * 30 * 0.45} ${2 * Math.PI * 30}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="kpi-count text-lg font-bold text-ink-primary" data-target={470 + students.length} data-decimals="0">{470 + students.length}</span>
                    <span className="text-[10px] font-medium text-ink-secondary">Total</span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-sky-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-ink-primary">{Math.round((470 + students.length) * 0.55)}</div>
                    <div className="text-[11px] text-ink-secondary">{t.boys} (55%)</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-indigo-400 shrink-0" />
                  <div>
                    <div className="text-sm font-bold text-ink-primary">{Math.round((470 + students.length) * 0.45)}</div>
                    <div className="text-[11px] text-ink-secondary">{t.girls} (45%)</div>
                  </div>
                </div>
              </div>
            </div>
            )}

            {/* Attendance Grouped Bar Chart */}
            {canSeeAttendance && (
            <div
              onClick={() =>
                setActiveStatModal({
                  type: "attendance-bars",
                  title: t.attendanceTitle,
                  subtitle: "Weekly Present vs Absent",
                  value: "95.4% Avg",
                  page: "attendance",
                  pageLabel: "Open Attendance",
                  details: [
                    { label: "Sun", val: "96% Present · 4% Absent" },
                    { label: "Mon", val: "95% Present · 5% Absent" },
                    { label: "Tue", val: "97% Present · 3% Absent" },
                    { label: "Wed", val: "93% Present · 7% Absent" },
                    { label: "Thu", val: "96% Present · 4% Absent" },
                  ],
                })
              }
              className={`${canSeeStudents ? "md:col-span-7" : "md:col-span-12"} dash-animate-card glass-card rounded-[24px] p-6 space-y-4 cursor-pointer hover:-translate-y-0.5 transition-transform duration-200`}
            >
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-semibold text-base text-ink-primary">{t.attendanceTitle}</h3>
                <div className="flex items-center gap-3 text-[11px] font-semibold">
                  <span className="flex items-center gap-1.5 text-ink-secondary"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" />{t.present}</span>
                  <span className="flex items-center gap-1.5 text-ink-secondary"><span className="w-2.5 h-2.5 rounded-full bg-indigo-300" />{t.absent}</span>
                </div>
              </div>
              <div className="grid grid-cols-5 gap-3 items-end pt-3">
                {[
                  ["Sun", 96, 4],
                  ["Mon", 95, 5],
                  ["Tue", 97, 3],
                  ["Wed", 93, 7],
                  ["Thu", 96, 4],
                ].map(([d, present, absent]) => (
                  <div key={d} className="flex flex-col items-center gap-1.5">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold">
                      <span className="text-sky-600">{present}%</span>
                      <span className="text-indigo-500">{absent}%</span>
                    </div>
                    <div className="w-full h-36 flex items-end justify-center gap-1.5">
                      <div className="w-4 bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden group/bar" title={`Present: ${present}%`}>
                        <div style={{ height: `${present}%` }} className="attendance-bar w-full bg-sky-400 group-hover/bar:bg-sky-500 transition-colors rounded-t-lg" />
                      </div>
                      <div className="w-4 bg-slate-100 rounded-t-lg h-full flex items-end overflow-hidden group/bar" title={`Absent: ${absent}%`}>
                        <div style={{ height: `${absent * 6}%` }} className="attendance-bar w-full bg-indigo-300 group-hover/bar:bg-indigo-400 transition-colors rounded-t-lg" />
                      </div>
                    </div>
                    <span className="text-xs font-medium text-ink-secondary">{d}</span>
                  </div>
                ))}
              </div>
            </div>
            )}
          </div>
          )}

          {/* Bottom Row: Finance Line Graph */}
          {canSeeFinance && (
          <div
            onClick={() =>
              setActiveStatModal({
                type: "finance-line",
                title: t.financeTitle,
                subtitle: "Tuition & Expenses Overview",
                value: formatDZD(totalCollected),
                page: "finance",
                pageLabel: "Open Finance",
                details: [
                  { label: t.collected, val: formatDZD(totalCollected) },
                  { label: t.expenses, val: formatDZD(totalExpenses) },
                  { label: "Expected", val: formatDZD(totalExpected) },
                ],
              })
            }
            className="dash-animate-card glass-card rounded-[24px] p-6 space-y-4 cursor-pointer hover:-translate-y-0.5 transition-transform duration-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-semibold text-base text-ink-primary">{t.financeTitle}</h3>
                <p className="text-xs text-ink-secondary mt-0.5">
                  {t.collected}: <span className="font-semibold text-ink-primary">{formatDZD(totalCollected)}</span> · {t.expenses}: <span className="font-semibold text-ink-primary">{formatDZD(totalExpenses)}</span>
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-semibold">
                <span className="flex items-center gap-1.5 text-sky-600"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" />{t.income}</span>
                <span className="flex items-center gap-1.5 text-indigo-600"><span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />{t.expense}</span>
                <button onClick={() => setActivePage("finance")} className="text-brand-primary hover:underline">{t.details}</button>
              </div>
            </div>
            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 600 170" className="w-full h-44 min-w-[460px]">
                {/* Horizontal grid lines + Y-axis DZD labels */}
                {[
                  [30, "300k"],
                  [70, "200k"],
                  [110, "100k"],
                  [145, "0"],
                ].map(([y, label]) => (
                  <g key={y}>
                    <text x="26" y={y + 3} fontSize="10" fill="#94a3b8" textAnchor="end">{label}</text>
                    <line x1="34" y1={y} x2="585" y2={y} stroke="#f1f5f9" strokeWidth="1.5" />
                  </g>
                ))}
                {/* Income smooth curve */}
                <path
                  className="finance-line-path"
                  d="M 45 110 C 95 60, 145 95, 195 75 C 245 55, 295 105, 345 45 C 395 25, 445 85, 495 50 C 535 35, 565 45, 580 40"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Expense smooth curve */}
                <path
                  d="M 45 125 C 95 115, 145 130, 195 105 C 245 120, 295 135, 345 110 C 395 125, 445 105, 495 120 C 535 115, 565 125, 580 118"
                  fill="none"
                  stroke="#a5b4fc"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Month labels */}
                {["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((m, idx) => (
                  <text key={m} x={45 + idx * 59} y="164" fontSize="11" fill="#64748b" textAnchor="middle">{m}</text>
                ))}
              </svg>
            </div>
          </div>
          )}
        </div>

        {/* Right Column (4 cols): Announcements & Recent System Actions */}
        <div className="lg:col-span-4 space-y-5">
          <div className="glass-card rounded-[24px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-ink-primary">{t.announcements}</h3>
              <button onClick={() => setActivePage("communication")} className="text-[11px] font-semibold text-brand-primary hover:underline">{t.viewAll}</button>
            </div>
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="bg-slate-50 rounded-2xl p-3 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink-primary truncate">{n.title}</span>
                  <span className="text-[10px] text-ink-secondary shrink-0">{n.time}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-ink-secondary truncate">{n.audience}</span>
                  <Badge status={n.type} />
                </div>
              </div>
            ))}
          </div>

          {canSeeAudit && (
          <div className="glass-card rounded-[24px] p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm text-ink-primary">{t.recentActions}</h3>
              <span className="text-[11px] font-semibold text-brand-primary">{t.audit}</span>
            </div>
            {auditLog.slice(0, 3).map((log) => (
              <div key={log.id} className="bg-slate-50 rounded-2xl p-3 flex items-center justify-between gap-2.5">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-ink-primary truncate">{log.action}</div>
                  <div className="text-[11px] text-ink-secondary mt-0.5">{log.actor} · {log.module}</div>
                </div>
                <span className="bg-blue-50 text-brand-primary px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0">{log.time}</span>
              </div>
            ))}
          </div>
          )}
        </div>
      </div>

      {activeStatModal && createPortal(
        <div
          className="fixed inset-0 z-50 bg-slate-900/20 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveStatModal(null)}
        >
          <div
            className="w-full max-w-lg bg-white/90 backdrop-blur-xl border border-white/80 rounded-[28px] p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-ink-primary">{activeStatModal.title}</h3>
                {activeStatModal.subtitle && (
                  <p className="text-xs text-slate-500 mt-0.5">{activeStatModal.subtitle}</p>
                )}
              </div>
              <button
                onClick={() => setActiveStatModal(null)}
                className="w-8 h-8 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-500 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {activeStatModal.type === "students-donut" ? (
              <div className="flex flex-col items-center justify-center py-2 bg-slate-50/80 rounded-2xl border border-slate-200/60">
                <div className="relative w-40 h-40 flex items-center justify-center">
                  <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                    <circle cx="60" cy="60" r="46" fill="none" stroke="#e2e8f0" strokeWidth="14" />
                    <circle
                      cx="60"
                      cy="60"
                      r="46"
                      fill="none"
                      stroke="#38bdf8"
                      strokeWidth="14"
                      strokeDasharray={`${2 * Math.PI * 46 * 0.55} ${2 * Math.PI * 46}`}
                      strokeLinecap="round"
                    />
                    <circle
                      cx="60"
                      cy="60"
                      r="30"
                      fill="none"
                      stroke="#818cf8"
                      strokeWidth="10"
                      strokeDasharray={`${2 * Math.PI * 30 * 0.45} ${2 * Math.PI * 30}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-xl font-bold text-ink-primary">{470 + students.length}</span>
                    <span className="text-[10px] font-medium text-ink-secondary">Total</span>
                  </div>
                </div>
              </div>
            ) : activeStatModal.type === "attendance-bars" ? (
              <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/60">
                <div className="grid grid-cols-5 gap-3 items-end">
                  {[
                    ["Sun", 96, 4],
                    ["Mon", 95, 5],
                    ["Tue", 97, 3],
                    ["Wed", 93, 7],
                    ["Thu", 96, 4],
                  ].map(([d, present, absent]) => (
                    <div key={d} className="flex flex-col items-center gap-1.5">
                      <div className="flex items-center gap-1 text-[10px] font-bold">
                        <span className="text-sky-600">{present}%</span>
                        <span className="text-indigo-500">{absent}%</span>
                      </div>
                      <div className="w-full h-32 flex items-end justify-center gap-1.5">
                        <div className="w-4 bg-slate-200/70 rounded-t-lg h-full flex items-end overflow-hidden">
                          <div style={{ height: `${present}%` }} className="w-full bg-sky-400 rounded-t-lg" />
                        </div>
                        <div className="w-4 bg-slate-200/70 rounded-t-lg h-full flex items-end overflow-hidden">
                          <div style={{ height: `${absent * 6}%` }} className="w-full bg-indigo-300 rounded-t-lg" />
                        </div>
                      </div>
                      <span className="text-xs font-medium text-ink-secondary">{d}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : activeStatModal.type === "finance-line" ? (
              <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-200/60">
                <svg viewBox="0 0 600 170" className="w-full h-40">
                  {[
                    [30, "300k"],
                    [70, "200k"],
                    [110, "100k"],
                    [145, "0"],
                  ].map(([y, label]) => (
                    <g key={y}>
                      <text x="26" y={y + 3} fontSize="10" fill="#94a3b8" textAnchor="end">{label}</text>
                      <line x1="34" y1={y} x2="585" y2={y} stroke="#e2e8f0" strokeWidth="1.5" />
                    </g>
                  ))}
                  <path
                    d="M 45 110 C 95 60, 145 95, 195 75 C 245 55, 295 105, 345 45 C 395 25, 445 85, 495 50 C 535 35, 565 45, 580 40"
                    fill="none"
                    stroke="#38bdf8"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            ) : (
              <div className="bg-slate-50/90 rounded-2xl p-4 text-center border border-slate-200/60">
                <div className="text-3xl font-bold text-ink-primary">{activeStatModal.value}</div>
              </div>
            )}

            <div className="space-y-2">
              {activeStatModal.details.map((d) => (
                <div
                  key={d.label}
                  className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-white/80 border border-slate-200/70 text-xs"
                >
                  <span className="font-semibold text-slate-600">{d.label}</span>
                  <span className="font-bold text-ink-primary">{d.val}</span>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                onClick={() => setActiveStatModal(null)}
                className="flex-1 py-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-ink-primary transition"
              >
                Close
              </button>
              {activeStatModal.page && (
                <button
                  onClick={() => {
                    const target = activeStatModal.page;
                    setActiveStatModal(null);
                    setActivePage(target);
                  }}
                  className="flex-1 py-2.5 rounded-full bg-ink-primary hover:opacity-90 text-xs font-semibold text-white flex items-center justify-center gap-1.5 transition"
                >
                  {activeStatModal.pageLabel || "View Details"}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

```

---
## src\pages\Finance.jsx
```jsx
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";
import { formatDZD } from "../utils/format";

export default function Finance() {
  const {
    schoolConfig,
    students,
    invoices,
    setInvoices,
    expenses,
    setExpenses,
    invoiceFilter,
    setInvoiceFilter,
    financeTab,
    setFinanceTab,
    receiptInvoice,
    setReceiptInvoice,
    tuitionRates,
    setTuitionRates,
    newExpense,
    setNewExpense,
    newInvoice,
    setNewInvoice,
    logAction,
    notifyToast,
    totalCollected,
    totalExpected,
    totalExpenses,
  } = useApp();

  const financeRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".finance-count").forEach((el) => {
        const target = parseFloat(el.dataset.target || "0");
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: target,
          duration: 1.0,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = formatDZD(Math.round(proxy.val));
          },
        });
      });
    }, financeRef);
    return () => ctx.revert();
  }, [totalExpected, totalCollected, totalExpenses]);

  return (
    <div ref={financeRef} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink-primary">Financial Management</h1>
        <div className="flex gap-2 flex-wrap">
          {[["invoices", "Invoices & Payments"], ["rates", "Tuition Fees"], ["expenses", "School Expenses"], ["revenue", "Revenue Report"]].map(([k, l]) => (
            <button key={k} onClick={() => setFinanceTab(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${financeTab === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          ["Expected Tuition", totalExpected, "Paid"],
          ["Collected Revenue", totalCollected, "Paid"],
          ["Unpaid / Overdue", totalExpected - totalCollected, "Overdue"],
          ["School Expenses", totalExpenses, "Pending"],
        ].map(([l, target, b]) => (
          <div key={l} className="glass-card rounded-[24px] p-5 flex flex-col justify-between gap-3">
            <span className="text-xs text-ink-primary font-semibold">{l}</span>
            <div className="flex justify-between items-center gap-2">
              <span className="finance-count text-xl font-bold whitespace-nowrap" data-target={target}>
                {formatDZD(target)}
              </span>
              <Badge status={b} />
            </div>
          </div>
        ))}
      </div>

      {financeTab === "invoices" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const stu = students.find((s) => s.id === newInvoice.studentId);
              if (!stu) return;
              const created = {
                id: `INV-2026-0${910 + invoices.length}`,
                studentId: stu.id,
                student: stu.name,
                class: stu.class,
                amount: Number(newInvoice.amount) || 45000,
                paidAmount: 0,
                installments: "0/3 Paid",
                date: "Due Dec 20",
                status: "Pending",
              };
              setInvoices([created, ...invoices]);
              logAction(`Assigned fee ${formatDZD(created.amount)} to ${stu.name}`, "Finance");
              notifyToast(`Fee assigned to ${stu.name}`);
            }}
            className="glass-card rounded-[24px] p-5 flex flex-wrap gap-3 items-end"
          >
            <div className="flex-1 min-w-[200px]"><label className="block text-xs font-semibold mb-1">Assign Fee to Student</label><select value={newInvoice.studentId} onChange={(e) => setNewInvoice({ ...newInvoice, studentId: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm">{students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.class})</option>)}</select></div>
            <div className="w-40"><label className="block text-xs font-semibold mb-1">Amount (DZD)</label><input type="number" value={newInvoice.amount} onChange={(e) => setNewInvoice({ ...newInvoice, amount: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">+ Assign Fee</button>
          </form>

          <div className="glass-card rounded-[24px] p-6 space-y-4">
            <div className="flex gap-2 flex-wrap">
              {["All", "Paid", "Pending", "Overdue", "Refunded"].map((f) => (
                <button key={f} onClick={() => setInvoiceFilter(f)} className={`px-4 py-1.5 rounded-full text-xs font-semibold ${invoiceFilter === f ? "bg-ink-primary text-white" : "bg-slate-100 text-ink-secondary"}`}>{f}</button>
              ))}
            </div>
            <div className="space-y-2.5">
              {invoices.filter((i) => invoiceFilter === "All" || i.status === invoiceFilter).map((inv) => (
                <div key={inv.id} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <div className="text-sm font-semibold">{inv.id} · {inv.student} ({inv.class})</div>
                    <div className="text-xs text-ink-secondary">{inv.date} · {inv.installments} · Paid: {formatDZD(inv.paidAmount)}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{formatDZD(inv.amount)}</span>
                    <Badge status={inv.status} />
                    {inv.status !== "Paid" && inv.status !== "Refunded" && (
                      <button
                        onClick={() => {
                          setInvoices(invoices.map((x) => x.id === inv.id ? { ...x, status: "Paid", paidAmount: x.amount, installments: "3/3 Paid", date: "Paid Today" } : x));
                          logAction(`Recorded full payment for ${inv.id}`, "Finance");
                          notifyToast(`Payment recorded for ${inv.id}`);
                        }}
                        className="bg-ink-primary text-white px-3 py-1 rounded-full text-xs font-semibold"
                      >
                        Record Payment
                      </button>
                    )}
                    {inv.paidAmount > 0 && inv.status !== "Refunded" && (
                      <button
                        onClick={() => {
                          setInvoices(invoices.map((x) => x.id === inv.id ? { ...x, status: "Refunded", paidAmount: 0, date: "Refunded Today" } : x));
                          logAction(`Recorded refund for ${inv.id}`, "Finance");
                          notifyToast(`Refund recorded for ${inv.id}`);
                        }}
                        className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold"
                      >
                        Refund
                      </button>
                    )}
                    <button onClick={() => setReceiptInvoice(inv)} className="bg-white border border-slate-200 px-3 py-1 rounded-full text-xs font-semibold">Receipt</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {receiptInvoice && (
            <div className="glass-card rounded-[24px] p-6 border-2 border-brand-primary space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base">Official Payment Receipt · {receiptInvoice.id}</h3>
                <button onClick={() => setReceiptInvoice(null)} className="text-xs font-semibold text-ink-secondary">Close</button>
              </div>
              <p className="text-xs text-ink-secondary">{schoolConfig.name} · Student: {receiptInvoice.student} ({receiptInvoice.class}) · Amount Paid: {formatDZD(receiptInvoice.paidAmount)} / {formatDZD(receiptInvoice.amount)} · Status: {receiptInvoice.status}</p>
            </div>
          )}
        </div>
      )}

      {financeTab === "rates" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Defined Tuition Fees (CEM & Lycée · DZD)</h3>
          {tuitionRates.map((r, idx) => (
            <div key={r.level} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
              <span className="font-semibold text-sm">{r.level}</span>
              <div className="flex items-center gap-3">
                <input type="number" value={r.annual} onChange={(e) => setTuitionRates(tuitionRates.map((x, i) => i === idx ? { ...x, annual: Number(e.target.value), installment: Math.round(Number(e.target.value) / 3) } : x))} className="w-32 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-bold" />
                <span className="text-xs text-ink-secondary">DZD / yr (3 × {formatDZD(r.installment)})</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {financeTab === "expenses" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newExpense.title || !newExpense.amount) return;
              setExpenses([{ id: `EXP-${100 + expenses.length + 1}`, title: newExpense.title, category: newExpense.category, amount: Number(newExpense.amount), date: "Today" }, ...expenses]);
              logAction(`Recorded expense: ${newExpense.title}`, "Finance");
              setNewExpense({ title: "", category: "Utilities", amount: "" });
            }}
            className="glass-card rounded-[24px] p-5 flex flex-wrap gap-3 items-end"
          >
            <div className="flex-1 min-w-[200px]"><label className="block text-xs font-semibold mb-1">Expense Description</label><input required value={newExpense.title} onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })} placeholder="e.g. Classroom Chairs" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Category</label><select value={newExpense.category} onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"><option>Utilities</option><option>Academics</option><option>IT</option><option>Maintenance</option></select></div>
            <div className="w-36"><label className="block text-xs font-semibold mb-1">Amount (DZD)</label><input required type="number" value={newExpense.amount} onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">+ Record Expense</button>
          </form>
          <div className="glass-card rounded-[24px] p-6 space-y-2.5">
            {expenses.map((ex) => (
              <div key={ex.id} className="bg-slate-50 rounded-xl p-4 flex justify-between items-center text-sm">
                <div><span className="font-semibold">{ex.title}</span> <span className="text-xs text-ink-secondary">({ex.category} · {ex.date})</span></div>
                <span className="font-bold text-red-600">-{formatDZD(ex.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {financeTab === "revenue" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Revenue & Net Balance Report</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-slate-50 rounded-xl p-4"><div className="text-xs text-ink-secondary">Total Tuition Collected</div><div className="text-xl font-bold text-emerald-700 mt-1">{formatDZD(totalCollected)}</div></div>
            <div className="bg-slate-50 rounded-xl p-4"><div className="text-xs text-ink-secondary">Total Recorded Expenses</div><div className="text-xl font-bold text-red-600 mt-1">{formatDZD(totalExpenses)}</div></div>
            <div className="bg-slate-50 rounded-xl p-4"><div className="text-xs text-ink-secondary">Net Operating Balance</div><div className="text-xl font-bold text-brand-primary mt-1">{formatDZD(totalCollected - totalExpenses)}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}

```

---
## src\pages\Portal.jsx
```jsx
import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";
import { formatDZD } from "../utils/format";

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
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">Parent & Student Portal</h1>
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
                  <span className="font-semibold">{t.day} · {t.time}</span>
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

```

---
## src\pages\Reports.jsx
```jsx
import { useApp } from "../context/AppContext";
import { formatDZD } from "../utils/format";

export default function Reports() {
  const {
    teachers,
    classesList,
    totalCollected,
    totalExpected,
  } = useApp();

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-bold text-ink-primary">Reports & Statistics</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Student Enrollment Tracking</h3>
          {classesList.map((c) => (
            <div key={c.id} className="space-y-1">
              <div className="flex justify-between text-xs font-semibold"><span>{c.name}</span><span>{c.studentsCount} students</span></div>
              <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden"><div style={{ width: `${Math.min(100, c.studentsCount * 3)}%` }} className="h-full bg-brand-primary rounded-full" /></div>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Teacher Workload Analysis</h3>
          {teachers.map((t) => (
            <div key={t.id} className="bg-slate-50 rounded-xl p-3 flex justify-between items-center text-xs">
              <div><div className="font-semibold">{t.name}</div><div className="text-ink-secondary">{t.subject} · {t.classes.join(", ")}</div></div>
              <span className="bg-brand-tint text-brand-primary px-3 py-1 rounded-full font-bold">{t.hoursPerWeek} hrs/wk</span>
            </div>
          ))}
        </div>

        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Attendance Statistics</h3>
          <div className="bg-slate-50 rounded-xl p-4 flex justify-between text-sm"><span>Average Weekly Attendance</span><span className="font-bold text-emerald-700">95.4%</span></div>
          <div className="bg-slate-50 rounded-xl p-4 flex justify-between text-sm"><span>Average Weekly Absences</span><span className="font-bold text-red-600">4.6%</span></div>
        </div>

        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Payment Analysis (DZD)</h3>
          <div className="bg-slate-50 rounded-xl p-4 flex justify-between text-sm"><span>Collected Tuition</span><span className="font-bold text-brand-primary">{formatDZD(totalCollected)}</span></div>
          <div className="bg-slate-50 rounded-xl p-4 flex justify-between text-sm"><span>Outstanding Balance</span><span className="font-bold text-amber-600">{formatDZD(totalExpected - totalCollected)}</span></div>
        </div>
      </div>
    </div>
  );
}

```

---
## src\pages\Settings.jsx
```jsx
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
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink-primary">System Configuration</h1>
        <div className="flex gap-2 flex-wrap">
          {[["school", "School & Identity"], ["coefficients", "Coefficients"], ["backup", "Backup & Restore"], ["audit", "Modifications Log"]].map(([k, l]) => (
            <button key={k} onClick={() => setSettingsTab(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${settingsTab === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      {settingsTab === "school" && (
        <div className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><label className="block text-xs font-semibold mb-1.5">School Name</label><input value={schoolConfig.name} onChange={(e) => setSchoolConfig({ ...schoolConfig, name: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1.5">Director</label><input value={schoolConfig.director} onChange={(e) => setSchoolConfig({ ...schoolConfig, director: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1.5">Address</label><input value={schoolConfig.address} onChange={(e) => setSchoolConfig({ ...schoolConfig, address: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Application Language</label>
            <select value={schoolConfig.language} onChange={(e) => setSchoolConfig({ ...schoolConfig, language: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm">
              <option>English</option><option>Français</option><option>العربية</option>
            </select>
          </div>
        </div>
      )}

      {settingsTab === "coefficients" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Subject Coefficients Configuration</h3>
          {subjects.map((sub) => (
            <div key={sub.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center text-sm">
              <span className="font-semibold">{sub.name}</span>
              <input type="number" min="1" max="6" value={sub.coeff} onChange={(e) => setSubjects(subjects.map((x) => x.id === sub.id ? { ...x, coeff: Number(e.target.value) } : x))} className="w-20 bg-white border border-slate-200 rounded-lg px-3 py-1 text-center font-bold" />
            </div>
          ))}
        </div>
      )}

      {settingsTab === "backup" && (
        <div className="glass-card rounded-[24px] p-6 flex flex-wrap gap-4 items-center justify-between">
          <div>
            <h3 className="font-semibold">Backup & Restore School Data</h3>
            <p className="text-xs text-ink-secondary mt-1">Export all students, teachers, timetables, and financial records as JSON or restore from a backup file.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={handleBackupData} className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">Download Backup (.json)</button>
            <label className="bg-ink-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer">
              Restore Backup
              <input type="file" accept=".json" onChange={handleRestoreBackup} className="hidden" />
            </label>
          </div>
        </div>
      )}

      {settingsTab === "audit" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Important Modifications Review</h3>
          {auditLog.map((log) => (
            <div key={log.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center text-xs">
              <span><strong>{log.actor}</strong> · {log.action} ({log.module})</span>
              <span className="text-ink-secondary">{log.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

```

---
## src\pages\Students.jsx
```jsx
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
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">Student Management</h1>
          <p className="text-sm text-slate-700">{students.length} listed records · Levels: CEM & Lycée</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="bg-white border border-slate-200 px-4 py-2 rounded-full text-xs font-semibold cursor-pointer hover:bg-slate-50">
            Import CSV / Excel
            <input type="file" accept=".csv,.txt" onChange={handleImportCSV} className="hidden" />
          </label>
          <button onClick={() => setStudentView("list")} className={`px-4 py-2 rounded-full text-xs font-semibold ${studentView === "list" ? "bg-ink-primary text-white" : "bg-white text-ink-primary"}`}>Directory</button>
          <button onClick={() => setStudentView("form")} className={`px-4 py-2 rounded-full text-xs font-semibold ${studentView === "form" ? "bg-brand-primary text-white" : "bg-white text-brand-primary"}`}>+ Register Student</button>
        </div>
      </div>

      {studentView === "list" && (
        <div className="glass-card rounded-[24px] p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {["All", "Active", "Pending", "Overdue Fee", "Archived"].map((f) => (
                <button key={f} onClick={() => setStudentFilter(f)} className={`px-4 py-1.5 rounded-full text-xs font-semibold ${studentFilter === f ? "bg-ink-primary text-white" : "bg-slate-100 text-ink-secondary"}`}>{f}</button>
              ))}
            </div>
            <div className="flex gap-2">
              <select value={classFilter} onChange={(e) => setClassFilter(e.target.value)} className="bg-slate-100 rounded-full px-3.5 py-1.5 text-xs font-semibold">
                <option value="All">All Classes</option>
                {classesList.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-ink-secondary">
                  <th className="py-3 px-4 rounded-l-xl">Student Name</th>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Class & Group</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Attendance</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 rounded-r-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredStudents.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4 font-semibold text-ink-primary">{s.name}</td>
                    <td className="py-3.5 px-4 text-ink-secondary">{s.id}</td>
                    <td className="py-3.5 px-4 font-medium">{s.class}</td>
                    <td className="py-3.5 px-4 text-ink-secondary">{s.phone}</td>
                    <td className="py-3.5 px-4 font-semibold">{s.attendance}</td>
                    <td className="py-3.5 px-4"><Badge status={s.status} /></td>
                    <td className="py-3.5 px-4 flex gap-2">
                      <button onClick={() => { setSelectedStudent(s); setEditingStudent({ ...s }); setStudentView("profile"); }} className="bg-brand-tint text-brand-primary px-3 py-1 rounded-full text-xs font-semibold hover:bg-blue-100">View / Edit</button>
                      {s.status !== "Archived" && (
                        <button onClick={() => { setStudents(students.map((x) => x.id === s.id ? { ...x, status: "Archived" } : x)); logAction(`Archived student ${s.name}`, "Students"); }} className="bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-semibold">Archive</button>
                      )}
                    </td>
                  </tr>
                ))}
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

```

---
## src\pages\Teachers.jsx
```jsx
import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";

export default function Teachers() {
  const {
    teachers,
    setTeachers,
    staff,
    setStaff,
    teacherTab,
    setTeacherTab,
    newTeacher,
    setNewTeacher,
    selectedTeacherSchedule,
    setSelectedTeacherSchedule,
    subjects,
    timetable,
    logAction,
    notifyToast,
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">Teachers & Staff Management</h1>
          <p className="text-sm text-slate-700">Faculty, administrative staff, contracts, attendance & teaching hours</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[["teachers", "Teachers"], ["staff", "Admin Staff"], ["attendance", "Staff Attendance"], ["add", "+ Add Teacher"]].map(([k, l]) => (
            <button key={k} onClick={() => setTeacherTab(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${teacherTab === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      {teacherTab === "teachers" && (
        <div className="space-y-4">
          <div className="glass-card rounded-[24px] p-6 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-ink-secondary">
                  <th className="py-3 px-4 rounded-l-xl">Teacher</th>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Assigned Classes</th>
                  <th className="py-3 px-4">Contract & Qualification</th>
                  <th className="py-3 px-4">Teaching Hours</th>
                  <th className="py-3 px-4 rounded-r-xl">Schedule</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {teachers.map((t) => (
                  <tr key={t.id}>
                    <td className="py-3.5 px-4"><div className="font-semibold">{t.name}</div><div className="text-xs text-ink-secondary">{t.id}</div></td>
                    <td className="py-3.5 px-4">{t.subject}</td>
                    <td className="py-3.5 px-4 text-ink-secondary">{t.classes.join(", ")}</td>
                    <td className="py-3.5 px-4"><div className="text-xs font-semibold">{t.contract}</div><div className="text-xs text-ink-secondary">{t.qualification}</div></td>
                    <td className="py-3.5 px-4 font-semibold">{t.hoursPerWeek} hrs/wk</td>
                    <td className="py-3.5 px-4">
                      <button onClick={() => setSelectedTeacherSchedule(t)} className="bg-brand-tint text-brand-primary px-3 py-1 rounded-full text-xs font-semibold">View Schedule</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {selectedTeacherSchedule && (
            <div className="glass-card rounded-[24px] p-6 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold">Schedule · {selectedTeacherSchedule.name} ({selectedTeacherSchedule.subject})</h3>
                <button onClick={() => setSelectedTeacherSchedule(null)} className="text-xs font-semibold text-ink-secondary">Close</button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {timetable.filter((s) => s.teacher === selectedTeacherSchedule.name).map((s) => (
                  <div key={s.id} className="bg-slate-50 rounded-xl p-3.5 text-xs">
                    <div className="font-bold text-brand-primary">{s.day} · {s.time}</div>
                    <div className="font-semibold mt-1">{s.class} · {s.room}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {teacherTab === "staff" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Administrative Employees</h3>
          {staff.map((st) => (
            <div key={st.id} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="text-sm font-semibold">{st.name} <span className="text-xs text-ink-secondary">({st.id})</span></div>
                <div className="text-xs text-ink-secondary">{st.role} · {st.contract} · {st.qualification}</div>
              </div>
              <Badge status={st.attendance} />
            </div>
          ))}
        </div>
      )}

      {teacherTab === "attendance" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Daily Staff & Teacher Attendance</h3>
          {[...teachers, ...staff].map((person) => (
            <div key={person.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center">
              <div>
                <div className="text-sm font-semibold">{person.name}</div>
                <div className="text-xs text-ink-secondary">{person.subject || person.role}</div>
              </div>
              <div className="flex gap-2">
                {["Present", "Absent"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      if (person.id.startsWith("TCH")) {
                        setTeachers(teachers.map((t) => t.id === person.id ? { ...t, attendance: opt } : t));
                      } else {
                        setStaff(staff.map((s) => s.id === person.id ? { ...s, attendance: opt } : s));
                      }
                    }}
                    className={`px-3.5 py-1 rounded-full text-xs font-semibold ${person.attendance === opt ? (opt === "Present" ? "bg-emerald-600 text-white" : "bg-red-600 text-white") : "bg-white border border-slate-200"}`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {teacherTab === "add" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newTeacher.name) return;
            const created = {
              id: `TCH-${130 + teachers.length}`,
              name: newTeacher.name,
              email: newTeacher.email || "teacher@wahiba-academy.dz",
              subject: newTeacher.subject,
              classes: newTeacher.classes.split(",").map((c) => c.trim()),
              hoursPerWeek: Number(newTeacher.hoursPerWeek) || 18,
              contract: newTeacher.contract,
              qualification: newTeacher.qualification || "Master Degree",
              status: "Active",
              attendance: "Present",
            };
            setTeachers([created, ...teachers]);
            logAction(`Added teacher ${created.name}`, "Teachers");
            setTeacherTab("teachers");
            notifyToast(`Added ${created.name}`);
          }}
          className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          <div><label className="block text-xs font-semibold mb-1">Full Name *</label><input required value={newTeacher.name} onChange={(e) => setNewTeacher({ ...newTeacher, name: e.target.value })} placeholder="Prof. ..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1">Subject</label><select value={newTeacher.subject} onChange={(e) => setNewTeacher({ ...newTeacher, subject: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm">{subjects.map((s) => <option key={s.id}>{s.name}</option>)}</select></div>
          <div><label className="block text-xs font-semibold mb-1">Assigned Classes</label><input value={newTeacher.classes} onChange={(e) => setNewTeacher({ ...newTeacher, classes: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1">Weekly Teaching Hours</label><input type="number" value={newTeacher.hoursPerWeek} onChange={(e) => setNewTeacher({ ...newTeacher, hoursPerWeek: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1">Contract Type</label><input value={newTeacher.contract} onChange={(e) => setNewTeacher({ ...newTeacher, contract: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div><label className="block text-xs font-semibold mb-1">Qualification</label><input value={newTeacher.qualification} onChange={(e) => setNewTeacher({ ...newTeacher, qualification: e.target.value })} placeholder="Master / CAPES" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm" /></div>
          <div className="md:col-span-2 flex justify-end"><button type="submit" className="bg-brand-primary text-white px-6 py-2.5 rounded-full text-xs font-semibold">Save Teacher</button></div>
        </form>
      )}
    </div>
  );
}

```

---
## src\pages\Timetable.jsx
```jsx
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
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink-primary">Timetable & Scheduling · {timetableClass}</h1>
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
          <button onClick={handleExportTimetable} className="bg-white border border-slate-200 px-4 py-2 rounded-full text-xs font-semibold">Export Schedule</button>
          <button onClick={() => notifyToast("Affected teachers & students notified of schedule update")} className="bg-ink-primary text-white px-4 py-2 rounded-full text-xs font-semibold">Notify Affected Users</button>
        </div>
      </div>

      {/* Modify / Assign Slot with Overlap Detection */}
      <div className="glass-card rounded-[24px] p-5 space-y-3">
        <h3 className="font-semibold text-sm">Modify Schedule / Assign Lesson</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 items-end">
          <div><label className="block text-[11px] font-semibold mb-1">Day</label><select value={newSlot.day} onChange={(e) => setNewSlot({ ...newSlot, day: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">{["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"].map((d) => <option key={d}>{d}</option>)}</select></div>
          <div><label className="block text-[11px] font-semibold mb-1">Time Slot (08:00–16:00)</label><select value={newSlot.time} onChange={(e) => setNewSlot({ ...newSlot, time: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">{TIMETABLE_SLOTS.map((slot) => <option key={slot} value={slot}>{slot}</option>)}</select></div>
          <div><label className="block text-[11px] font-semibold mb-1">Subject</label><select value={newSlot.subject} onChange={(e) => setNewSlot({ ...newSlot, subject: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">{subjects.map((s) => <option key={s.id}>{s.name}</option>)}</select></div>
          <div><label className="block text-[11px] font-semibold mb-1">Teacher</label><select value={newSlot.teacher} onChange={(e) => setNewSlot({ ...newSlot, teacher: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs">{teachers.map((t) => <option key={t.id}>{t.name}</option>)}</select></div>
          <div><label className="block text-[11px] font-semibold mb-1">Room</label><select value={newSlot.room} onChange={(e) => setNewSlot({ ...newSlot, room: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs"><option>R101</option><option>R204</option><option>R205</option><option>R301</option><option>R302</option><option>R303</option><option>Lab 1</option><option>Lab 2</option></select></div>
          <button
            disabled={Boolean(timetableOverlap)}
            onClick={() => {
              setTimetable([...timetable, { id: `TT-${Date.now()}`, ...newSlot, class: timetableClass }]);
              logAction(`Assigned ${newSlot.subject} to ${timetableClass} (${newSlot.day} ${newSlot.time})`, "Timetable");
              notifyToast("Lesson added to timetable");
            }}
            className={`px-4 py-2 rounded-full text-xs font-semibold ${timetableOverlap ? "bg-slate-200 text-slate-500 cursor-not-allowed" : "bg-brand-primary text-white"}`}
          >
            + Assign Slot
          </button>
        </div>
        {timetableOverlap && (
          <div className="bg-red-50 text-red-700 px-4 py-2 rounded-xl text-xs font-semibold">
            Overlap Detected: {timetableOverlap.teacher} / {timetableOverlap.room} is already booked on {timetableOverlap.day} at {timetableOverlap.time}.
          </div>
        )}
      </div>

      <div className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-5 gap-4">
        {["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"].map((day) => (
          <div key={day} className="space-y-3">
            <div className="font-bold text-sm px-1">{day}</div>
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

```

---
## src\pages\Users.jsx
```jsx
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
  } = useApp();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-ink-primary">User & Access Management</h1>
          <p className="text-sm text-slate-700">Accounts, roles, module access control, active sessions & audit trail</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {[["accounts", "Accounts"], ["permissions", "Module Access"], ["sessions", "Active Sessions"], ["activity", "Activity & Audit"]].map(([k, l]) => (
            <button key={k} onClick={() => setUserTab(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${userTab === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      {userTab === "accounts" && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newUser.name || !newUser.email) return;
              const created = { id: `USR-00${users.length + 1}`, ...newUser, active: true, lastActive: "Just created" };
              setUsers([created, ...users]);
              logAction(`Created ${created.role} account for ${created.name}`, "Users");
              setNewUser({ name: "", email: "", role: "Teacher", phone: "" });
              notifyToast(`User ${created.name} created`);
            }}
            className="glass-card rounded-[24px] p-6 grid grid-cols-1 md:grid-cols-5 gap-3 items-end"
          >
            <div><label className="block text-xs font-semibold mb-1">Full Name</label><input required value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} placeholder="Full name" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Email</label><input required type="email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} placeholder="user@wahiba-academy.dz" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Role</label><select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm">{ROLES.map((r) => <option key={r}>{r}</option>)}</select></div>
            <div><label className="block text-xs font-semibold mb-1">Phone</label><input value={newUser.phone} onChange={(e) => setNewUser({ ...newUser, phone: e.target.value })} placeholder="+213..." className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-4 py-2.5 rounded-full text-xs font-semibold">+ Create Account</button>
          </form>

          <div className="glass-card rounded-[24px] p-6 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-semibold text-ink-secondary">
                  <th className="py-3 px-4 rounded-l-xl">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Last Activity</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 rounded-r-xl">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {users.map((u) => (
                  <tr key={u.id}>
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
                        {u.active ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => notifyToast(`Password reset link sent to ${u.email}`)}
                        className="bg-brand-tint text-brand-primary px-3 py-1 rounded-full text-xs font-semibold"
                      >
                        Reset Password
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {userTab === "permissions" && (
        <div className="glass-card rounded-[24px] p-6 space-y-4 overflow-x-auto">
          <h3 className="font-semibold">Module Access Control by Role</h3>
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-ink-secondary">
                <th className="py-2.5 px-3">Role</th>
                {NAV_ITEMS.map((m) => <th key={m.id} className="py-2.5 px-2 text-center">{m.label.split(" ")[0]}</th>)}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {ROLES.map((role) => (
                <tr key={role}>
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
      )}

      {userTab === "sessions" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Active User Sessions</h3>
          {sessions.map((s) => (
            <div key={s.id} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <div className="text-sm font-semibold">{s.user}</div>
                <div className="text-xs text-ink-secondary">{s.device} · IP {s.ip} · Started {s.started}</div>
              </div>
              {s.current ? (
                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs font-semibold">Current Session</span>
              ) : (
                <button onClick={() => { setSessions(sessions.filter((x) => x.id !== s.id)); notifyToast(`Revoked session ${s.id}`); }} className="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-semibold">Revoke Session</button>
              )}
            </div>
          ))}
        </div>
      )}

      {userTab === "activity" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Important System Actions & Account Activity</h3>
          {auditLog.map((log) => (
            <div key={log.id} className="bg-slate-50 rounded-xl p-3.5 flex justify-between items-center text-sm">
              <div><span className="font-semibold">{log.actor}</span> — {log.action} <span className="text-xs text-ink-secondary">({log.module})</span></div>
              <span className="text-xs text-ink-secondary">{log.time}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

```
