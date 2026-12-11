import { api } from "../../utils/api";
import Badge from "../../components/Badge";
import { PageHeader, Card, Table, Button, Async, useLoad, Empty } from "../../components/ui";
import { ColumnChart } from "../../components/charts";
import { fmtDate } from "../../utils/format";
import { money, monthLabel, monthLong } from "../../utils/money";
import { printSalarySlip } from "../../utils/printDocs";
import { Kpi } from "./parts";

// A teacher's own salary slips and payment status.
export default function MySalary() {
  const data = useLoad(() => api.get("finance/my-salary"), []);
  return (
    <div className="space-y-5">
      <PageHeader title="My Salary" subtitle="Your monthly salary slips and payment status (Algerian dinars, DA)." />
      <Async state={data}>
        {({ teacher, salaries, summary }) => {
          const year = String(new Date().getFullYear());
          const chart = [...salaries].filter((s) => s.period.startsWith(year)).reverse().map((s) => ({ label: monthLabel(s.period), values: { paid: s.status === "Paid" ? s.net_amount : 0, pending: s.status === "Pending" ? s.net_amount : 0 } }));
          return (
            <>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                <Kpi label="Monthly base salary" value={teacher.monthly_salary == null ? "Not set" : money(teacher.monthly_salary)} sub={teacher.employee_number} />
                <Kpi label={`Received in ${year}`} value={money(summary.paid_this_year)} tone="text-emerald-700" sub={`all time ${money(summary.paid_total)}`} />
                <Kpi label="Pending" value={money(summary.pending)} tone={summary.pending > 0 ? "text-amber-600" : "text-slate-800"} sub="slips not paid yet" />
                <Kpi label="Last payment" value={summary.last_paid ? money(summary.last_paid.net_amount) : "—"} sub={summary.last_paid ? `${monthLong(summary.last_paid.period)} · paid ${fmtDate(summary.last_paid.paid_on)}` : "no payment yet"} />
              </div>
              {chart.length > 0 && <Card className="space-y-3"><h3 className="font-semibold">Net salary by month ({year})</h3><ColumnChart data={chart} series={[{ key: "paid", name: "Paid", color: "#10b981" }, { key: "pending", name: "Pending", color: "#f59e0b" }]} /></Card>}
              <Card className="space-y-3">
                <h3 className="font-semibold">Salary slips</h3>
                {salaries.length === 0 ? <Empty title="No salary slips yet" text="Your slips appear here once the administration generates them." /> : (
                  <Table minWidth={720} head={["Month", "Slip", "Base", "Bonus", "Deductions", "Net", "Status", ""]}>
                    {salaries.map((s) => (
                      <tr key={s.salary_payment_id}>
                        <td className="py-3 px-4 font-semibold whitespace-nowrap">{monthLong(s.period)}</td>
                        <td className="py-3 px-4 font-mono text-xs">{s.slip_number}</td>
                        <td className="py-3 px-4 whitespace-nowrap">{money(s.base_amount)}</td>
                        <td className="py-3 px-4 whitespace-nowrap text-emerald-700">{Number(s.bonus) ? `+ ${money(s.bonus)}` : "—"}</td>
                        <td className="py-3 px-4 whitespace-nowrap text-red-600">{Number(s.deductions) ? `− ${money(s.deductions)}` : "—"}</td>
                        <td className="py-3 px-4 whitespace-nowrap font-bold">{money(s.net_amount)}</td>
                        <td className="py-3 px-4"><Badge status={s.status} />{s.status === "Paid" && <div className="text-[11px] text-slate-400 mt-0.5">{s.method} · {fmtDate(s.paid_on)}</div>}</td>
                        <td className="py-3 px-4 text-right"><Button small variant="soft" onClick={() => printSalarySlip(s)}>Print slip</Button></td>
                      </tr>
                    ))}
                  </Table>
                )}
              </Card>
            </>
          );
        }}
      </Async>
    </div>
  );
}
