import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { api } from "../../utils/api";
import Badge from "../../components/Badge";
import { HBars } from "../../components/charts";
import { Field, Input, Select, Textarea, Button, Table, Modal, Async, useLoad, Empty } from "../../components/ui";
import { fmtDate, todayISO } from "../../utils/format";
import { money, pct, PAYMENT_METHODS } from "../../utils/money";
import { printReceipt, printInvoice, printStatement } from "../../utils/printDocs";

export const Kpi = ({ label, value, sub, tone = "text-ink-primary", badge, badgeTone = "bg-slate-100 text-slate-800" }) => (
  <div className="glass-card rounded-[24px] p-5 space-y-2">
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs font-semibold text-ink-primary">{label}</span>
      {badge && <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold whitespace-nowrap ${badgeTone}`}>{badge}</span>}
    </div>
    <div className={`text-2xl font-bold break-words ${tone}`}>{value}</div>
    {sub && <div className="text-[11px] text-ink-primary/80">{sub}</div>}
  </div>
);

export const Totals = ({ items }) => (
  <div className="flex flex-wrap gap-2 text-xs">
    {items.map(([label, value, tone]) => (
      <span key={label} className="bg-slate-50 rounded-full px-3 py-1.5 font-semibold text-slate-500">{label}: <b className={tone || "text-slate-800"}>{value}</b></span>
    ))}
  </div>
);

/* ---------- record a payment against an invoice ---------- */
export function PayModal({ invoice, onClose, onDone }) {
  const { run } = useApp();
  const [f, setF] = useState({ amount: String(invoice.balance), method: "Cash", paid_on: todayISO(), reference: "", notes: "" });
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const res = await run(() => api.post("finance/payments", { invoice_id: invoice.invoice_id, ...f, amount: Number(f.amount) }));
    setSaving(false);
    if (res?.payment) { setDone(res.payment); onDone?.(); }
  };

  if (done) {
    return (
      <Modal title="Payment recorded" onClose={onClose}>
        <div className="bg-emerald-50 text-emerald-800 rounded-xl px-4 py-3 text-sm font-semibold mb-3">
          {money(done.amount)} received from {done.student_name}. Receipt {done.receipt_number}.
        </div>
        <p className="text-sm text-slate-600">Remaining on this invoice: <b>{money(done.invoice_balance)}</b></p>
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="tint" onClick={() => printReceipt(done)}>Print receipt</Button>
          <Button onClick={onClose}>Done</Button>
        </div>
      </Modal>
    );
  }

  return (
    <Modal title="Record a payment" onClose={onClose}>
      <div className="bg-slate-50 rounded-xl p-3 text-sm mb-4 space-y-0.5">
        <div className="font-semibold">{invoice.student_name} · {invoice.description}</div>
        <div className="text-xs text-slate-500">{invoice.invoice_number} · to pay {money(invoice.net)} · paid {money(invoice.paid)} · <b>balance {money(invoice.balance)}</b></div>
      </div>
      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Amount received (DA) *" hint="Part payments are allowed."><Input required type="number" min="0.01" step="0.01" max={invoice.balance} value={f.amount} onChange={set("amount")} /></Field>
        <Field label="Payment method"><Select value={f.method} onChange={set("method")}>{PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}</Select></Field>
        <Field label="Date received"><Input type="date" max={todayISO()} value={f.paid_on} onChange={set("paid_on")} /></Field>
        <Field label="Reference (optional)" hint="Cheque or transfer number…"><Input value={f.reference} onChange={set("reference")} /></Field>
        <Field label="Notes (optional)" className="sm:col-span-2"><Textarea rows={2} value={f.notes} onChange={set("notes")} /></Field>
        <div className="sm:col-span-2 flex justify-end gap-2">
          <Button variant="light" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Record payment"}</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- void a payment ---------- */
export function VoidModal({ payment, onClose, onDone }) {
  const { run } = useApp();
  const [reason, setReason] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    const ok = await run(() => api.post(`finance/payments/${payment.payment_id}/void`, { reason }), "Payment voided.");
    if (ok) { onDone?.(); onClose(); }
  };
  return (
    <Modal title="Void this payment?" onClose={onClose}>
      <p className="text-sm text-slate-600 mb-3">{payment.receipt_number} · {money(payment.amount)} · {payment.student_name}. The amount is added back to the invoice balance and the family is notified. This cannot be undone.</p>
      <form onSubmit={submit} className="space-y-3">
        <Field label="Reason *"><Input required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. cheque bounced, entered by mistake" /></Field>
        <div className="flex justify-end gap-2"><Button variant="light" onClick={onClose}>Keep payment</Button><Button variant="danger" type="submit">Void payment</Button></div>
      </form>
    </Modal>
  );
}

/* ---------- the account of one student (used by Admin, Parent and Student) ---------- */
export function AccountView({ data, admin, onPay, onVoid }) {
  const s = data.summary;
  const paidPct = pct(s.paid, s.billed);
  const invoices = data.invoices.filter((i) => admin || i.status !== "Cancelled");
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <Kpi label="Total billed" value={money(s.billed)} />
        <Kpi label="Paid" value={money(s.paid)} tone="text-emerald-700" badge={paidPct === null ? null : `${paidPct}%`} badgeTone="bg-emerald-50 text-emerald-700" />
        <Kpi label="Balance to pay" value={money(s.balance)} tone={s.balance > 0 ? "text-amber-600" : "text-emerald-700"} />
        <Kpi label="Overdue" value={money(s.overdue)} tone={s.overdue > 0 ? "text-red-600" : "text-slate-800"} badge={s.overdue_count ? `${s.overdue_count} invoice(s)` : null} badgeTone="bg-red-50 text-red-700" />
      </div>
      {s.billed > 0 && (
        <div className="space-y-1.5">
          <div className="h-3 bg-slate-100 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.min(100, paidPct || 0)}%` }} /></div>
          {s.next_due && <p className={`text-xs font-semibold ${s.next_due.status === "Overdue" ? "text-red-600" : "text-slate-500"}`}>{s.next_due.status === "Overdue" ? "Overdue since" : "Next payment due"} {fmtDate(s.next_due.due_date)}: {s.next_due.description} ({money(s.next_due.balance)})</p>}
        </div>
      )}
      {data.by_fee_type.length > 0 && (
        <div className="grid md:grid-cols-2 gap-x-8 gap-y-3">
          {data.by_fee_type.map((f) => <HBars key={f.fee_type} items={[{ label: f.fee_type, value: f.paid, max: f.billed, text: `${money(f.paid)} / ${money(f.billed)}`, color: f.paid >= f.billed ? "#10b981" : "#f59e0b" }]} />)}
        </div>
      )}

      <div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Invoices</h3><Button small variant="light" onClick={() => printStatement(data)}>Print statement</Button></div>
      {invoices.length === 0 ? <Empty title="No invoices yet" /> : (
        <Table minWidth={760} head={["Invoice", "Description", "Due", "To pay", "Paid", "Balance", "Status", ""]}>
          {invoices.map((i) => (
            <tr key={i.invoice_id}>
              <td className="py-3 px-4 font-mono text-xs">{i.invoice_number}</td>
              <td className="py-3 px-4"><div className="font-semibold">{i.description}</div>{Number(i.discount) > 0 && <div className="text-[11px] text-slate-400">discount {money(i.discount)}</div>}</td>
              <td className="py-3 px-4 whitespace-nowrap">{fmtDate(i.due_date)}</td>
              <td className="py-3 px-4 whitespace-nowrap">{money(i.net)}</td>
              <td className="py-3 px-4 whitespace-nowrap text-emerald-700">{money(i.paid)}</td>
              <td className="py-3 px-4 whitespace-nowrap font-semibold">{money(i.balance)}</td>
              <td className="py-3 px-4"><Badge status={i.status} /></td>
              <td className="py-3 px-4"><div className="flex gap-1.5 justify-end">
                {admin && i.status !== "Paid" && i.status !== "Cancelled" && <Button small onClick={() => onPay(i)}>Pay</Button>}
                <Button small variant="soft" onClick={() => printInvoice(i, data.payments)}>Print</Button>
              </div></td>
            </tr>
          ))}
        </Table>
      )}

      <h3 className="font-semibold">Payments & receipts</h3>
      {data.payments.length === 0 ? <Empty title="No payments yet" /> : (
        <Table minWidth={680} head={["Receipt", "Date", "For", "Method", "Amount", "", ""]}>
          {data.payments.map((p) => (
            <tr key={p.payment_id} className={p.status === "Voided" ? "opacity-60" : ""}>
              <td className="py-3 px-4 font-mono text-xs">{p.receipt_number}</td>
              <td className="py-3 px-4 whitespace-nowrap">{fmtDate(p.paid_on)}</td>
              <td className="py-3 px-4">{p.description}</td>
              <td className="py-3 px-4">{p.method}{p.reference ? <div className="text-[11px] text-slate-400">ref. {p.reference}</div> : null}</td>
              <td className={`py-3 px-4 whitespace-nowrap font-semibold ${p.status === "Voided" ? "line-through" : ""}`}>{money(p.amount)}</td>
              <td className="py-3 px-4">{p.status === "Voided" && <Badge status="Voided" />}</td>
              <td className="py-3 px-4"><div className="flex gap-1.5 justify-end">
                <Button small variant="soft" onClick={() => printReceipt(p)}>Receipt</Button>
                {admin && p.status === "Completed" && <Button small variant="danger" onClick={() => onVoid(p)}>Void</Button>}
              </div></td>
            </tr>
          ))}
        </Table>
      )}
    </div>
  );
}

/* ---------- the account of one student in a window (Admin) ---------- */
export function AccountModal({ studentId, onClose, onChanged }) {
  const data = useLoad(() => api.get("finance/student", { student_id: studentId }), [studentId]);
  const [pay, setPay] = useState(null);
  const [voiding, setVoiding] = useState(null);
  const changed = () => { data.reload(); onChanged?.(); };
  return (
    <Modal wide title={data.data ? `Account · ${data.data.student.full_name}${data.data.student.class_name ? ` · ${data.data.student.class_name}` : ""}` : "Student account"} onClose={onClose}>
      <Async state={data}>{(d) => <AccountView data={d} admin onPay={setPay} onVoid={setVoiding} />}</Async>
      {pay && <PayModal invoice={pay} onClose={() => setPay(null)} onDone={changed} />}
      {voiding && <VoidModal payment={voiding} onClose={() => setVoiding(null)} onDone={changed} />}
    </Modal>
  );
}
