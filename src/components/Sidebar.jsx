import { useEffect, useLayoutEffect, useRef, useState } from "react";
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
  { label: "PEOPLE", ids: ["students", "parents", "teachers", "portal", "users"] },
  { label: "ACADEMICS", ids: ["academics", "attendance", "timetable", "communication"] },
  { label: "SYSTEM", ids: ["finance", "settings"] },
];

const NAV_ICONS = {
  dashboard: LayoutDashboard,
  students: GraduationCap,
  parents: Users,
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
  const [indicatorStyle, setIndicatorStyle] = useState({ opacity: 0 });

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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [activePage]);

  useLayoutEffect(() => {
    const updateIndicator = () => {
      const nav = navRef.current;
      if (!nav) return;
      const activeEl = nav.querySelector('[data-active="true"]');
      if (!activeEl) {
        setIndicatorStyle({ opacity: 0 });
        return;
      }
      setIndicatorStyle({
        opacity: 1,
        width: `${activeEl.offsetWidth}px`,
        height: `${activeEl.offsetHeight}px`,
        transform: `translate3d(${activeEl.offsetLeft}px, ${activeEl.offsetTop}px, 0)`,
      });
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator);
    return () => window.removeEventListener("resize", updateIndicator);
  }, [activePage, visibleNavItems]);

  return (
    <aside className="w-full lg:w-64 lg:sticky lg:top-5 lg:self-start glass-sidebar rounded-[28px] p-4 flex flex-col justify-between shrink-0">
      <div className="space-y-3">
        <div className="flex items-center gap-2.5 px-2">
          <BrandMark size={34} label={schoolConfig.name} />
          <div>
            <span className="font-bold text-base tracking-tight text-ink-primary block leading-none">{schoolConfig.name}</span>
            <span className="text-[11px] font-medium text-ink-secondary">CEM & Lycée</span>
          </div>
        </div>
        <nav ref={navRef} className="relative flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
          {/* Sliding tab indicator */}
          <div
            aria-hidden="true"
            style={indicatorStyle}
            className="absolute top-0 left-0 bg-brand-primary rounded-full shadow-sm pointer-events-none transition-all duration-300 ease-[cubic-bezier(0.34,1.25,0.64,1)] z-0"
          />
          {NAV_GROUPS.map((group) => {
            const items = visibleNavItems.filter((item) => group.ids.includes(item.id));
            if (items.length === 0) return null;
            return (
              <div key={group.label} className="flex lg:flex-col gap-0.5 lg:mb-1">
                <div className="hidden lg:block text-[10px] font-bold tracking-wider uppercase text-slate-700/85 px-3 pt-1 pb-0.5">
                  {group.label}
                </div>
                {items.map((item) => {
                  const active = activePage === item.id;
                  const Icon = NAV_ICONS[item.id] || LayoutDashboard;
                  return (
                    <button
                      key={item.id}
                      data-active={active ? "true" : "false"}
                      onClick={() => setActivePage(item.id)}
                      className={`sidebar-nav-item relative z-10 group flex items-center gap-3 px-3.5 py-1.5 rounded-full text-sm transition-colors duration-200 whitespace-nowrap ${
                        active
                          ? "text-white font-semibold"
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
      <div className="hidden lg:flex items-center gap-2.5 glass-card rounded-2xl px-3.5 py-2.5 mt-3">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
        <span className="text-xs font-semibold text-ink-primary">2026–2027</span>
      </div>
    </aside>
  );
}
