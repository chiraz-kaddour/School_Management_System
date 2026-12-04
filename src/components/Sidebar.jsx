import { useApp } from "../context/AppContext";
import BrandMark from "./BrandMark";

export default function Sidebar() {
  const {
    currentRole,
    activePage,
    setActivePage,
    schoolConfig,
    visibleNavItems,
  } = useApp();

  return (
    <aside className="w-full lg:w-64 bg-white rounded-[24px] p-5 shadow-card flex flex-col justify-between shrink-0">
      <div className="space-y-5">
        <div className="flex items-center gap-2.5 px-2">
          <BrandMark size={34} label={schoolConfig.name} />
          <div>
            <span className="font-bold text-base tracking-tight text-ink-primary block leading-none">{schoolConfig.name}</span>
            <span className="text-[11px] font-medium text-ink-secondary">CEM & Lycée · {currentRole}</span>
          </div>
        </div>
        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-2 lg:pb-0">
          {visibleNavItems.map((item) => {
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-full text-sm transition whitespace-nowrap ${
                  active ? "bg-brand-primary text-white font-semibold shadow-sm" : "text-ink-secondary hover:bg-slate-50 font-medium"
                }`}
              >
                <span className={`w-2 h-2 rounded-full ${active ? "bg-white" : "bg-slate-300"}`} />
                {item.label}
              </button>
            );
          })}
        </nav>
      </div>
      <div className="hidden lg:block bg-slate-50 rounded-2xl p-3.5 mt-6 space-y-1">
        <div className="text-xs font-semibold text-ink-primary">{schoolConfig.name}</div>
        <div className="text-[11px] text-ink-secondary">CEM & Lycée · {schoolConfig.language}</div>
      </div>
    </aside>
  );
}
