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

const TABS = [["overview", "Overview"], ["invoices", "Invoices"], ["payments", "Payments"], ["outstanding", "Outstanding"], ["expenses", "Expenses"], ["payroll", "Teacher salaries"], ["fees", "Fee types"]];

// Admin finance: statistics, invoices, payments, unpaid balances, expenses, payroll and the fee catalogue.
export default function Finance() {
  const [tab, setTab] = useState("overview");
  const cfg = useLoad(() => api.get("finance/fee-types"), []);
  const feeTypes = cfg.data?.fee_types || [];
  const lists = { feeTypes, reloadFeeTypes: cfg.reload, go: setTab };
  return (
    <div className="space-y-5">
      <PageHeader title="Finance" subtitle="Fees, payments, expenses and teacher salaries (amounts in Algerian dinars, DA)." />
      <Tabs tabs={TABS} value={tab} onChange={setTab} />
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
