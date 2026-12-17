import { useState } from "react";
import { api } from "../../utils/api";
import Badge from "../../components/Badge";
import { Card, Async, useLoad, Empty, Select } from "../../components/ui";
import { ColumnChart, Donut, HBars } from "../../components/charts";
import { fmtDate } from "../../utils/format";
import { money, moneyShort, monthLabel, pct } from "../../utils/money";
import { Kpi } from "./parts";
import { AccountModal } from "./parts";

const STATUS_COLORS = { Paid: "#10b981", Partial: "#f59e0b", Unpaid: "#38bdf8", Overdue: "#ef4444" };
const METHOD_COLORS = ["#0ea5e9", "#10b981", "#f59e0b", "#8b5cf6", "#ef4444", "#64748b"];

export default function FinanceStats({ go }) {
  const [months, setMonths] = useState(12);
  const [account, setAccount] = useState(null);
  const data = useLoad(() => api.get("finance/stats", { months }), [months]);

  return (
    <div className="space-y-5">
      <div className="flex justify-end"><label className="text-xs font-semibold text-slate-500 flex items-center gap-2">Chart period
        <Select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="!w-auto"><option value={6}>Last 6 months</option><option value={12}>Last 12 months</option><option value={24}>Last 24 months</option></Select>
      </label></div>
      <Async state={data}>
        {(d) => {
          const k = d.kpis;
          const monthly = d.monthly.map((m) => ({ label: monthLabel(m.month), values: { billed: m.billed, collected: m.collected, outgoing: Number(m.expenses) + Number(m.salaries) } }));
          const statusItems = d.statuses.filter((s) => STATUS_COLORS[s.status]).map((s) => ({ label: s.status, value: s.invoices, color: STATUS_COLORS[s.status] }));
          const hasData = k.invoices > 0 || k.expenses_total > 0 || k.salaries_paid_total > 0;
          return (
            <>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                <Kpi label="Total billed" value={money(k.billed)} sub={`${k.invoices} invoice(s) · discounts ${money(k.discounts)}`} />
                <Kpi label="Collected" value={money(k.collected)} tone="text-emerald-700" badge={k.collection_rate === null ? null : `${k.collection_rate}% collected`} badgeTone="bg-emerald-50 text-emerald-700" />
                <Kpi label="Outstanding" value={money(k.outstanding)} tone="text-amber-600" sub="still to be collected" />
                <Kpi label="Overdue" value={money(k.overdue)} tone={k.overdue > 0 ? "text-red-600" : "text-slate-800"} badge={k.overdue_students ? `${k.overdue_students} student(s)` : null} badgeTone="bg-red-50 text-red-700" sub={`${k.overdue_invoices} overdue invoice(s)`} />
              </div>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                <Kpi label="Collected this month" value={money(k.collected_this_month)} tone="text-emerald-700" sub={`billed this month ${money(k.billed_this_month)}`} />
                <Kpi label="Expenses this month" value={money(k.expenses_this_month)} sub={`total ${money(k.expenses_total)}`} />
                <Kpi label="Salaries paid this month" value={money(k.salaries_this_month)} sub={k.salaries_pending > 0 ? `${money(k.salaries_pending)} still pending` : "nothing pending"} />
                <Kpi label="Net result this month" value={money(k.net_this_month, { sign: true })} tone={k.net_this_month >= 0 ? "text-emerald-700" : "text-red-600"} sub={`all time ${money(k.net_total, { sign: true })}`} />
              </div>

              {!hasData ? (
                <Card><Empty title="No financial data yet" text="Create fee types, then invoices; record payments, expenses and salaries and the statistics appear here." /></Card>
              ) : (
                <>
                  <Card className="space-y-3">
                    <h3 className="font-semibold">Billed, collected and outgoings by month</h3>
                    <p className="text-xs text-slate-400">Outgoings = expenses + salaries paid. Hover a column for the exact amount.</p>
                    <ColumnChart data={monthly} series={[{ key: "billed", name: "Billed", color: "#38bdf8" }, { key: "collected", name: "Collected", color: "#10b981" }, { key: "outgoing", name: "Outgoings", color: "#f43f5e" }]} />
                  </Card>
                  <Card className="space-y-3">
                    <h3 className="font-semibold">Monthly result</h3>
                    <div className="overflow-x-auto"><table className="w-full text-sm min-w-[520px]"><thead><tr className="text-xs text-slate-400 text-left"><th className="py-2">Month</th><th>Collected</th><th>Expenses</th><th>Salaries</th><th className="text-right">Net</th></tr></thead>
                      <tbody className="divide-y divide-slate-100">{[...d.monthly].reverse().map((m) => (
                        <tr key={m.month}><td className="py-2 font-semibold">{monthLabel(m.month)}</td><td className="text-emerald-700">{money(m.collected)}</td><td>{money(m.expenses)}</td><td>{money(m.salaries)}</td><td className={`text-right font-bold ${m.net >= 0 ? "text-emerald-700" : "text-red-600"}`}>{money(m.net, { sign: true })}</td></tr>
                      ))}</tbody></table></div>
                  </Card>

                  <div className="grid lg:grid-cols-2 gap-5">
                    <Card className="space-y-3"><h3 className="font-semibold">Invoices by status</h3>
                      {statusItems.length ? <Donut items={statusItems} centerLabel="invoices" /> : <Empty title="No invoices" />}</Card>
                    <Card className="space-y-3"><h3 className="font-semibold">Money received by payment method</h3>
                      {d.by_method.length ? <Donut items={d.by_method.map((m, i) => ({ label: `${m.method} (${m.payments})`, value: m.total, color: METHOD_COLORS[i % METHOD_COLORS.length] }))} centerLabel="received" format={moneyShort} /> : <Empty title="No payments yet" />}</Card>
                    <Card className="space-y-3"><h3 className="font-semibold">Collection by fee type</h3>
                      {d.by_fee_type.length ? <HBars items={d.by_fee_type.map((f) => ({ label: f.fee_type, value: f.collected, max: f.billed, text: `${moneyShort(f.collected)} / ${moneyShort(f.billed)} (${pct(f.collected, f.billed) ?? 0}%)`, color: "#10b981" }))} /> : <Empty title="No invoices" />}</Card>
                    <Card className="space-y-3"><h3 className="font-semibold">Collection rate by class</h3>
                      {d.by_class.length ? <HBars items={d.by_class.map((c) => ({ label: c.class_name, value: c.collected, max: c.billed, text: `${pct(c.collected, c.billed) ?? 0}% · owes ${moneyShort(c.outstanding)}`, color: "#0ea5e9" }))} /> : <Empty title="No invoices" />}</Card>
                    <Card className="space-y-3"><h3 className="font-semibold">Overdue amounts by age</h3>
                      <HBars items={d.aging.map((a, i) => ({ label: a.label, value: a.total, max: Math.max(1, ...d.aging.map((x) => x.total)), color: ["#fbbf24", "#fb923c", "#f97316", "#ef4444"][i] }))} /></Card>
                    <Card className="space-y-3"><h3 className="font-semibold">Expenses by category <span className="text-xs text-slate-400 font-normal">(last {d.months} months)</span></h3>
                      {d.expenses_by_category.length ? <HBars color="#f43f5e" items={d.expenses_by_category.map((e) => ({ label: e.category, value: e.total }))} /> : <Empty title="No expenses recorded" />}</Card>
                  </div>

                  <div className="grid lg:grid-cols-2 gap-5">
                    <Card className="space-y-3">
                      <div className="flex justify-between items-center"><h3 className="font-semibold">Students who owe the most</h3><button onClick={() => go("outstanding")} className="text-[11px] font-semibold text-brand-primary hover:underline">View all</button></div>
                      {d.top_debtors.length === 0 ? <Empty title="Nobody owes anything" /> : d.top_debtors.map((s) => (
                        <button key={s.student_id} onClick={() => setAccount(s.student_id)} className="w-full text-left bg-slate-50 hover:bg-slate-100 rounded-xl p-3 flex justify-between items-center gap-3 text-xs transition">
                          <span><b className="text-sm">{s.student_name}</b><br /><span className="text-slate-400">{s.class_name || "No class"}</span></span>
                          <span className="text-right"><b className="text-sm text-amber-600">{money(s.balance)}</b>{s.overdue > 0 && <><br /><span className="text-red-600 font-semibold">{money(s.overdue)} overdue</span></>}</span>
                        </button>
                      ))}
                    </Card>
                    <Card className="space-y-3">
                      <div className="flex justify-between items-center"><h3 className="font-semibold">Latest payments</h3><button onClick={() => go("payments")} className="text-[11px] font-semibold text-brand-primary hover:underline">View all</button></div>
                      {d.recent_payments.length === 0 ? <Empty title="No payments yet" /> : d.recent_payments.map((p) => (
                        <div key={p.payment_id} className="bg-slate-50 rounded-xl p-3 flex justify-between items-center gap-3 text-xs">
                          <span><b className="text-sm">{p.student_name}</b><br /><span className="text-slate-400">{p.description} · {p.method} · {fmtDate(p.paid_on)}</span></span>
                          <b className="text-sm text-emerald-700 whitespace-nowrap">{money(p.amount)}</b>
                        </div>
                      ))}
                    </Card>
                  </div>
                </>
              )}
            </>
          );
        }}
      </Async>
      {account && <AccountModal studentId={account} onClose={() => setAccount(null)} onChanged={data.reload} />}
    </div>
  );
}
