import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { api } from "../../utils/api";
import Badge from "../../components/Badge";
import { Card, Field, Input, Select, Textarea, Button, Table, Modal, Async, useLoad, Empty } from "../../components/ui";
import { fmtDate, todayISO } from "../../utils/format";
import { money, downloadCsv } from "../../utils/money";
import { printInvoice } from "../../utils/printDocs";
import { PayModal, AccountModal, Totals } from "./parts";

function dueIn(days) { const d = new Date(); d.setDate(d.getDate() + days); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }

function NewInvoice({ feeTypes, onClose, onDone }) {
  const { meta, run } = useApp();
  const students = useLoad(() => api.get("students", { status: "Active" }), []);
  const [f, setF] = useState({ target: "class", student_id: "", class_id: "", fee_type_id: "", description: "", amount: "", discount: "", issue_date: todayISO(), due_date: dueIn(30), notes: "" });
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const pickFee = (e) => {
    const ft = feeTypes.find((x) => String(x.fee_type_id) === e.target.value);
    setF({ ...f, fee_type_id: e.target.value, description: ft ? ft.name : f.description, amount: ft && ft.default_amount > 0 ? String(ft.default_amount) : f.amount });
  };
  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await run(() => api.post("finance/invoices", {
      target: f.target, student_id: f.student_id ? Number(f.student_id) : undefined, class_id: f.class_id ? Number(f.class_id) : undefined,
      fee_type_id: f.fee_type_id ? Number(f.fee_type_id) : null, description: f.description, amount: f.amount === "" ? undefined : Number(f.amount),
      discount: f.discount === "" ? 0 : Number(f.discount), issue_date: f.issue_date, due_date: f.due_date, notes: f.notes,
    }), null);
    setSaving(false);
    if (res) { window.alert(res.message); onDone(); onClose(); }
  };
  return (
    <Modal title="New invoice" onClose={onClose}>
      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Invoice for" className="sm:col-span-2">
          <div className="flex flex-wrap gap-2">
            {[["student", "One student"], ["class", "A whole class"], ["all", "All active students"]].map(([v, l]) => (
              <button key={v} type="button" onClick={() => setF({ ...f, target: v })} className={`px-4 py-2 rounded-full text-xs font-semibold ${f.target === v ? "bg-ink-primary text-white" : "bg-slate-100 text-slate-600"}`}>{l}</button>
            ))}
          </div>
        </Field>
        {f.target === "student" && (
          <Field label="Student *" className="sm:col-span-2"><Select required value={f.student_id} onChange={set("student_id")}><option value="">— Choose a student —</option>{(students.data?.students || []).map((s) => <option key={s.student_id} value={s.student_id}>{s.full_name} · {s.class_name || "no class"}</option>)}</Select></Field>
        )}
        {f.target === "class" && (
          <Field label="Class *" className="sm:col-span-2" hint="One invoice is created for every active student of the class."><Select required value={f.class_id} onChange={set("class_id")}><option value="">— Choose a class —</option>{meta.classes.map((c) => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}</Select></Field>
        )}
        {f.target === "all" && <p className="sm:col-span-2 text-xs bg-amber-50 text-amber-800 rounded-xl px-3 py-2 font-semibold">An invoice will be created for every active student in the school. Students who already have this exact invoice are skipped.</p>}
        <Field label="Fee type"><Select value={f.fee_type_id} onChange={pickFee}><option value="">— Custom —</option>{feeTypes.filter((x) => x.is_active).map((x) => <option key={x.fee_type_id} value={x.fee_type_id}>{x.name}</option>)}</Select></Field>
        <Field label="Description *"><Input required value={f.description} onChange={set("description")} placeholder="e.g. Tuition - Term 2" /></Field>
        <Field label="Amount (DA) *"><Input required type="number" min="1" step="0.01" value={f.amount} onChange={set("amount")} /></Field>
        <Field label="Discount (DA)" hint="Per student, e.g. a sibling discount."><Input type="number" min="0" step="0.01" value={f.discount} onChange={set("discount")} /></Field>
        <Field label="Issue date"><Input type="date" value={f.issue_date} onChange={set("issue_date")} /></Field>
        <Field label="Due date *"><Input required type="date" value={f.due_date} onChange={set("due_date")} /></Field>
        <Field label="Notes" className="sm:col-span-2"><Textarea rows={2} value={f.notes} onChange={set("notes")} /></Field>
        <div className="sm:col-span-2 flex justify-between items-center gap-2"><span className="text-[11px] text-slate-400">Students and parents are notified automatically.</span>
          <div className="flex gap-2"><Button variant="light" onClick={onClose}>Cancel</Button><Button type="submit" disabled={saving}>{saving ? "Creating…" : "Create invoice(s)"}</Button></div></div>
      </form>
    </Modal>
  );
}

