import { useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import Badge from "../components/Badge";
import { Card, PageHeader, Tabs, Field, Input, Select, Button, Table, Async, useLoad, Empty } from "../components/ui";
import { fmtDate } from "../utils/format";

function useCrud(path, reload, run) {
  return {
    create: async (body) => { const r = await run(() => api.post(path, body), "Saved."); if (r) reload(); return r; },
    update: async (id, body) => { const r = await run(() => api.put(`${path}/${id}`, body), "Saved."); if (r) reload(); return r; },
    remove: async (id, what) => {
      if (!window.confirm(`Delete ${what}? This cannot be undone.`)) return;
      const r = await run(() => api.del(`${path}/${id}`), "Deleted."); if (r) reload();
    },
  };
}

function ClassesTab() {
  const { run, loadMeta } = useApp();
  const list = useLoad(() => api.get("classes"), []);
  const empty = { class_name: "", grade_level: "", section: "", capacity: 30, room_number: "" };
  const [f, setF] = useState(empty);
  const [editId, setEditId] = useState(null);
  const done = () => { list.reload(); loadMeta(); };
  const crud = useCrud("classes", done, run);
  const submit = async (e) => {
    e.preventDefault();
    const r = editId ? await crud.update(editId, f) : await crud.create(f);
    if (r) { setF(empty); setEditId(null); }
  };
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="space-y-4">
      <Card>
        <form onSubmit={submit} className="grid grid-cols-2 md:grid-cols-6 gap-3 items-end">
          <Field label="Class name *" className="md:col-span-2"><Input required value={f.class_name} onChange={s("class_name")} placeholder="e.g. 2AM-B" /></Field>
          <Field label="Level"><Input value={f.grade_level} onChange={s("grade_level")} placeholder="2AM" /></Field>
          <Field label="Section"><Input value={f.section} onChange={s("section")} placeholder="B" /></Field>
          <Field label="Capacity"><Input type="number" min="1" value={f.capacity} onChange={s("capacity")} /></Field>
          <Field label="Room"><Input value={f.room_number} onChange={s("room_number")} placeholder="R102" /></Field>
          <div className="col-span-2 md:col-span-6 flex gap-2 justify-end">
            {editId && <Button variant="light" onClick={() => { setEditId(null); setF(empty); }}>Cancel edit</Button>}
            <Button type="submit">{editId ? "Save class" : "+ Create class"}</Button>
          </div>
        </form>
      </Card>
      <Card>
        <Async state={list}>
          {({ classes }) => classes.length === 0 ? <Empty title="No classes yet" /> : (
            <Table head={["Class", "Level", "Room", "Students", ""]}>
              {classes.map((c) => (
                <tr key={c.class_id}>
                  <td className="py-3 px-4 font-semibold">{c.class_name}</td><td className="py-3 px-4">{c.grade_level || "—"}{c.section ? ` · ${c.section}` : ""}</td>
                  <td className="py-3 px-4">{c.room_number || "—"}</td>
                  <td className="py-3 px-4">{c.student_count}{c.capacity ? ` / ${c.capacity}` : ""}</td>
                  <td className="py-3 px-4"><div className="flex gap-1.5 justify-end">
                    <Button small variant="soft" onClick={() => { setEditId(c.class_id); setF({ class_name: c.class_name, grade_level: c.grade_level || "", section: c.section || "", capacity: c.capacity || "", room_number: c.room_number || "" }); }}>Edit</Button>
                    <Button small variant="danger" onClick={() => crud.remove(c.class_id, `class ${c.class_name}`)}>Delete</Button>
                  </div></td>
                </tr>
              ))}
            </Table>
          )}
        </Async>
      </Card>
    </div>
  );
}

