import { DAYS } from "../data/constants";

const PALETTE = [
  "bg-blue-50 border-blue-100 text-blue-900", "bg-emerald-50 border-emerald-100 text-emerald-900",
  "bg-violet-50 border-violet-100 text-violet-900", "bg-amber-50 border-amber-100 text-amber-900",
  "bg-rose-50 border-rose-100 text-rose-900", "bg-cyan-50 border-cyan-100 text-cyan-900",
  "bg-lime-50 border-lime-100 text-lime-900", "bg-orange-50 border-orange-100 text-orange-900",
];
const colorFor = (name = "") => PALETTE[[...name].reduce((a, c) => a + c.charCodeAt(0), 0) % PALETTE.length];

/**
 * Weekly timetable as a table: one row per time period, one column per day.
 * mode "class"   -> shows subject, teacher, room   (student / parent / class view)
 * mode "teacher" -> shows subject, class, room      (teacher view)
 */
export default function TimetableGrid({ slots, mode = "class", onDelete }) {
  if (!slots?.length) return null;
  const hasWeekend = slots.some((s) => s.day_of_week === "Friday" || s.day_of_week === "Saturday");
  const days = hasWeekend ? DAYS : DAYS.slice(0, 5);
  const periods = [...new Map(slots.map((s) => [`${s.start_time}-${s.end_time}`, [s.start_time, s.end_time]])).values()]
    .sort((a, b) => a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]));
  const today = DAYS[new Date().getDay()];

  const cell = (day, [start, end]) => slots.filter((s) => s.day_of_week === day && s.start_time === start && s.end_time === end);

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-separate border-spacing-1.5 min-w-[760px]">
        <thead>
          <tr>
            <th className="w-24 text-[11px] uppercase tracking-wider text-slate-400 text-left px-2 pb-1">Time</th>
            {days.map((d) => (
              <th key={d} className={`text-xs font-bold px-2 py-2 rounded-xl ${d === today ? "bg-ink-primary text-white" : "bg-slate-50 text-slate-700"}`}>
                {d}{d === today && <span className="block text-[9px] font-semibold opacity-70">today</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {periods.map((p) => (
            <tr key={p.join("-")}>
              <td className="align-top px-2 py-3 text-xs font-bold text-slate-500 whitespace-nowrap">{p[0]}<span className="text-slate-300"> – </span>{p[1]}</td>
              {days.map((d) => {
                const items = cell(d, p);
                return (
                  <td key={d} className="align-top p-0">
                    {items.length === 0 ? <div className="h-full min-h-[64px] rounded-xl bg-slate-50/60" /> : items.map((s) => (
                      <div key={s.timetable_id} className={`rounded-xl border p-2.5 min-h-[64px] ${colorFor(s.subject_name)}`}>
                        <div className="text-[12px] font-bold leading-tight">{s.subject_name}</div>
                        <div className="text-[11px] opacity-80 mt-0.5">{mode === "teacher" ? s.class_name : s.teacher_name}</div>
                        <div className="flex items-center justify-between gap-1 mt-0.5">
                          <span className="text-[10px] opacity-60">{s.room_number || "—"}</span>
                          {onDelete && <button onClick={() => onDelete(s)} className="text-[10px] font-semibold text-red-600 hover:underline no-print">Remove</button>}
                        </div>
                      </div>
                    ))}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
