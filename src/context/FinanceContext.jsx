import { createContext, useContext, useState, useEffect } from "react";
import { INITIAL_INVOICES, INITIAL_EXPENSES } from "../data/constants";
import { useCore } from "./CoreContext";
import { api } from "../utils/api";

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const { isAuthenticated } = useCore();
  const [invoices, setInvoices] = useState([]);
  const [expenses, setExpenses] = useState([]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    api.get("finance/invoices").then((data) => {
      const list = Array.isArray(data) ? data : data?.invoices;
      if (!cancelled && Array.isArray(list) && list.length > 0) {
        setInvoices(list.map((inv) => ({
          id: inv.invoice_number || `INV-${inv.invoice_id || inv.id}`,
          studentId: inv.student_code || inv.student_id,
          studentName: inv.student_name || "Élève",
          amount: Number(inv.net ?? inv.total_amount ?? inv.amount ?? 0),
          paidAmount: Number(inv.paid ?? inv.paid_amount ?? 0),
          status: inv.status || "Pending",
          dueDate: inv.due_date || "2026-12-30",
        })));
      }
    }).catch(() => {});
    api.get("finance/expenses").then((data) => {
      const list = Array.isArray(data) ? data : data?.expenses;
      if (!cancelled && Array.isArray(list) && list.length > 0) {
        setExpenses(list.map((exp) => ({
          id: `EXP-${exp.expense_id || exp.id}`,
          title: exp.title || exp.description || "Dépense",
          category: exp.category || "Utilities",
          amount: Number(exp.amount ?? 0),
          date: exp.expense_date || exp.created_at?.slice(0, 10) || "2026-12-01",
        })));
      }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [isAuthenticated]);
  const [invoiceFilter, setInvoiceFilter] = useState("All");
  const [financeTab, setFinanceTab] = useState("invoices");
  const [receiptInvoice, setReceiptInvoice] = useState(null);
  const [tuitionRates, setTuitionRates] = useState([
    { level: "1AM – 2AM (CEM)", annual: 120000, installment: 40000 },
    { level: "3AM – 4AM (CEM)", annual: 126000, installment: 42000 },
    { level: "1AS – 3AS (Lycée)", annual: 135000, installment: 45000 },
  ]);
  const [newExpense, setNewExpense] = useState({ title: "", category: "Utilities", amount: "" });
  const [newInvoice, setNewInvoice] = useState({ studentId: "STU-001", amount: 45000 });

  const totalCollected = invoices.reduce((acc, i) => acc + i.paidAmount, 0);
  const totalExpected = invoices.reduce((acc, i) => acc + i.amount, 0);
  const totalExpenses = expenses.reduce((acc, e) => acc + e.amount, 0);

  const value = {
    invoices, setInvoices, expenses, setExpenses, invoiceFilter, setInvoiceFilter,
    financeTab, setFinanceTab, receiptInvoice, setReceiptInvoice, tuitionRates, setTuitionRates,
    newExpense, setNewExpense, newInvoice, setNewInvoice, totalCollected, totalExpected, totalExpenses,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error("useFinance must be used inside <FinanceProvider>");
  return ctx;
}
