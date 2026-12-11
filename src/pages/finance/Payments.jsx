import { useState } from "react";
import { api } from "../../utils/api";
import Badge from "../../components/Badge";
import { Card, Field, Input, Select, Button, Table, Async, useLoad, Empty } from "../../components/ui";
import { fmtDate, todayISO } from "../../utils/format";
import { money, downloadCsv, PAYMENT_METHODS } from "../../utils/money";
import { printReceipt } from "../../utils/printDocs";
import { VoidModal, AccountModal, Totals } from "./parts";

export default function Payments() {
  const [filters, setFilters] = useState({ search: "", method: "", status: "", from: "", to: "" });
  const [voiding, setVoiding] = useState(null);
  const [account, setAccount] = useState(null);
  const list = useLoad(() => api.get("finance/payments", filters), [filters.search, filters.method, filters.status, filters.from, filters.to]);
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const exportCsv = (rows) => downloadCsv(`payments-${todayISO()}.csv`, [["receipt_number", "Receipt"], ["paid_on", "Date"], ["student_name", "Student"], ["class_name", "Class"], ["invoice_number", "Invoice"], ["description", "For"], ["method", "Method"], ["reference", "Reference"], ["amount", "Amount (DA)"], ["status", "Status"]], rows);
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Search" className="flex-1 min-w-[200px]"><Input value={filters.search} onChange={setF("search")} placeholder="Student, receipt, invoice, reference…" /></Field>
        <Field label="Method"><Select value={filters.method} onChange={setF("method")}><option value="">All</option>{PAYMENT_METHODS.map((m) => <option key={m}>{m}</option>)}</Select></Field>
        <Field label="Status"><Select value={filters.status} onChange={setF("status")}><option value="">All</option><option>Completed</option><option>Voided</option></Select></Field>
        <Field label="From"><Input type="date" value={filters.from} onChange={setF("from")} /></Field>
        <Field label="To"><Input type="date" value={filters.to} onChange={setF("to")} /></Field>
      </div>
      <p className="text-xs text-slate-400">To record a payment, open the Invoices tab and press “Pay” on the invoice (or open a student’s account).</p>
      <Async state={list}>
        {({ payments, total }) => (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Totals items={[["Payments", payments.length], ["Total received", money(total), "text-emerald-700"]]} />
              {payments.length > 0 && <Button small variant="light" onClick={() => exportCsv(payments)}>Export CSV</Button>}
            </div>
            {payments.length === 0 ? <Empty title="No payments found" /> : (
              <Table minWidth={860} head={["Receipt", "Date", "Student", "For", "Method", "Amount", "", ""]}>
                {payments.map((p) => (
                  <tr key={p.payment_id} className={p.status === "Voided" ? "opacity-60" : ""}>
                    <td className="py-3 px-4 font-mono text-xs">{p.receipt_number}</td>
                    <td className="py-3 px-4 whitespace-nowrap">{fmtDate(p.paid_on)}</td>
                    <td className="py-3 px-4"><button onClick={() => setAccount(p.student_id)} className="font-semibold text-brand-primary hover:underline text-left">{p.student_name}</button><div className="text-[11px] text-slate-400">{p.class_name || "No class"}</div></td>
                    <td className="py-3 px-4"><div>{p.description}</div><div className="text-[11px] text-slate-400">{p.invoice_number}</div></td>
                    <td className="py-3 px-4">{p.method}{p.reference ? <div className="text-[11px] text-slate-400">ref. {p.reference}</div> : null}</td>
                    <td className={`py-3 px-4 whitespace-nowrap font-semibold ${p.status === "Voided" ? "line-through" : "text-emerald-700"}`}>{money(p.amount)}</td>
                    <td className="py-3 px-4">{p.status === "Voided" ? <div><Badge status="Voided" /><div className="text-[11px] text-slate-400 mt-0.5">{p.void_reason}</div></div> : null}</td>
                    <td className="py-3 px-4"><div className="flex gap-1.5 justify-end"><Button small variant="soft" onClick={() => printReceipt(p)}>Receipt</Button>{p.status === "Completed" && <Button small variant="danger" onClick={() => setVoiding(p)}>Void</Button>}</div></td>
                  </tr>
                ))}
              </Table>
            )}
          </div>
        )}
      </Async>
      {voiding && <VoidModal payment={voiding} onClose={() => setVoiding(null)} onDone={list.reload} />}
      {account && <AccountModal studentId={account} onClose={() => setAccount(null)} onChanged={list.reload} />}
    </Card>
  );
}
