import { moneyShort } from "../utils/money";

// Small dependency-free charts (plain HTML/SVG) used by the finance statistics.

/** Grouped columns. data: [{ label, values: { key: number } }], series: [{ key, name, color }] */
export function ColumnChart({ data, series, height = 190, format = moneyShort }) {
  const max = Math.max(1, ...data.flatMap((d) => series.map((s) => Math.abs(Number(d.values[s.key]) || 0))));
  return (
    <div>
      <div className="flex flex-wrap gap-3 mb-3">
        {series.map((s) => (
          <span key={s.key} className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600">
            <i className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: s.color }} />{s.name}
          </span>
        ))}
      </div>
      <div className="overflow-x-auto">
        <div className="flex items-end gap-2 border-b border-slate-200" style={{ height, minWidth: Math.max(320, data.length * 54) }}>
          {data.map((d) => (
            <div key={d.label} className="flex-1 flex flex-col items-center justify-end h-full min-w-[34px]">
              <div className="flex items-end gap-[3px] w-full justify-center" style={{ height: "calc(100% - 4px)" }}>
                {series.map((s) => {
                  const v = Number(d.values[s.key]) || 0;
                  return (
                    <div key={s.key} className="flex-1 max-w-[18px] rounded-t-md min-h-[2px] transition-all" title={`${d.label} · ${s.name}: ${format(v)}`}
                      style={{ height: `${(Math.abs(v) / max) * 100}%`, background: s.color, opacity: v ? 1 : 0.18 }} />
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="flex gap-2" style={{ minWidth: Math.max(320, data.length * 54) }}>
          {data.map((d) => <span key={d.label} className="flex-1 min-w-[34px] text-center text-[10px] text-slate-400 font-semibold pt-1.5">{d.label}</span>)}
        </div>
      </div>
    </div>
  );
}

/** Donut. items: [{ label, value, color }] */
export function Donut({ items, size = 150, centerLabel, centerValue, format = (v) => v }) {
  const total = items.reduce((a, i) => a + (Number(i.value) || 0), 0);
  const r = 52, c = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="flex flex-wrap items-center gap-5">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg viewBox="0 0 140 140" width={size} height={size} role="img" aria-label={centerLabel || "chart"}>
          <circle cx="70" cy="70" r={r} fill="none" stroke="#f1f5f9" strokeWidth="18" />
          {total > 0 && items.filter((i) => Number(i.value) > 0).map((i) => {
            const len = (Number(i.value) / total) * c;
            const el = <circle key={i.label} cx="70" cy="70" r={r} fill="none" stroke={i.color} strokeWidth="18" strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} transform="rotate(-90 70 70)"><title>{`${i.label}: ${format(i.value)}`}</title></circle>;
            offset += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
          <span className="text-lg font-extrabold text-slate-800 leading-tight">{centerValue ?? format(total)}</span>
          {centerLabel && <span className="text-[10px] text-slate-400 font-semibold">{centerLabel}</span>}
        </div>
      </div>
      <ul className="space-y-1.5 text-xs min-w-[150px]">
        {items.map((i) => (
          <li key={i.label} className="flex items-center gap-2">
            <i className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: i.color }} />
            <span className="text-slate-600 flex-1">{i.label}</span>
            <b className="text-slate-800">{format(i.value)}</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Horizontal bars. items: [{ label, value, max?, sub? }] */
export function HBars({ items, color = "#38bdf8", format = moneyShort }) {
  const max = Math.max(1, ...items.map((i) => Number(i.max ?? i.value) || 0));
  return (
    <div className="space-y-2.5">
      {items.map((i) => (
        <div key={i.label}>
          <div className="flex justify-between text-xs font-semibold mb-1 gap-2"><span className="truncate">{i.label}</span><span className="text-slate-600 shrink-0">{i.text ?? format(i.value)}</span></div>
          <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full rounded-full" style={{ width: `${Math.min(100, ((Number(i.value) || 0) / max) * 100)}%`, background: i.color || color }} /></div>
          {i.sub && <div className="text-[10px] text-slate-400 mt-0.5">{i.sub}</div>}
        </div>
      ))}
    </div>
  );
}
