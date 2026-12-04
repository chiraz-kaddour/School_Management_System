import { createContext, useContext, useState } from "react";
import { INITIAL_INVOICES, INITIAL_EXPENSES } from "../data/constants";

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const [invoices, setInvoices] = useState(INITIAL_INVOICES);
  const [expenses, setExpenses] = useState(INITIAL_EXPENSES);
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
