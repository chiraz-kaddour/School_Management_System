import { useState } from "react";
import { useApp } from "../../context/AppContext";
import { api } from "../../utils/api";
import { Card, Field, Input, Select, Textarea, Button, Table, Modal, Empty } from "../../components/ui";
import { money } from "../../utils/money";

function FeeForm({ fee, onClose, onDone }) {
  const { run } = useApp();
  const [f, setF] = useState({ name: fee?.name || "", description: fee?.description || "", default_amount: fee ? String(fee.default_amount) : "", is_active: fee ? fee.is_active : true });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const body = { ...f, default_amount: f.default_amount === "" ? 0 : Number(f.default_amount) };
    const ok = await run(() => (fee ? api.put(`finance/fee-types/${fee.fee_type_id}`, body) : api.post("finance/fee-types", body)), fee ? "Fee type updated." : "Fee type created.");
    if (ok) { onDone(); onClose(); }
  };
  return (
    <Modal title={fee ? "Edit fee type" : "New fee type"} onClose={onClose}>
      <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Name *"><Input required value={f.name} onChange={set("name")} placeholder="e.g. Tuition - Term 1" /></Field>
        <Field label="Default amount (DA)" hint="Pre-filled when creating invoices."><Input type="number" min="0" step="0.01" value={f.default_amount} onChange={set("default_amount")} /></Field>
        <Field label="Description" className="sm:col-span-2"><Textarea rows={2} value={f.description} onChange={set("description")} /></Field>
        <Field label="Status"><Select value={f.is_active ? "1" : "0"} onChange={(e) => setF({ ...f, is_active: e.target.value === "1" })}><option value="1">Active</option><option value="0">Inactive (hidden from new invoices)</option></Select></Field>
        <div className="sm:col-span-2 flex justify-end gap-2"><Button variant="light" onClick={onClose}>Cancel</Button><Button type="submit">Save</Button></div>
      </form>
    </Modal>
  );
}

export default function FeeTypes({ feeTypes, reload }) {
  const { run } = useApp();
  const [form, setForm] = useState(null);
  const del = async (x) => {
    if (!window.confirm(`Delete the fee type “${x.name}”?`)) return;
    if (await run(() => api.del(`finance/fee-types/${x.fee_type_id}`), "Fee type deleted.")) reload();
  };
  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-2"><div><h3 className="font-semibold">Fee types</h3><p className="text-xs text-slate-400">The catalogue of what the school charges. Pick one when creating an invoice.</p></div><Button onClick={() => setForm("new")}>+ New fee type</Button></div>
      {feeTypes.length === 0 ? <Empty title="No fee types yet" text="Create your first fee type, for example “Tuition - Term 1”." /> : (
        <Table minWidth={560} head={["Name", "Default amount", "Invoices", "Status", ""]}>
          {feeTypes.map((x) => (
            <tr key={x.fee_type_id}>
              <td className="py-3 px-4"><div className="font-semibold">{x.name}</div>{x.description && <div className="text-[11px] text-slate-400">{x.description}</div>}</td>
              <td className="py-3 px-4 whitespace-nowrap">{money(x.default_amount)}</td>
              <td className="py-3 px-4">{x.invoice_count}</td>
              <td className="py-3 px-4"><span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${x.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{x.is_active ? "Active" : "Inactive"}</span></td>
              <td className="py-3 px-4"><div className="flex gap-1.5 justify-end"><Button small variant="tint" onClick={() => setForm(x)}>Edit</Button>{x.invoice_count === 0 && <Button small variant="danger" onClick={() => del(x)}>Delete</Button>}</div></td>
            </tr>
          ))}
        </Table>
      )}
      {form && <FeeForm fee={form === "new" ? null : form} onClose={() => setForm(null)} onDone={reload} />}
    </Card>
  );
}
