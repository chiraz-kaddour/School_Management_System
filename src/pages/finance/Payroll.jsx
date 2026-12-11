import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { api } from "../../utils/api";
import Badge from "../../components/Badge";
import { Card, Field, Input, Select, Textarea, Button, Table, Modal, Async, useLoad, Empty } from "../../components/ui";
import { fmtDate, todayISO } from "../../utils/format";
import { money, monthLong, currentMonth, downloadCsv, SALARY_METHODS } from "../../utils/money";
import { printSalarySlip } from "../../utils/printDocs";
import { Totals } from "./parts";

function SlipForm({ slip, teachers, period, onClose, onDone }) {
  const { run } = useApp();
  const t = slip ? null : teachers.find((x) => x.monthly_salary);
  const [f, setF] = useState({ teacher_id: slip?.teacher_id || t?.teacher_id || "", base_amount: slip ? String(slip.base_amount) : String(t?.monthly_salary ?? ""), bonus: slip ? String(slip.bonus) : "0", deductions: slip ? String(slip.deductions) : "0", notes: slip?.notes || "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pickTeacher = (e) => { const x = teachers.find((y) => String(y.teacher_id) === e.target.value); setF({ ...f, teacher_id: e.target.value, base_amount: x?.monthly_salary != null ? String(x.monthly_salary) : f.base_amount }); };
  const net = (Number(f.base_amount) || 0) + (Number(f.bonus) || 0) - (Number(f.deductions) || 0);
  const submit = async (e) => {
    e.preventDefault();
    const body = { base_amount: Number(f.base_amount), bonus: Number(f.bonus || 0), deductions: Number(f.deductions || 0), notes: f.notes };
    const ok = await run(() => (slip ? api.put(`finance/salaries/${slip.salary_payment_id}`, body) : api.post("finance/salaries", { ...body, teacher_id: Number(f.teacher_id), period })), slip ? "Salary slip updated." : "Salary slip created.");
    if (ok) { onDone(); onClose(); }
  };
  return (
    <Modal title={slip ? `Edit ${slip.slip_number}` : `Add a salary slip · ${monthLong(period)}`} onClose={onClose}>
      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {slip ? <p className="sm:col-span-2 text-sm font-semibold">{slip.teacher_name} · {monthLong(slip.period)}</p> : (
          <Field label="Teacher *" className="sm:col-span-2"><Select required value={f.teacher_id} onChange={pickTeacher}><option value="">— Choose —</option>{teachers.map((x) => <option key={x.teacher_id} value={x.teacher_id}>{x.full_name}</option>)}</Select></Field>
        )}
        <Field label="Base salary (DA) *"><Input required type="number" min="0" step="0.01" value={f.base_amount} onChange={set("base_amount")} /></Field>
        <Field label="Bonus (DA)"><Input type="number" min="0" step="0.01" value={f.bonus} onChange={set("bonus")} /></Field>
        <Field label="Deductions (DA)" hint="Absences, advances, social security…"><Input type="number" min="0" step="0.01" value={f.deductions} onChange={set("deductions")} /></Field>
        <div className="bg-slate-50 rounded-xl px-4 py-3 self-end"><div className="text-[11px] text-slate-400">Net salary</div><div className={`text-lg font-bold ${net < 0 ? "text-red-600" : "text-slate-800"}`}>{money(net)}</div></div>
        <Field label="Notes" className="sm:col-span-2"><Textarea rows={2} value={f.notes} onChange={set("notes")} /></Field>
        <div className="sm:col-span-2 flex justify-end gap-2"><Button variant="light" onClick={onClose}>Cancel</Button><Button type="submit">Save</Button></div>
      </form>
    </Modal>
  );
}

function PayForm({ slip, onClose, onDone }) {
  const { run } = useApp();
  const [f, setF] = useState({ method: "Bank transfer", paid_on: todayISO(), reference: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    if (await run(() => api.post(`finance/salaries/${slip.salary_payment_id}/pay`, f), "Salary marked as paid.")) { onDone(); onClose(); }
  };
  return (
    <Modal title="Mark salary as paid" onClose={onClose}>
      <p className="text-sm text-slate-600 mb-3"><b>{slip.teacher_name}</b> · {monthLong(slip.period)} · net <b>{money(slip.net_amount)}</b>. The teacher is notified.</p>
      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Method"><Select value={f.method} onChange={set("method")}>{SALARY_METHODS.map((m) => <option key={m}>{m}</option>)}</Select></Field>
        <Field label="Date paid"><Input type="date" max={todayISO()} value={f.paid_on} onChange={set("paid_on")} /></Field>
        <Field label="Reference (optional)" className="sm:col-span-2"><Input value={f.reference} onChange={set("reference")} /></Field>
        <div className="sm:col-span-2 flex justify-end gap-2"><Button variant="light" onClick={onClose}>Cancel</Button><Button type="submit">Confirm payment</Button></div>
      </form>
    </Modal>
  );
}

function BaseSalaries({ teachers, onSaved }) {
  const { run } = useApp();
  const [vals, setVals] = useState({});
  const save = async (t) => {
    const v = vals[t.teacher_id];
    if (v === undefined || v === "") return;
    if (await run(() => api.put(`finance/teachers/${t.teacher_id}/salary`, { monthly_salary: Number(v) }), "Monthly salary saved.")) { setVals({ ...vals, [t.teacher_id]: undefined }); onSaved(); }
  };
  return (
    <Card className="space-y-3">
      <div><h3 className="font-semibold">Monthly base salaries</h3><p className="text-xs text-slate-400">Used when generating the monthly salary slips. Changing it does not alter slips that already exist.</p></div>
      <Table minWidth={520} head={["Teacher", "Employee no.", "Monthly salary (DA)", ""]}>
        {teachers.map((t) => (
          <tr key={t.teacher_id}>
            <td className="py-2.5 px-4 font-semibold">{t.full_name}{t.status !== "Active" && <span className="ml-2 text-[11px] text-slate-400">(inactive)</span>}</td>
            <td className="py-2.5 px-4 font-mono text-xs">{t.employee_number}</td>
            <td className="py-2.5 px-4"><Input type="number" min="0" step="0.01" className="!w-44" placeholder={t.monthly_salary == null ? "Not set" : String(t.monthly_salary)} value={vals[t.teacher_id] ?? ""} onChange={(e) => setVals({ ...vals, [t.teacher_id]: e.target.value })} /></td>
            <td className="py-2.5 px-4 text-right"><Button small disabled={vals[t.teacher_id] === undefined || vals[t.teacher_id] === ""} onClick={() => save(t)}>Save</Button></td>
          </tr>
        ))}
      </Table>
    </Card>
  );
}

export default function Payroll() {
  const { run } = useApp();
  const [period, setPeriod] = useState(currentMonth());
  const [form, setForm] = useState(null); // "new" | slip
  const [paying, setPaying] = useState(null);
  const list = useLoad(() => api.get("finance/salaries", { period }), [period]);
  const teachers = useLoad(() => api.get("finance/teachers"), []);

  const generate = async () => {
    const res = await run(() => api.post("finance/salaries/generate", { period }), null);
    if (res) { window.alert(res.message); list.reload(); }
  };
  const act = async (fn, msg) => { if (await run(fn, msg)) list.reload(); };
  const exportCsv = (rows) => downloadCsv(`salaries-${period}.csv`, [["slip_number", "Slip"], ["teacher_name", "Teacher"], ["employee_number", "Employee no."], ["period", "Period"], ["base_amount", "Base (DA)"], ["bonus", "Bonus (DA)"], ["deductions", "Deductions (DA)"], ["net_amount", "Net (DA)"], ["status", "Status"], ["method", "Method"], ["paid_on", "Paid on"]], rows);

  return (
    <div className="space-y-5">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Month"><Input type="month" value={period} onChange={(e) => e.target.value && setPeriod(e.target.value)} /></Field>
          <Button onClick={generate}>Generate salary slips</Button>
          <Button variant="light" onClick={() => setForm("new")}>+ Add one slip</Button>
        </div>
        <p className="text-xs text-slate-400">“Generate” creates a pending slip for every active teacher who has a monthly salary. Then add bonuses/deductions if needed and mark each slip as paid.</p>
        <Async state={list}>
          {({ salaries, totals }) => (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Totals items={[[monthLong(period), `${salaries.length} slip(s)`], ["Paid", money(totals.paid), "text-emerald-700"], ["Pending", money(totals.pending), "text-amber-600"]]} />
                {salaries.length > 0 && <Button small variant="light" onClick={() => exportCsv(salaries)}>Export CSV</Button>}
              </div>
              {salaries.length === 0 ? <Empty title={`No salary slips for ${monthLong(period)}`} text="Press “Generate salary slips” to create them from the monthly base salaries." /> : (
                <Table minWidth={860} head={["Teacher", "Base", "Bonus", "Deductions", "Net", "Status", ""]}>
                  {salaries.map((s) => (
                    <tr key={s.salary_payment_id}>
                      <td className="py-3 px-4"><div className="font-semibold">{s.teacher_name}</div><div className="text-[11px] text-slate-400 font-mono">{s.slip_number}</div></td>
                      <td className="py-3 px-4 whitespace-nowrap">{money(s.base_amount)}</td>
                      <td className="py-3 px-4 whitespace-nowrap text-emerald-700">{Number(s.bonus) ? `+ ${money(s.bonus)}` : "—"}</td>
                      <td className="py-3 px-4 whitespace-nowrap text-red-600">{Number(s.deductions) ? `− ${money(s.deductions)}` : "—"}</td>
                      <td className="py-3 px-4 whitespace-nowrap font-bold">{money(s.net_amount)}</td>
                      <td className="py-3 px-4"><Badge status={s.status} />{s.status === "Paid" && <div className="text-[11px] text-slate-400 mt-0.5">{s.method} · {fmtDate(s.paid_on)}</div>}</td>
                      <td className="py-3 px-4"><div className="flex gap-1.5 justify-end flex-wrap">
                        {s.status === "Pending" ? (<>
                          <Button small onClick={() => setPaying(s)}>Mark paid</Button>
                          <Button small variant="tint" onClick={() => setForm(s)}>Edit</Button>
                          <Button small variant="danger" onClick={() => window.confirm(`Delete the slip of ${s.teacher_name}?`) && act(() => api.del(`finance/salaries/${s.salary_payment_id}`), "Salary slip deleted.")}>Delete</Button>
                        </>) : <Button small variant="light" onClick={() => window.confirm("Reopen this slip as pending (to correct a mistake)?") && act(() => api.post(`finance/salaries/${s.salary_payment_id}/reopen`), "Salary slip reopened.")}>Reopen</Button>}
                        <Button small variant="soft" onClick={() => printSalarySlip(s)}>Slip</Button>
                      </div></td>
                    </tr>
                  ))}
                </Table>
              )}
            </div>
          )}
        </Async>
      </Card>
      <Async state={teachers}>{({ teachers: list2 }) => <BaseSalaries teachers={list2} onSaved={teachers.reload} />}</Async>
      {form && teachers.data && <SlipForm slip={form === "new" ? null : form} teachers={teachers.data.teachers.filter((t) => t.status === "Active")} period={period} onClose={() => setForm(null)} onDone={list.reload} />}
      {paying && <PayForm slip={paying} onClose={() => setPaying(null)} onDone={list.reload} />}
    </div>
  );
}
