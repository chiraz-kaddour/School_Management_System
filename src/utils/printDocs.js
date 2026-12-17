// Printable finance documents (opened in a small window, then the browser print dialog).
import { SCHOOL_NAME } from "../data/constants";
import { money } from "./money";
import { fmtDate } from "./format";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

function openPrint(title, body) {
  const w = window.open("", "_blank", "width=820,height=900");
  if (!w) return false;
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>
    body{font-family:Arial,Helvetica,sans-serif;color:#1e293b;padding:32px;max-width:760px;margin:0 auto}
    h1{font-size:20px;margin:0}h2{font-size:15px;margin:22px 0 8px}.muted{color:#64748b;font-size:12px}
    .head{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #0f172a;padding-bottom:12px;margin-bottom:18px}
    table{width:100%;border-collapse:collapse;font-size:13px}th,td{text-align:left;padding:7px 8px;border-bottom:1px solid #e2e8f0}th{background:#f1f5f9;font-size:11px;text-transform:uppercase;letter-spacing:.04em}
    td.r,th.r{text-align:right}.kv td{border:0;padding:4px 0}.kv td:first-child{color:#64748b;width:170px}
    .big{font-size:26px;font-weight:800}.box{border:1px solid #cbd5e1;border-radius:10px;padding:14px;margin-top:14px}
    .stamp{display:inline-block;border:2px solid #16a34a;color:#16a34a;font-weight:800;padding:2px 10px;border-radius:6px;transform:rotate(-4deg)}
    .stamp.red{border-color:#dc2626;color:#dc2626}.sign{display:flex;justify-content:space-between;margin-top:46px;font-size:12px;color:#64748b}
    @media print{body{padding:0}}
  </style></head><body>${body}<script>window.onload=function(){window.focus();window.print()}</script></body></html>`);
  w.document.close();
  return true;
}
const header = (title, no, date) => `<div class="head"><div><h1>${esc(SCHOOL_NAME)}</h1><div class="muted">${esc(title)}</div></div><div style="text-align:right"><b>${esc(no)}</b><div class="muted">${esc(date)}</div></div></div>`;

export function printReceipt(p) {
  return openPrint(`Receipt ${p.receipt_number}`, `${header("Payment receipt", p.receipt_number, fmtDate(p.paid_on))}
    <table class="kv"><tr><td>Received from</td><td><b>${esc(p.student_name)}</b> (${esc(p.student_number)}${p.class_name ? ` · ${esc(p.class_name)}` : ""})</td></tr>
    <tr><td>For</td><td>${esc(p.description)} (invoice ${esc(p.invoice_number)})</td></tr>
    <tr><td>Payment method</td><td>${esc(p.method)}${p.reference ? ` · ref. ${esc(p.reference)}` : ""}</td></tr>
    <tr><td>Remaining on this invoice</td><td>${money(p.invoice_balance)}</td></tr></table>
    <div class="box"><div class="muted">Amount received</div><div class="big">${money(p.amount)}</div>${p.status === "Voided" ? `<p><span class="stamp red">VOIDED</span> ${esc(p.void_reason || "")}</p>` : `<p><span class="stamp">PAID</span></p>`}</div>
    <div class="sign"><span>Received by: ${esc(p.recorded_by_name || "Administration")}</span><span>Signature / stamp</span></div>`);
}

export function printInvoice(i, payments = []) {
  const mine = payments.filter((p) => p.invoice_id === i.invoice_id && p.status === "Completed");
  return openPrint(`Invoice ${i.invoice_number}`, `${header("Invoice", i.invoice_number, `Issued ${fmtDate(i.issue_date)}`)}
    <table class="kv"><tr><td>Student</td><td><b>${esc(i.student_name)}</b> (${esc(i.student_number)}${i.class_name ? ` · ${esc(i.class_name)}` : ""})</td></tr>
    <tr><td>Academic year</td><td>${esc(i.year_name || "—")}</td></tr><tr><td>Due date</td><td>${fmtDate(i.due_date)}</td></tr></table>
    <h2>Details</h2><table><tr><th>Description</th><th class="r">Amount</th></tr>
    <tr><td>${esc(i.description)}</td><td class="r">${money(i.amount)}</td></tr>
    ${Number(i.discount) ? `<tr><td>Discount</td><td class="r">− ${money(i.discount)}</td></tr>` : ""}
    <tr><td><b>Amount to pay</b></td><td class="r"><b>${money(i.net)}</b></td></tr>
    <tr><td>Paid so far</td><td class="r">${money(i.paid)}</td></tr>
    <tr><td><b>Balance due</b></td><td class="r"><b>${money(i.balance)}</b></td></tr></table>
    ${mine.length ? `<h2>Payments received</h2><table><tr><th>Receipt</th><th>Date</th><th>Method</th><th class="r">Amount</th></tr>${mine.map((p) => `<tr><td>${esc(p.receipt_number)}</td><td>${fmtDate(p.paid_on)}</td><td>${esc(p.method)}</td><td class="r">${money(p.amount)}</td></tr>`).join("")}</table>` : ""}
    <p class="muted" style="margin-top:20px">Status: <b>${esc(i.status)}</b>${i.notes ? ` · ${esc(i.notes)}` : ""}</p>`);
}

export function printStatement(acc) {
  const s = acc.summary;
  return openPrint(`Account statement ${acc.student.full_name}`, `${header("Account statement", acc.student.student_number, fmtDate(new Date().toISOString().slice(0, 10)))}
    <table class="kv"><tr><td>Student</td><td><b>${esc(acc.student.full_name)}</b>${acc.student.class_name ? ` · ${esc(acc.student.class_name)}` : ""}</td></tr>
    <tr><td>Total billed</td><td>${money(s.billed)}</td></tr><tr><td>Total paid</td><td>${money(s.paid)}</td></tr>
    <tr><td><b>Balance due</b></td><td><b>${money(s.balance)}</b>${s.overdue ? ` (of which overdue ${money(s.overdue)})` : ""}</td></tr></table>
    <h2>Invoices</h2><table><tr><th>No.</th><th>Description</th><th>Due</th><th class="r">To pay</th><th class="r">Paid</th><th class="r">Balance</th><th>Status</th></tr>
    ${acc.invoices.filter((i) => i.status !== "Cancelled").map((i) => `<tr><td>${esc(i.invoice_number)}</td><td>${esc(i.description)}</td><td>${fmtDate(i.due_date)}</td><td class="r">${money(i.net)}</td><td class="r">${money(i.paid)}</td><td class="r">${money(i.balance)}</td><td>${esc(i.status)}</td></tr>`).join("")}</table>
    <h2>Payments</h2><table><tr><th>Receipt</th><th>Date</th><th>For</th><th>Method</th><th class="r">Amount</th></tr>
    ${acc.payments.filter((p) => p.status === "Completed").map((p) => `<tr><td>${esc(p.receipt_number)}</td><td>${fmtDate(p.paid_on)}</td><td>${esc(p.description)}</td><td>${esc(p.method)}</td><td class="r">${money(p.amount)}</td></tr>`).join("") || `<tr><td colspan="5" class="muted">No payments yet.</td></tr>`}</table>`);
}

export function printSalarySlip(s) {
  return openPrint(`Salary slip ${s.slip_number}`, `${header("Salary slip", s.slip_number, s.paid_on ? `Paid ${fmtDate(s.paid_on)}` : "Not paid yet")}
    <table class="kv"><tr><td>Teacher</td><td><b>${esc(s.teacher_name)}</b> (${esc(s.employee_number)})</td></tr>
    <tr><td>Period</td><td>${esc(new Date(`${s.period}-01T00:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" }))}</td></tr>
    <tr><td>Payment</td><td>${s.status === "Paid" ? `${esc(s.method)}${s.reference ? ` · ref. ${esc(s.reference)}` : ""}` : "Pending"}</td></tr></table>
    <h2>Calculation</h2><table><tr><td>Base salary</td><td class="r">${money(s.base_amount)}</td></tr>
    <tr><td>Bonus</td><td class="r">+ ${money(s.bonus)}</td></tr><tr><td>Deductions</td><td class="r">− ${money(s.deductions)}</td></tr>
    <tr><td><b>Net salary</b></td><td class="r"><b>${money(s.net_amount)}</b></td></tr></table>
    ${s.notes ? `<p class="muted">Notes: ${esc(s.notes)}</p>` : ""}
    <div class="box"><span class="stamp ${s.status === "Paid" ? "" : "red"}">${s.status === "Paid" ? "PAID" : "PENDING"}</span></div>
    <div class="sign"><span>Administration</span><span>Teacher's signature</span></div>`);
}