function EditInvoice({ invoice, onClose, onDone }) {
  const { run } = useApp();
  const [f, setF] = useState({ description: invoice.description, amount: String(invoice.amount), discount: String(invoice.discount), due_date: String(invoice.due_date).slice(0, 10), notes: invoice.notes || "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const ok = await run(() => api.put(`finance/invoices/${invoice.invoice_id}`, { ...f, amount: Number(f.amount), discount: Number(f.discount || 0) }), "Invoice updated.");
    if (ok) { onDone(); onClose(); }
  };
  return (
    <Modal title={`Edit ${invoice.invoice_number}`} onClose={onClose}>
      <p className="text-xs text-slate-500 mb-3">{invoice.student_name} · already paid {money(invoice.paid)}</p>
      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Description *" className="sm:col-span-2"><Input required value={f.description} onChange={set("description")} /></Field>
        <Field label="Amount (DA) *"><Input required type="number" min="1" step="0.01" value={f.amount} onChange={set("amount")} /></Field>
        <Field label="Discount (DA)"><Input type="number" min="0" step="0.01" value={f.discount} onChange={set("discount")} /></Field>
        <Field label="Due date *"><Input required type="date" value={f.due_date} onChange={set("due_date")} /></Field>
        <Field label="Notes" className="sm:col-span-2"><Textarea rows={2} value={f.notes} onChange={set("notes")} /></Field>
        <div className="sm:col-span-2 flex justify-end gap-2"><Button variant="light" onClick={onClose}>Cancel</Button><Button type="submit">Save</Button></div>
      </form>
    </Modal>
  );
}

export default function Invoices({ feeTypes }) {
  const { meta, run } = useApp();
  const [filters, setFilters] = useState({ search: "", status: "", class_id: "", fee_type_id: "" });
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState(null);
  const [paying, setPaying] = useState(null);
  const [account, setAccount] = useState(null);
  const list = useLoad(() => api.get("finance/invoices", filters), [filters.search, filters.status, filters.class_id, filters.fee_type_id]);
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  const cancel = async (i) => {
    const reason = window.prompt(`Cancel invoice ${i.invoice_number} (${i.student_name})? Optionally type a reason:`, "");
    if (reason === null) return;
    const ok = await run(() => api.post(`finance/invoices/${i.invoice_id}/cancel`, { reason }), "Invoice cancelled.");
    if (ok) list.reload();
  };
  const exportCsv = (rows) => downloadCsv(`invoices-${todayISO()}.csv`, [["invoice_number", "Invoice"], ["student_name", "Student"], ["student_number", "Student no."], ["class_name", "Class"], ["description", "Description"], ["issue_date", "Issued"], ["due_date", "Due"], ["net", "To pay (DA)"], ["paid", "Paid (DA)"], ["balance", "Balance (DA)"], ["status", "Status"]], rows);

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <Field label="Search" className="flex-1 min-w-[200px]"><Input value={filters.search} onChange={setF("search")} placeholder="Student, invoice no., description…" /></Field>
          <Field label="Status"><Select value={filters.status} onChange={setF("status")}><option value="">All</option><option value="Open">Not fully paid</option>{["Unpaid", "Partial", "Overdue", "Paid", "Cancelled"].map((s) => <option key={s}>{s}</option>)}</Select></Field>
          <Field label="Class"><Select value={filters.class_id} onChange={setF("class_id")}><option value="">All</option>{meta.classes.map((c) => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}</Select></Field>
          <Field label="Fee type"><Select value={filters.fee_type_id} onChange={setF("fee_type_id")}><option value="">All</option>{feeTypes.map((f) => <option key={f.fee_type_id} value={f.fee_type_id}>{f.name}</option>)}</Select></Field>
          <Button onClick={() => setCreating(true)}>+ New invoice</Button>
        </div>
        <Async state={list}>
          {({ invoices, totals, truncated }) => (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Totals items={[["Invoices", invoices.length], ["To pay", money(totals.net)], ["Paid", money(totals.paid), "text-emerald-700"], ["Balance", money(totals.balance), "text-amber-600"]]} />
                {invoices.length > 0 && <Button small variant="light" onClick={() => exportCsv(invoices)}>Export CSV</Button>}
              </div>
              {truncated && <p className="text-xs text-amber-700">Showing the latest 1000 invoices. Narrow the filters to see others.</p>}
              {invoices.length === 0 ? <Empty title="No invoices found" text="Create the first invoice with “+ New invoice”." /> : (
                <Table minWidth={900} head={["Invoice", "Student", "Description", "Due", "To pay", "Paid", "Balance", "Status", ""]}>
                  {invoices.map((i) => (
                    <tr key={i.invoice_id} className={i.status === "Cancelled" ? "opacity-60" : ""}>
                      <td className="py-3 px-4 font-mono text-xs">{i.invoice_number}</td>
                      <td className="py-3 px-4"><button onClick={() => setAccount(i.student_id)} className="font-semibold text-brand-primary hover:underline text-left">{i.student_name}</button><div className="text-[11px] text-slate-400">{i.class_name || "No class"}</div></td>
                      <td className="py-3 px-4">{i.description}</td>
                      <td className="py-3 px-4 whitespace-nowrap">{fmtDate(i.due_date)}</td>
                      <td className="py-3 px-4 whitespace-nowrap">{money(i.net)}</td>
                      <td className="py-3 px-4 whitespace-nowrap text-emerald-700">{money(i.paid)}</td>
                      <td className="py-3 px-4 whitespace-nowrap font-semibold">{money(i.balance)}</td>
                      <td className="py-3 px-4"><Badge status={i.status} /></td>
                      <td className="py-3 px-4"><div className="flex gap-1.5 justify-end flex-wrap">
                        {i.status !== "Paid" && i.status !== "Cancelled" && <Button small onClick={() => setPaying(i)}>Pay</Button>}
                        {i.status !== "Cancelled" && <Button small variant="tint" onClick={() => setEditing(i)}>Edit</Button>}
                        <Button small variant="soft" onClick={() => printInvoice(i)}>Print</Button>
                        {i.status !== "Cancelled" && Number(i.paid) === 0 && <Button small variant="danger" onClick={() => cancel(i)}>Cancel</Button>}
                      </div></td>
                    </tr>
                  ))}
                </Table>
              )}
            </div>
          )}
        </Async>
      </Card>
      {creating && <NewInvoice feeTypes={feeTypes} onClose={() => setCreating(false)} onDone={list.reload} />}
      {editing && <EditInvoice invoice={editing} onClose={() => setEditing(null)} onDone={list.reload} />}
      {paying && <PayModal invoice={paying} onClose={() => setPaying(null)} onDone={list.reload} />}
      {account && <AccountModal studentId={account} onClose={() => setAccount(null)} onChanged={list.reload} />}
    </div>
  );
}
