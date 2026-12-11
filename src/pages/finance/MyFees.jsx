import { api } from "../../utils/api";
import { useApp } from "../../context/AppContext";
import { PageHeader, Card, Async, useLoad } from "../../components/ui";
import { money } from "../../utils/money";
import { useChild, ChildPicker } from "../Portal";
import { AccountView } from "./parts";

// Parents (each linked child) and students: what is owed, what was paid, receipts.
export default function MyFees() {
  const { setChildId } = useApp();
  const { isParent, children, studentId } = useChild();
  const family = useLoad(() => (isParent ? api.get("finance/family") : Promise.resolve(null)), [isParent]);
  const ready = !isParent || Boolean(studentId);
  const account = useLoad(() => (ready ? api.get("finance/student", isParent ? { student_id: studentId } : {}) : Promise.resolve(null)), [studentId, isParent, ready]);

  return (
    <div className="space-y-5">
      <PageHeader title="Fees & Payments" subtitle="Invoices, payments, receipts and the balance still to pay (Algerian dinars, DA). Payments are made at the school administration." />
      {isParent && <ChildPicker children={children} value={studentId} onChange={setChildId} />}
      {isParent && family.data && family.data.children.length > 1 && (
        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">All my children</h3>
            <span className="text-xs text-slate-500">Total balance <b className="text-amber-600">{money(family.data.totals.balance)}</b>{family.data.totals.overdue > 0 && <> · overdue <b className="text-red-600">{money(family.data.totals.overdue)}</b></>}</span>
          </div>
          <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {family.data.children.map((c) => (
              <button key={c.student_id} onClick={() => setChildId(c.student_id)} className={`text-left rounded-2xl p-4 border transition ${studentId === c.student_id ? "border-brand-primary bg-brand-tint/40" : "border-slate-100 bg-slate-50 hover:bg-slate-100"}`}>
                <div className="font-semibold text-sm">{c.full_name}</div><div className="text-[11px] text-slate-400 mb-2">{c.class_name || "No class"}</div>
                <div className="text-xs flex justify-between"><span className="text-slate-500">Balance</span><b className={c.balance > 0 ? "text-amber-600" : "text-emerald-700"}>{money(c.balance)}</b></div>
                {c.overdue > 0 && <div className="text-xs flex justify-between"><span className="text-slate-500">Overdue</span><b className="text-red-600">{money(c.overdue)}</b></div>}
              </button>
            ))}
          </div>
        </Card>
      )}
      <Async state={account} empty={<Card><p className="text-sm text-slate-400">No student is linked to this account yet.</p></Card>}>
        {(d) => <AccountView data={d} />}
      </Async>
    </div>
  );
}
