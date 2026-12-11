import { useApp } from "../context/AppContext";
import BrandMark from "./BrandMark";
import { SCHOOL_NAME } from "../data/constants";
import { Home, Users, GraduationCap, BookOpen, ClipboardCheck, CalendarDays, MessageSquare, BarChart3, ShieldCheck, UserRound, School, FileText, Megaphone, CalendarRange, UserCog, Baby, Wallet, Receipt, Banknote } from "lucide-react";

const ICONS = {
  dashboard: Home, users: ShieldCheck, students: GraduationCap, parents: Baby, teachers: Users, academics: BookOpen,
  attendance: ClipboardCheck, timetable: CalendarDays, learning: FileText, communication: MessageSquare, reports: BarChart3,
  overview: UserRound, "my-timetable": CalendarDays, "my-attendance": ClipboardCheck, results: BarChart3,
  homework: FileText, exams: ClipboardCheck, finance: Wallet, fees: Receipt, "my-salary": Banknote, announcements: Megaphone, events: CalendarRange, profile: UserCog,
};

export default function Sidebar() {
  const { page, go, allowedPages, t, user } = useApp();
  return (
    <aside className="no-print w-full lg:w-[238px] lg:min-w-[238px] bg-white border border-slate-100 rounded-2xl p-4 shadow-card flex lg:flex-col gap-5 lg:gap-7 shrink-0">
      <div className="flex items-center gap-3 px-2 min-w-[190px] lg:min-w-0">
        <BrandMark size={38} label={SCHOOL_NAME} />
        <div className="min-w-0">
          <b className="text-[15px] tracking-tight text-slate-900 block truncate">{SCHOOL_NAME}</b>
          <span className="text-[10px] uppercase tracking-[.13em] text-slate-400 font-bold">School management</span>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="hidden lg:block text-[10px] font-bold tracking-[.16em] text-slate-400 px-3 mb-2">MAIN MENU</p>
        <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
          {allowedPages.map((id) => {
            const Icon = ICONS[id] || School;
            const active = page === id;
            return (
              <button key={id} onClick={() => go(id)} className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] whitespace-nowrap transition-all ${active ? "bg-[#eaf9fa] text-[#139ca7] font-bold" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800 font-medium"}`}>
                <Icon size={17} strokeWidth={active ? 2.4 : 1.8} /><span>{t.nav[id] || id}</span>
                {active && <span className="ml-auto hidden lg:block w-1.5 h-1.5 rounded-full bg-[#19b8c2]" />}
              </button>
            );
          })}
        </nav>
      </div>
      <div className="hidden lg:flex items-center gap-3 border-t border-slate-100 pt-4 px-2">
        <div className="w-9 h-9 rounded-full bg-cyan-50 text-cyan-700 flex items-center justify-center"><UserRound size={17} /></div>
        <div className="min-w-0"><div className="text-xs font-bold text-slate-700">{user.role} account</div><div className="text-[10px] text-slate-400 truncate">{user.login_code || user.email}</div></div>
      </div>
    </aside>
  );
}
