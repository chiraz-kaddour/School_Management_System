import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { Wallet, CheckCircle2, Clock, TrendingUp } from "lucide-react";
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
    t,
    totalExpected,
    totalExpenses,
  } = useApp();

  const financeRef = useRef(null);
  const [hoveredMonthIdx, setHoveredMonthIdx] = useState(null);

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
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary">{t.pages.finance.title}</h1>
        <button onClick={() => { setFinanceTab("invoices"); document.getElementById("finance-assign-fee")?.scrollIntoView({ behavior: "smooth", block: "center" }); }} className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold shadow-sm hover:bg-brand-hover transition">+ {t.pages.finance.recordTx}</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          ["Frais de scolarité prévus", "Total de l’année scolaire", totalExpected, "Paid", Wallet],
          ["Recettes encaissées", "Paiements reçus", totalCollected, "Paid", CheckCircle2],
          ["Impayé / En retard", "Soldes élèves en attente", totalExpected - totalCollected, "Overdue", Clock],
          ["Dépenses de l’établissement", "Frais de fonctionnement et de personnel", totalExpenses, "Pending", TrendingUp],
        ].map(([l, sub, target, b, Icon]) => (
          <div key={l} className="glass-card rounded-[24px] p-7 flex flex-col justify-between gap-6">
            <div className="flex items-center justify-between">
              <span className="w-10 h-10 rounded-full bg-white/80 shadow-sm flex items-center justify-center text-ink-primary">
                <Icon className="w-5 h-5" />
              </span>
              <Badge status={b} />
            </div>
            <div className="space-y-1">
              <div className="finance-count text-3xl md:text-4xl font-bold tracking-tight text-ink-primary whitespace-nowrap" data-target={target}>
                {formatDZD(target)}
              </div>
              <div className="text-sm font-semibold text-ink-primary pt-1">{l}</div>
              <div className="text-xs text-ink-secondary">{sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Finance Overview Graph */}
      <div className="glass-card rounded-[24px] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold text-base text-ink-primary">Aperçu Revenus vs Dépenses</h3>
            <p className="text-xs text-ink-secondary">Tendance mensuelle de trésorerie (DZD)</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-semibold">
            <span className="flex items-center gap-1.5 text-sky-600"><span className="w-2.5 h-2.5 rounded-full bg-sky-400" />Encaissé</span>
            <span className="flex items-center gap-1.5 text-indigo-600"><span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />Dépenses</span>
          </div>
        </div>
        <div
          onMouseLeave={() => setHoveredMonthIdx(null)}
          className="relative w-full overflow-x-auto"
        >
          {hoveredMonthIdx !== null && (() => {
            const pts = [
              ["Sep", "110k DZD", "65k DZD"],
              ["Oct", "225k DZD", "95k DZD"],
              ["Nov", "165k DZD", "55k DZD"],
              ["Dec", "195k DZD", "115k DZD"],
              ["Jan", "230k DZD", "80k DZD"],
              ["Feb", "145k DZD", "45k DZD"],
              ["Mar", "265k DZD", "105k DZD"],
              ["Apr", "290k DZD", "65k DZD"],
              ["May", "205k DZD", "115k DZD"],
              ["Jun", "275k DZD", "85k DZD"],
            ];
            const [m, inc, exp] = pts[hoveredMonthIdx];
            return (
              <div
                style={{ left: `${Math.min(Math.max(hoveredMonthIdx * 10 + 6, 8), 76)}%` }}
                className="absolute top-1 z-20 bg-white rounded-2xl px-3.5 py-2 shadow-lg border border-slate-100 whitespace-nowrap pointer-events-none"
              >
                <div className="text-xs font-bold text-ink-primary">{inc} <span className="text-sky-500 font-semibold">· {exp}</span></div>
                <div className="text-[10px] text-ink-secondary">{m} 2026</div>
              </div>
            );
          })()}
          <svg viewBox="0 0 600 170" className="w-full h-44 min-w-[460px]">
            {[
              [30, "300k"],
              [70, "200k"],
              [110, "100k"],
              [145, "0"],
            ].map(([y, label]) => (
              <g key={y}>
                <text x="26" y={y + 3} fontSize="10" fill="#94a3b8" textAnchor="end">{label}</text>
                <line x1="34" y1={y} x2="585" y2={y} stroke="#f1f5f9" strokeWidth="1.5" />
              </g>
            ))}
            <path
              d={totalCollected > 0
                ? "M 45 110 C 95 60, 145 95, 195 75 C 245 55, 295 105, 345 45 C 395 25, 445 85, 495 50 C 535 35, 565 45, 580 40"
                : "M 45 145 L 580 145"}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            <path
              d={totalExpenses > 0
                ? "M 45 125 C 95 115, 145 130, 195 105 C 245 120, 295 135, 345 110 C 395 125, 445 105, 495 120 C 535 115, 565 125, 580 118"
                : "M 45 145 L 580 145"}
              fill="none"
              stroke="#a5b4fc"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
            {["Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun"].map((m, idx) => (
              <g key={m}>
                {hoveredMonthIdx === idx && (
                  <line x1={45 + idx * 59} y1="20" x2={45 + idx * 59} y2="145" stroke="#94a3b8" strokeWidth="1" strokeDasharray="3 3" />
                )}
                <text x={45 + idx * 59} y="164" fontSize="11" fill={hoveredMonthIdx === idx ? "#0f172a" : "#64748b"} fontWeight={hoveredMonthIdx === idx ? "700" : "400"} textAnchor="middle">{m}</text>
                <rect
                  x={18 + idx * 59}
                  y="15"
                  width="54"
                  height="145"
                  fill="transparent"
                  onMouseEnter={() => setHoveredMonthIdx(idx)}
                />
              </g>
            ))}
          </svg>
        </div>
      </div>

      <section id="finance-invoices" className="space-y-4 scroll-mt-6">
        <h2 className="text-xl font-bold text-ink-primary">Factures & Paiements</h2>
          <form
            id="finance-assign-fee"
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
                installments: "0/3 Payées",
                date: "Échéance 20 déc.",
                status: "Pending",
              };
              setInvoices([created, ...invoices]);
              logAction(`Assigned fee ${formatDZD(created.amount)} to ${stu.name}`, "Finance");
              notifyToast(`Frais assignés à ${stu.name}`);
            }}
            className="glass-card rounded-[24px] p-5 flex flex-wrap gap-3 items-end"
          >
            <div className="flex-1 min-w-[200px]"><label className="block text-xs font-semibold mb-1">Assigner des frais à un élève</label><select value={newInvoice.studentId} onChange={(e) => setNewInvoice({ ...newInvoice, studentId: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm">{students.map((s) => <option key={s.id} value={s.id}>{s.name} ({s.class})</option>)}</select></div>
            <div className="w-40"><label className="block text-xs font-semibold mb-1">Montant (DZD)</label><input type="number" value={newInvoice.amount} onChange={(e) => setNewInvoice({ ...newInvoice, amount: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">+ Assigner</button>
          </form>

          <div className="glass-card rounded-[24px] p-6 space-y-4">
            <div className="flex gap-2 flex-wrap">
              {[["All", "Tout"], ["Paid", "Payé"], ["Pending", "En attente"], ["Overdue", "En retard"], ["Refunded", "Remboursé"]].map(([f, lbl]) => (
                <button key={f} onClick={() => setInvoiceFilter(f)} className={`px-4 py-1.5 rounded-full text-xs font-semibold ${invoiceFilter === f ? "bg-ink-primary text-white" : "bg-slate-100 text-ink-secondary"}`}>{lbl}</button>
              ))}
            </div>
            <div className="space-y-2.5">
              {invoices.filter((i) => invoiceFilter === "All" || i.status === invoiceFilter).map((inv) => (
                <div key={inv.id} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
                  <div>
                    <div className="text-sm font-semibold">{inv.student} ({inv.class})</div>
                    <div className="text-xs text-ink-secondary">{inv.date} · {inv.installments} · Payé : {formatDZD(inv.paidAmount)}</div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-sm">{formatDZD(inv.amount)}</span>
                    <Badge status={inv.status} />
                    {inv.status !== "Paid" && inv.status !== "Refunded" && (
                      <button
                        onClick={() => {
                          setInvoices(invoices.map((x) => x.id === inv.id ? { ...x, status: "Paid", paidAmount: x.amount, installments: "3/3 Payées", date: "Payé aujourd'hui" } : x));
                          logAction(`Recorded full payment for ${inv.id}`, "Finance");
                          notifyToast(`Paiement enregistré pour ${inv.id}`);
                        }}
                        className="bg-ink-primary text-white px-3 py-1 rounded-full text-xs font-semibold"
                      >
                        Enregistrer paiement
                      </button>
                    )}
                    {inv.paidAmount > 0 && inv.status !== "Refunded" && (
                      <button
                        onClick={() => {
                          setInvoices(invoices.map((x) => x.id === inv.id ? { ...x, status: "Refunded", paidAmount: 0, date: "Remboursé aujourd'hui" } : x));
                          logAction(`Recorded refund for ${inv.id}`, "Finance");
                          notifyToast(`Remboursement enregistré pour ${inv.id}`);
                        }}
                        className="bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-xs font-semibold"
                      >
                        Rembourser
                      </button>
                    )}
                    <button onClick={() => setReceiptInvoice(inv)} className="bg-white border border-slate-200 px-3 py-1 rounded-full text-xs font-semibold">Reçu</button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {receiptInvoice && (
            <div className="glass-card rounded-[24px] p-6 border-2 border-brand-primary space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-base">Reçu officiel de paiement · {receiptInvoice.id}</h3>
                <button onClick={() => setReceiptInvoice(null)} className="text-xs font-semibold text-ink-secondary">Fermer</button>
              </div>
              <p className="text-xs text-ink-secondary">{schoolConfig.name} · Élève : {receiptInvoice.student} ({receiptInvoice.class}) · Montant payé : {formatDZD(receiptInvoice.paidAmount)} / {formatDZD(receiptInvoice.amount)} · Statut : {receiptInvoice.status}</p>
            </div>
          )}
      </section>

      <section id="finance-rates" className="scroll-mt-6">
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Tarifs de scolarité définis (CEM & Lycée · DZD)</h3>
          {tuitionRates.map((r, idx) => (
            <div key={r.level} className="bg-slate-50 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
              <span className="font-semibold text-sm">{r.level}</span>
              <div className="flex items-center gap-3">
                <input type="number" value={r.annual} onChange={(e) => setTuitionRates(tuitionRates.map((x, i) => i === idx ? { ...x, annual: Number(e.target.value), installment: Math.round(Number(e.target.value) / 3) } : x))} className="w-32 bg-white border border-slate-200 rounded-lg px-3 py-1.5 text-sm font-bold" />
                <span className="text-xs text-ink-secondary">DZD / an (3 × {formatDZD(r.installment)})</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="finance-expenses" className="space-y-4 scroll-mt-6">
        <h2 className="text-xl font-bold text-ink-primary">Dépenses de l'établissement</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newExpense.title || !newExpense.amount) return;
              setExpenses([{ id: `EXP-${100 + expenses.length + 1}`, title: newExpense.title, category: newExpense.category, amount: Number(newExpense.amount), date: "Aujourd'hui" }, ...expenses]);
              logAction(`Recorded expense: ${newExpense.title}`, "Finance");
              setNewExpense({ title: "", category: "Charges", amount: "" });
            }}
            className="glass-card rounded-[24px] p-5 flex flex-wrap gap-3 items-end"
          >
            <div className="flex-1 min-w-[200px]"><label className="block text-xs font-semibold mb-1">Description de la dépense</label><input required value={newExpense.title} onChange={(e) => setNewExpense({ ...newExpense, title: e.target.value })} placeholder="ex. Chaises de classe" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <div><label className="block text-xs font-semibold mb-1">Catégorie</label><select value={newExpense.category} onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })} className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm"><option>Charges</option><option>Pédagogie</option><option>Informatique</option><option>Maintenance</option></select></div>
            <div className="w-36"><label className="block text-xs font-semibold mb-1">Montant (DZD)</label><input required type="number" value={newExpense.amount} onChange={(e) => setNewExpense({ ...newExpense, amount: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-sm" /></div>
            <button type="submit" className="bg-brand-primary text-white px-5 py-2.5 rounded-full text-xs font-semibold">+ Enregistrer dépense</button>
          </form>
          <div className="glass-card rounded-[24px] p-6 space-y-2.5">
            {expenses.map((ex) => (
              <div key={ex.id} className="bg-slate-50 rounded-xl p-4 flex justify-between items-center text-sm">
                <div><span className="font-semibold">{ex.title}</span> <span className="text-xs text-ink-secondary">({ex.category} · {ex.date})</span></div>
                <span className="font-bold text-red-600">-{formatDZD(ex.amount)}</span>
              </div>
            ))}
          </div>
      </section>

      <section id="finance-revenue" className="scroll-mt-6">
        <div className="glass-card rounded-[24px] p-6 space-y-3">
          <h3 className="font-semibold">Rapport Revenus & Solde Net</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="bg-slate-50 rounded-xl p-4"><div className="text-xs text-ink-secondary">Total des frais encaissés</div><div className="text-xl font-bold text-emerald-700 mt-1">{formatDZD(totalCollected)}</div></div>
            <div className="bg-slate-50 rounded-xl p-4"><div className="text-xs text-ink-secondary">Total des dépenses enregistrées</div><div className="text-xl font-bold text-red-600 mt-1">{formatDZD(totalExpenses)}</div></div>
            <div className="bg-slate-50 rounded-xl p-4"><div className="text-xs text-ink-secondary">Solde net d'exploitation</div><div className="text-xl font-bold text-brand-primary mt-1">{formatDZD(totalCollected - totalExpenses)}</div></div>
          </div>
        </div>
      </section>
    </div>
  );
}
