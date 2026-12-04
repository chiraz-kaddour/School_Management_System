import { useApp } from "../context/AppContext";
import { ROLES } from "../data/constants";

export default function Header() {
  const {
    setIsAuthenticated,
    currentRole,
    globalSearch,
    setGlobalSearch,
    schoolConfig,
    switchRole,
  } = useApp();

  return (
    <header className="bg-white rounded-full px-4 py-2.5 shadow-pill flex flex-wrap items-center justify-between gap-3">
      <input
        type="text"
        value={globalSearch}
        onChange={(e) => setGlobalSearch(e.target.value)}
        placeholder="Search students, teachers, classes (1AM–4AM)..."
        className="bg-slate-50 rounded-full px-4 py-2 text-sm w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-brand-primary/30"
      />
      <div className="flex items-center gap-2.5 flex-wrap">
        <select
          value={currentRole}
          onChange={(e) => switchRole(e.target.value)}
          title="Switch active role to test module access"
          className="bg-brand-tint text-brand-primary px-3.5 py-1.5 rounded-full text-xs font-semibold focus:outline-none cursor-pointer"
        >
          {ROLES.map((r) => <option key={r} value={r}>Role: {r}</option>)}
        </select>
        <span className="bg-slate-100 text-ink-primary px-3 py-1.5 rounded-full text-xs font-semibold hidden sm:inline-flex">
          {schoolConfig.language}
        </span>
        <button
          onClick={() => setIsAuthenticated(false)}
          className="bg-ink-primary text-white px-4 py-1.5 rounded-full text-xs font-semibold hover:opacity-90 transition"
        >
          Sign out
        </button>
      </div>
    </header>
  );
}
