import { useState } from "react";
import { api } from "../../utils/api";
import { PageHeader, Tabs, useLoad } from "../../components/ui";
import FinanceStats from "./FinanceStats";
import Invoices from "./Invoices";
import Payments from "./Payments";
import Outstanding from "./Outstanding";
import Expenses from "./Expenses";
import Payroll from "./Payroll";
import FeeTypes from "./FeeTypes";

const TABS = [
  ["overview", "Aperçu"],
  ["invoices", "Factures"],
  ["payments", "Paiements"],
  ["outstanding", "Impayés"],
  ["expenses", "Dépenses"],
  ["payroll", "Salaires"],
  ["fees", "Types de frais"],
];

// Admin finance: statistics, invoices, payments, unpaid balances, expenses, payroll and the fee catalogue.
export default function Finance() {
  const [tab, setTab] = useState("overview");
  const [months, setMonths] = useState(12);
  const cfg = useLoad(() => api.get("finance/fee-types"), []);
  const feeTypes = cfg.data?.fee_types || [];
  const lists = { feeTypes, reloadFeeTypes: cfg.reload, go: setTab, months, setMonths };
  return (
    <div className="space-y-5">
      <PageHeader title="Finances" />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs tabs={TABS} value={tab} onChange={setTab} />
        {tab === "overview" && (
          <label className="text-xs font-semibold text-slate-600 flex items-center gap-2">
            Période
            <select value={months} onChange={(e) => setMonths(Number(e.target.value))} className="bg-white border border-slate-200 rounded-full px-3 py-1.5 text-xs font-semibold text-ink-primary">
              <option value={6}>6 derniers mois</option>
              <option value={12}>12 derniers mois</option>
              <option value={24}>24 derniers mois</option>
            </select>
          </label>
        )}
      </div>
      {tab === "overview" && <FinanceStats {...lists} />}
      {tab === "invoices" && <Invoices {...lists} />}
      {tab === "payments" && <Payments {...lists} />}
      {tab === "outstanding" && <Outstanding {...lists} />}
      {tab === "expenses" && <Expenses {...lists} />}
      {tab === "payroll" && <Payroll {...lists} />}
      {tab === "fees" && <FeeTypes feeTypes={feeTypes} reload={cfg.reload} />}
    </div>
  );
}
