import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useApp } from "../context/AppContext";
import Badge from "../components/Badge";
import { formatDZD } from "../utils/format";

export default function Finance() {
  const {
    schoolConfig,
    students,
    invoices,
    setInvoices,
    expenses,
    setExpenses,
    invoiceFilter,
    setInvoiceFilter,
    financeTab,
    setFinanceTab,
    receiptInvoice,
    setReceiptInvoice,
    tuitionRates,
    setTuitionRates,
    newExpense,
    setNewExpense,
    newInvoice,
    setNewInvoice,
    logAction,
    notifyToast,
    totalCollected,
    totalExpected,
    totalExpenses,
  } = useApp();

  const financeRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray(".finance-count").forEach((el) => {
        const target = parseFloat(el.dataset.target || "0");
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: target,
          duration: 1.0,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = formatDZD(Math.round(proxy.val));
          },
        });
      });
    }, financeRef);
    return () => ctx.revert();
  }, [totalExpected, totalCollected, totalExpenses]);

  return (
    <div ref={financeRef} className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-ink-primary">Financial Management</h1>
        <div className="flex gap-2 flex-wrap">
          {[["invoices", "Invoices & Payments"], ["rates", "Tuition Fees"], ["expenses", "School Expenses"], ["revenue", "Revenue Report"]].map(([k, l]) => (
            <button key={k} onClick={() => setFinanceTab(k)} className={`px-4 py-2 rounded-full text-xs font-semibold ${financeTab === k ? "bg-ink-primary text-white" : "bg-white"}`}>{l}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          ["Expected Tuition", totalExpected, "Paid"],
          ["Collected Revenue", totalCollected, "Paid"],
          ["Unpaid / Overdue", totalExpected - totalCollected, "Overdue"],
          ["School Expenses", totalExpenses, "Pending"],
        ].map(([l, target, b]) => (
          <div key={l} className="glass-card rounded-[24px] p-5 flex flex-col justify-between gap-3">
            <span className="text-xs text-ink-primary font-semibold">{l}</span>
            <div className="flex justify-between items-center gap-2">
              <span className="finance-count text-xl font-bold whitespace-nowrap" data-target={target}>
                {formatDZD(target)}
              </span>
              <Badge status={b} />
            </div>
          </div>
        ))}
      </div>

      {financeTab === "invoices" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const stu = students.find((s) => s.id === newInvoice.studentId);
              if (!stu) return;
              const created = {
                id: `INV-2026-0${910 + invoices.length}`,
                studentId: stu.id,
                student: stu.name,
                class: stu.class,
                amount: Number(newInvoice.amount) || 45000,
                paidAmount: 0,
                installments: "0/3 Paid",
                date: "Due Dec 20",
                status: "Pending",
              };
              setInvoices([created, ...invoices]);
              logAction(`Assigned fee ${formatDZD(created.amount)} to ${stu.name}`, "Finance");
              notifyToast(`Fee assigned to ${stu.name}`);
            }}
            className="glass-card rounded-[24px] p-5 flex flex-wrap gap-3 items-end"
          >
            <div className="flex-1 min-w-[200px]"><label className="block text-xs font-semibold mb-1">Assign Fee to Student</label><select value={newInvoice.studentId} onChange={(e) => setNewInvoice({ ...newInvoice, studentId: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm">{students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.class})</option>)}</select></div>
            <div className="w-40"><label className="block text-xs font-semibold mb-1">Amount (DZD)</label><input type="number" value={newInvoice.amount} onChange={(e) => setNewInvoice({ ...newInvoice, amount: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">+ Assign Fee</button>
          </form>

          <div className="glass-card rounded-[24px] p-6 space-y-4">
            <div className="flex gap-2 flex-wrap">
              {["All", "Paid", "Pending", "Overdue", "Refunded"].map((f) => (
                <button key={f} onClick={() => setInvoiceFilter(f)} className={`px-4 py-1.5 rounded-full text-xs font-semibold ${invoiceFilter === f ? "bg-ink-primary text-white" : "bg-slate-100 text-ink-secondary"}`}>{f}</button>
              ))}
            </div>
            <div className="space-y-2.5">
              {invoices.filter((i) => invoiceFilter === "All" || i.status === invoiceFilter).map((inv) => (
                <div key={inv.id} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <div className="text-sm font-semibold">{inv.id} · {inv.student} ({inv.class})</div>
                    <div className="text-xs text-ink-secondary">{inv.date} · {inv.installments} · Paid: {formatDZD(inv.paidAmount)}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{formatDZD(inv.amount)}</span>
                    <Badge status={inv.status} />
                    {inv.status !== "Paid" && inv.status !== "Refunded" && (
                      <button
                        onClick={() => {
                          setInvoices(invoices.map((x) => x.id === inv.id ? { ...x, status: "Paid", paidAmount: x.amount, installments: "3/3 Paid", date: "Paid Today" } : x));
                          logAction(`Recorded full payment for ${inv.id}`, "Finance");
                          notifyToast(`Payment recorded for ${inv.id}`);
                        }}
                        className="bg-ink-primary text-white px-3 py-1 rounded-full text-xs font-semibold"
                      >
                        Record Payment
                      </button>
                    )}
                    {inv.paidAmount > 0 && inv.status !== "Refunded" && (
                      <button
                        onClick={() => {
                          setInvoices(invoices.map((x) => x.id === inv.id ? { ...x, status: "Refunded", paidAmount: 0, date: "Refunded Today" } : x));
                          logAction(`Recorded refund for ${inv.id}`, "Finance");
                          notifyToast(`Refund recorded for ${inv.id}`);
                        }}
                        className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold"
                      >
                        Refund
                      </button>
                    )}
                    <button onClick={() => setReceiptInvoice(inv)} className="bg-white border border-slate-200 px-3 py-1 rounded-full text-xs font-semibold">Receipt</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {receiptInvoice && (
            <div className="glass-card rounded-[24px] p-6 border-2 border-brand-primary space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base">Official Payment Receipt · {receiptInvoice.id}</h3>
                <button onClick={() => setReceiptInvoice(null)} className="text-xs font-semibold text-ink-secondary">Close</button>
              </div>
              <p className="text-xs text-ink-secondary">{schoolConfig.name} · Student: {receiptInvoice.student} ({receiptInvoice.class}) · Amount Paid: {formatDZD(receiptInvoice.paidAmount)} / {formatDZD(receiptInvoice.amount)} · Status: {receiptInvoice.status}</p>
            </div>
          )}
        </div>
      )}

      {financeTab === "rates" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Defined Tuition Fees (CEM & Lycée · DZD)</h3>
          {tuitionRates.map((r, idx) => (
            <div key={r.level} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
              <span className="font-semibold text-sm">{r.level}</span>
              <div className="flex items-center gap-3">
                <input type="number" value={r.annual} onChange={(e) => setTuitionRates(tuitionRates.map((x, i) => i === idx ? { ...x, annual: Number(e.target.value), installment: Math.round(Number(e.target.value) / 3) } : x))} className="w-32 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-bold" />
                <span className="text-xs text-ink-secondary">DZD / yr (3 × {formatDZD(r.installment)})</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {financeTab === "expenses" && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newExpense.title || !newExpense.amount) return;
              setExpenses([{ id: `EXP-${100 + expenses.length + 1}`, title: newExpense.title, category: newExpense.category, amount: Number(newExpense.amount), date: "Today" }, ...expenses]);
              logAction(`Recorded expense: ${newExpense.title}`, "Finance");
              setNewExpense({ title: "", category: "Utilities", amount: "" });
            }}
            className="glass-card rounded-[24px] p-5 flex flex-wrap gap-3 items-end"
          >
            <div className="flex-1 min-w-[200px]"><label className="block text-xs font-semibold mb-1">Expense Description</label><input required value={newExpense.title} onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })} placeholder="e.g. Classroom Chairs" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Category</label><select value={newExpense.category} onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"><option>Utilities</option><option>Academics</option><option>IT</option><option>Maintenance</option></select></div>
            <div className="w-36"><label className="block text-xs font-semibold mb-1">Amount (DZD)</label><input required type="number" value={newExpense.amount} onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">+ Record Expense</button>
          </form>
          <div className="glass-card rounded-[24px] p-6 space-y-2.5">
            {expenses.map((ex) => (
              <div key={ex.id} className="bg-slate-50 rounded-xl p-4 flex justify-between items-center text-sm">
                <div><span className="font-semibold">{ex.title}</span> <span className="text-xs text-ink-secondary">({ex.category} · {ex.date})</span></div>
                <span className="font-bold text-red-600">-{formatDZD(ex.amount)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {financeTab === "revenue" && (
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Revenue & Net Balance Report</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-slate-50 rounded-xl p-4"><div className="text-xs text-ink-secondary">Total Tuition Collected</div><div className="text-xl font-bold text-emerald-700 mt-1">{formatDZD(totalCollected)}</div></div>
            <div className="bg-slate-50 rounded-xl p-4"><div className="text-xs text-ink-secondary">Total Recorded Expenses</div><div className="text-xl font-bold text-red-600 mt-1">{formatDZD(totalExpenses)}</div></div>
            <div className="bg-slate-50 rounded-xl p-4"><div className="text-xs text-ink-secondary">Net Operating Balance</div><div className="text-xl font-bold text-brand-primary mt-1">{formatDZD(totalCollected - totalExpenses)}</div></div>
          </div>
        </div>
      )}
    </div>
  );
}
