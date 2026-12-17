import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { api } from "../../utils/api";
import { Card, Field, Input, Select, Button, Table, Modal, Async, useLoad, Empty } from "../../components/ui";
import { HBars } from "../../components/charts";
import { fmtDate, todayISO } from "../../utils/format";
import { money, downloadCsv, EXPENSE_CATEGORIES } from "../../utils/money";
import { Totals } from "./parts";

function ExpenseForm({ expense, onClose, onDone }) {
  const { run } = useApp();
  const [f, setF] = useState({ category: expense?.category || "Supplies", description: expense?.description || "", amount: expense ? String(expense.amount) : "", expense_date: expense ? String(expense.expense_date).slice(0, 10) : todayISO(), reference: expense?.reference || "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const body = { ...f, amount: Number(f.amount) };
    const ok = await run(() => (expense ? api.put(`finance/expenses/${expense.expense_id}`, body) : api.post("finance/expenses", body)), expense ? "Expense updated." : "Expense recorded.");
    if (ok) { onDone(); onClose(); }
  };
  return (
    <Modal title={expense ? "Edit expense" : "Record an expense"} onClose={onClose}>
      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Category *"><Select value={f.category} onChange={set("category")}>{EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
        <Field label="Date *"><Input required type="date" max={todayISO()} value={f.expense_date} onChange={set("expense_date")} /></Field>
        <Field label="Description *" className="sm:col-span-2"><Input required value={f.description} onChange={set("description")} placeholder="e.g. Electricity bill - December" /></Field>
        <Field label="Amount (DA) *"><Input required type="number" min="0.01" step="0.01" value={f.amount} onChange={set("amount")} /></Field>
        <Field label="Reference / invoice no."><Input value={f.reference} onChange={set("reference")} /></Field>
        <div className="sm:col-span-2 flex justify-end gap-2"><Button variant="light" onClick={onClose}>Cancel</Button><Button type="submit">Save</Button></div>
      </form>
    </Modal>
  );
}

export default function Expenses() {
  const { run } = useApp();
  const [filters, setFilters] = useState({ search: "", category: "", from: "", to: "" });
  const [form, setForm] = useState(null); // null | "new" | expense
  const list = useLoad(() => api.get("finance/expenses", filters), [filters.search, filters.category, filters.from, filters.to]);
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });
  const del = async (x) => {
    if (!window.confirm(`Delete the expense “${x.description}” (${money(x.amount)})?`)) return;
    if (await run(() => api.del(`finance/expenses/${x.expense_id}`), "Expense deleted.")) list.reload();
  };
  const exportCsv = (rows) => downloadCsv(`expenses-${todayISO()}.csv`, [["expense_date", "Date"], ["category", "Category"], ["description", "Description"], ["reference", "Reference"], ["amount", "Amount (DA)"]], rows);
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Search" className="flex-1 min-w-[180px]"><Input value={filters.search} onChange={setF("search")} placeholder="Description or reference…" /></Field>
        <Field label="Category"><Select value={filters.category} onChange={setF("category")}><option value="">All</option>{EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
        <Field label="From"><Input type="date" value={filters.from} onChange={setF("from")} /></Field>
        <Field label="To"><Input type="date" value={filters.to} onChange={setF("to")} /></Field>
        <Button onClick={() => setForm("new")}>+ Record expense</Button>
      </div>
      <p className="text-xs text-slate-400">Teacher salaries are managed in the “Teacher salaries” tab and are counted separately in the statistics.</p>
      <Async state={list}>
        {({ expenses, total, by_category }) => (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Totals items={[["Expenses", expenses.length], ["Total", money(total), "text-red-600"]]} />
              {expenses.length > 0 && <Button small variant="light" onClick={() => exportCsv(expenses)}>Export CSV</Button>}
            </div>
            {by_category.length > 1 && <HBars color="#f43f5e" items={by_category.map((c) => ({ label: c.category, value: c.total }))} />}
            {expenses.length === 0 ? <Empty title="No expenses found" /> : (
              <Table minWidth={680} head={["Date", "Category", "Description", "Reference", "Amount", ""]}>
                {expenses.map((x) => (
                  <tr key={x.expense_id}>
                    <td className="py-3 px-4 whitespace-nowrap">{fmtDate(x.expense_date)}</td>
                    <td className="py-3 px-4"><span className="bg-slate-100 text-slate-600 rounded-full px-2.5 py-0.5 text-[11px] font-semibold">{x.category}</span></td>
                    <td className="py-3 px-4">{x.description}</td>
                    <td className="py-3 px-4 text-xs text-slate-500">{x.reference || "—"}</td>
                    <td className="py-3 px-4 whitespace-nowrap font-semibold">{money(x.amount)}</td>
                    <td className="py-3 px-4"><div className="flex gap-1.5 justify-end"><Button small variant="tint" onClick={() => setForm(x)}>Edit</Button><Button small variant="danger" onClick={() => del(x)}>Delete</Button></div></td>
                  </tr>
                ))}
              </Table>
            )}
          </div>
        )}
      </Async>
      {form && <ExpenseForm expense={form === "new" ? null : form} onClose={() => setForm(null)} onDone={list.reload} />}
    </Card>
  );
}
