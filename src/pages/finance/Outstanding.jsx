import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { api } from "../../utils/api";
import { Card, Field, Select, Button, Table, Async, useLoad, Empty } from "../../components/ui";
import { fmtDate, todayISO } from "../../utils/format";
import { money, downloadCsv } from "../../utils/money";
import { AccountModal, Totals } from "./parts";

// Who still owes money, with the parents' phone numbers, and a one-click reminder.
export default function Outstanding() {
  const { meta, run } = useApp();
  const [onlyOverdue, setOnlyOverdue] = useState(true);
  const [classId, setClassId] = useState("");
  const [account, setAccount] = useState(null);
  const [sending, setSending] = useState(false);
  const list = useLoad(() => api.get("finance/outstanding", { only_overdue: onlyOverdue ? 1 : "", class_id: classId }), [onlyOverdue, classId]);

  const remind = async (ids) => {
    if (!window.confirm(ids ? "Send a payment reminder to this family?" : "Send a payment reminder to the parents and students of ALL overdue accounts?")) return;
    setSending(true);
    const res = await run(() => api.post("finance/reminders", ids ? { student_ids: ids } : {}), null);
    setSending(false);
    if (res) window.alert(res.message);
  };
  const exportCsv = (rows) => downloadCsv(`outstanding-${todayISO()}.csv`, [["student_name", "Student"], ["student_number", "Student no."], ["class_name", "Class"], [(r) => r.parents.map((p) => `${p.full_name} ${p.phone || ""}`.trim()).join(" / "), "Parents"], ["invoices", "Open invoices"], ["balance", "Balance (DA)"], ["overdue", "Overdue (DA)"], ["oldest_due", "Oldest due date"]], rows);

  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Show"><Select value={onlyOverdue ? "1" : ""} onChange={(e) => setOnlyOverdue(e.target.value === "1")}><option value="1">Overdue only</option><option value="">Everything not fully paid</option></Select></Field>
        <Field label="Class"><Select value={classId} onChange={(e) => setClassId(e.target.value)}><option value="">All classes</option>{meta.classes.map((c) => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}</Select></Field>
        <Button disabled={sending} onClick={() => remind(null)}>{sending ? "Sending…" : "Send reminders (all overdue)"}</Button>
      </div>
      <Async state={list}>
        {({ students, totals }) => (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Totals items={[["Students", totals.students], ["Total balance", money(totals.balance), "text-amber-600"], ["Overdue", money(totals.overdue), "text-red-600"]]} />
              {students.length > 0 && <Button small variant="light" onClick={() => exportCsv(students)}>Export CSV</Button>}
            </div>
            {students.length === 0 ? <Empty title="Nobody owes money here" text="All matching accounts are up to date." /> : (
              <Table minWidth={820} head={["Student", "Parents / contact", "Open invoices", "Balance", "Overdue", "Oldest due", ""]}>
                {students.map((s) => (
                  <tr key={s.student_id}>
                    <td className="py-3 px-4"><button onClick={() => setAccount(s.student_id)} className="font-semibold text-brand-primary hover:underline text-left">{s.student_name}</button><div className="text-[11px] text-slate-400">{s.class_name || "No class"} · {s.student_number}</div></td>
                    <td className="py-3 px-4 text-xs">{s.parents.length ? s.parents.map((p, i) => <div key={i}>{p.full_name}{p.phone ? <> · <span className="font-mono">{p.phone}</span></> : null}</div>) : <span className="text-slate-400">No parent linked</span>}</td>
                    <td className="py-3 px-4">{s.invoices}</td>
                    <td className="py-3 px-4 whitespace-nowrap font-semibold text-amber-600">{money(s.balance)}</td>
                    <td className={`py-3 px-4 whitespace-nowrap font-semibold ${s.overdue > 0 ? "text-red-600" : "text-slate-400"}`}>{money(s.overdue)}</td>
                    <td className="py-3 px-4 whitespace-nowrap">{fmtDate(s.oldest_due)}</td>
                    <td className="py-3 px-4"><div className="flex gap-1.5 justify-end"><Button small onClick={() => setAccount(s.student_id)}>Account</Button>{s.overdue > 0 && <Button small variant="tint" onClick={() => remind([s.student_id])}>Remind</Button>}</div></td>
                  </tr>
                ))}
              </Table>
            )}
          </div>
        )}
      </Async>
      {account && <AccountModal studentId={account} onClose={() => setAccount(null)} onChanged={list.reload} />}
    </Card>
  );
}