function SubjectsTab() {
  const { run, loadMeta } = useApp();
  const list = useLoad(() => api.get("subjects"), []);
  const empty = { subject_name: "", subject_code: "", description: "" };
  const [f, setF] = useState(empty);
  const [editId, setEditId] = useState(null);
  const crud = useCrud("subjects", () => { list.reload(); loadMeta(); }, run);
  const submit = async (e) => {
    e.preventDefault();
    const r = editId ? await crud.update(editId, f) : await crud.create(f);
    if (r) { setF(empty); setEditId(null); }
  };
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="space-y-4">
      <Card>
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <Field label="Subject name *"><Input required value={f.subject_name} onChange={s("subject_name")} placeholder="e.g. Philosophy" /></Field>
          <Field label="Code *" hint="Unique, e.g. PHI"><Input required value={f.subject_code} onChange={s("subject_code")} /></Field>
          <Field label="Description"><Input value={f.description} onChange={s("description")} /></Field>
          <div className="flex gap-2">
            {editId && <Button variant="light" onClick={() => { setEditId(null); setF(empty); }}>Cancel</Button>}
            <Button type="submit">{editId ? "Save" : "+ Add subject"}</Button>
          </div>
        </form>
      </Card>
      <Card>
        <Async state={list}>
          {({ subjects }) => subjects.length === 0 ? <Empty title="No subjects yet" /> : (
            <Table head={["Subject", "Code", "Description", ""]}>
              {subjects.map((x) => (
                <tr key={x.subject_id}><td className="py-3 px-4 font-semibold">{x.subject_name}</td><td className="py-3 px-4 font-mono text-xs">{x.subject_code}</td><td className="py-3 px-4 text-ink-secondary">{x.description || "—"}</td>
                  <td className="py-3 px-4"><div className="flex gap-1.5 justify-end">
                    <Button small variant="soft" onClick={() => { setEditId(x.subject_id); setF({ subject_name: x.subject_name, subject_code: x.subject_code, description: x.description || "" }); }}>Edit</Button>
                    <Button small variant="danger" onClick={() => crud.remove(x.subject_id, x.subject_name)}>Delete</Button>
                  </div></td></tr>
              ))}
            </Table>
          )}
        </Async>
      </Card>
    </div>
  );
}

function YearsTab() {
  const { run, loadMeta } = useApp();
  const list = useLoad(() => api.get("academic-years"), []);
  const empty = { year_name: "", start_date: "", end_date: "", status: "Planned" };
  const [f, setF] = useState(empty);
  const [editId, setEditId] = useState(null);
  const crud = useCrud("academic-years", () => { list.reload(); loadMeta(); }, run);
  const submit = async (e) => {
    e.preventDefault();
    const r = editId ? await crud.update(editId, f) : await crud.create(f);
    if (r) { setF(empty); setEditId(null); }
  };
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div className="space-y-4">
      <Card>
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <Field label="Year name *"><Input required value={f.year_name} onChange={s("year_name")} placeholder="2027-2028" /></Field>
          <Field label="Start *"><Input required type="date" value={f.start_date} onChange={s("start_date")} /></Field>
          <Field label="End *"><Input required type="date" value={f.end_date} onChange={s("end_date")} /></Field>
          <Field label="Status"><Select value={f.status} onChange={s("status")}><option>Planned</option><option>Active</option><option>Completed</option></Select></Field>
          <div className="flex gap-2">{editId && <Button variant="light" onClick={() => { setEditId(null); setF(empty); }}>Cancel</Button>}<Button type="submit">{editId ? "Save" : "+ Add year"}</Button></div>
        </form>
        <p className="text-xs text-slate-500 mt-3">Only one year can be Active. New students are enrolled in the Active year.</p>
      </Card>
      <Card>
        <Async state={list}>
          {({ academic_years }) => academic_years.length === 0 ? <Empty title="No academic years yet" text="Create one and set it to Active." /> : (
            <Table head={["Year", "Start", "End", "Status", ""]}>
              {academic_years.map((y) => (
                <tr key={y.academic_year_id}><td className="py-3 px-4 font-semibold">{y.year_name}</td><td className="py-3 px-4">{fmtDate(y.start_date)}</td><td className="py-3 px-4">{fmtDate(y.end_date)}</td><td className="py-3 px-4"><Badge status={y.status} /></td>
                  <td className="py-3 px-4 text-right"><Button small variant="soft" onClick={() => { setEditId(y.academic_year_id); setF({ year_name: y.year_name, start_date: y.start_date, end_date: y.end_date, status: y.status }); }}>Edit</Button></td></tr>
              ))}
            </Table>
          )}
        </Async>
      </Card>
    </div>
  );
}

export default function Academics() {
  const [tab, setTab] = useState("classes");
  return (
    <div className="space-y-5">
      <PageHeader title="Academic Structure" subtitle="Classes, subjects and academic years. Teacher assignments are on the Teachers page.">
        <Tabs value={tab} onChange={setTab} tabs={[["classes", "Classes"], ["subjects", "Subjects"], ["years", "Academic years"]]} />
      </PageHeader>
      {tab === "classes" && <ClassesTab />}
      {tab === "subjects" && <SubjectsTab />}
      {tab === "years" && <YearsTab />}
    </div>
  );
}
