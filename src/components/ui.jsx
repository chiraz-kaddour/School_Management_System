import { useEffect, useState } from "react";
import { X } from "lucide-react";

export const inputCls =
  "w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-brand-primary focus:bg-white transition";

export const Card = ({ children, className = "" }) => (
  <div className={`glass-card rounded-[24px] p-5 md:p-6 ${className}`}>{children}</div>
);

export const PageHeader = ({ title, subtitle, children }) => (
  <div className="flex flex-wrap items-center justify-between gap-3">
    <div>
      <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary">{title}</h1>
      {subtitle && <p className="text-sm text-slate-700 mt-0.5">{subtitle}</p>}
    </div>
    {children && <div className="flex flex-wrap items-center gap-2 no-print">{children}</div>}
  </div>
);

export const Tabs = ({ tabs, value, onChange }) => (
  <div className="flex gap-2 flex-wrap">
    {tabs.map(([k, label]) => (
      <button key={k} onClick={() => onChange(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${value === k ? "bg-ink-primary text-white" : "bg-white text-ink-primary"}`}>{label}</button>
    ))}
  </div>
);

export function Field({ label, hint, className = "", children }) {
  return (
    <label className={`block ${className}`}>
      <span className="block text-xs font-semibold mb-1.5 text-ink-primary">{label}</span>
      {children}
      {hint && <span className="block text-[11px] text-slate-400 mt-1">{hint}</span>}
    </label>
  );
}
export const Input = (props) => <input {...props} className={`${inputCls} ${props.className || ""}`} />;
export const Select = ({ children, ...props }) => <select {...props} className={`${inputCls} ${props.className || ""}`}>{children}</select>;
export const Textarea = (props) => <textarea rows={3} {...props} className={`${inputCls} ${props.className || ""}`} />;

const BTN = {
  primary: "bg-brand-primary text-white hover:bg-brand-hover",
  dark: "bg-ink-primary text-white hover:opacity-90",
  light: "bg-white border border-slate-200 text-ink-primary hover:bg-slate-50",
  tint: "bg-brand-tint text-brand-primary hover:bg-blue-100",
  danger: "bg-red-50 text-red-700 hover:bg-red-100",
  soft: "bg-slate-100 text-slate-600 hover:bg-slate-200",
};
export const Button = ({ variant = "primary", small, className = "", ...props }) => (
  <button type="button" {...props} className={`rounded-full font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${small ? "px-3 py-1 text-xs" : "px-5 py-2.5 text-xs"} ${BTN[variant]} ${className}`} />
);

export const Empty = ({ title, text }) => (
  <div className="text-center py-10">
    <h3 className="font-bold text-slate-700">{title}</h3>
    {text && <p className="text-sm text-slate-400 mt-1 max-w-lg mx-auto">{text}</p>}
  </div>
);

export const Loading = ({ label = "Loading…" }) => <div className="text-sm text-slate-400 py-8 text-center">{label}</div>;

export const ErrorBox = ({ error, onRetry }) => (
  <div className="bg-red-50 text-red-700 rounded-xl px-4 py-3 text-sm flex flex-wrap items-center justify-between gap-2">
    <span>{error?.message || "Something went wrong."}</span>
    {onRetry && <button onClick={onRetry} className="font-semibold underline">Retry</button>}
  </div>
);

// Shows loading / error states, then renders children(data)
export function Async({ state, children, empty }) {
  if (state.loading && !state.data) return <Loading />;
  if (state.error && !state.data) return <ErrorBox error={state.error} onRetry={state.reload} />;
  if (!state.data) return empty || null;
  return children(state.data);
}

export function Modal({ title, onClose, wide, children }) {
  useEffect(() => {
    const h = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-40 bg-slate-900/40 flex items-start justify-center p-4 overflow-y-auto" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={`bg-white rounded-[24px] shadow-pill w-full ${wide ? "max-w-5xl" : "max-w-lg"} my-8 p-6`}>
        <div className="flex items-center justify-between mb-4 gap-3">
          <h2 className="text-lg font-bold text-ink-primary">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500"><X size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function useLoad(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn().then((data) => alive && setState({ data, loading: false, error: null }))
        .catch((error) => alive && setState({ data: null, loading: false, error }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { ...state, reload: () => setTick((x) => x + 1) };
}

export const Th = ({ children, className = "" }) => <th className={`py-3 px-4 first:rounded-l-xl last:rounded-r-xl ${className}`}>{children}</th>;
export const Table = ({ head, children, minWidth }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left border-collapse" style={minWidth ? { minWidth } : undefined}>
      <thead><tr className="bg-slate-50 text-xs font-semibold text-ink-secondary">{head.map((h, i) => <Th key={i}>{h}</Th>)}</tr></thead>
      <tbody className="divide-y divide-slate-100 text-sm">{children}</tbody>
    </table>
  </div>
);
