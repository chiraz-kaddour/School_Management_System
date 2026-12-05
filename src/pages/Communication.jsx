import { useState } from "react";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import Badge from "../components/Badge";
import { Card, PageHeader, Tabs, Field, Input, Select, Textarea, Button, Async, useLoad, Empty } from "../components/ui";
import { fmtDateTime, toInputDateTime } from "../utils/format";

function Announcements() {
  const { meta, run } = useApp();
  const list = useLoad(() => api.get("announcements"), []);
  const empty = { title: "", content: "", priority: "Normal", audience: "All", class_id: "" };
  const [f, setF] = useState(empty);
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const publish = async (e) => {
    e.preventDefault();
    const r = await run(() => api.post("announcements", { ...f, class_id: f.audience === "Class" ? Number(f.class_id) : null }));
    if (r && r.message) { setF(empty); list.reload(); }
  };
  const remove = async (a) => {
    if (!window.confirm(`Delete "${a.title}"?`)) return;
    if (await run(() => api.del(`announcements/${a.announcement_id}`), "Announcement deleted.")) list.reload();
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <Card className="lg:col-span-5 self-start">
        <form onSubmit={publish} className="space-y-3">
          <h3 className="font-semibold">Publish an announcement</h3>
          <Field label="Send to"><Select value={f.audience} onChange={s("audience")}><option value="All">Everyone</option><option value="Teachers">All teachers</option><option value="Students">All students</option><option value="Parents">All parents</option><option value="Class">One class (students, parents, teachers)</option></Select></Field>
          {f.audience === "Class" && <Field label="Class"><Select required value={f.class_id} onChange={s("class_id")}><option value="">Choose…</option>{meta.classes.map((c) => <option key={c.class_id} value={c.class_id}>{c.class_name}</option>)}</Select></Field>}
          <Field label="Priority"><Select value={f.priority} onChange={s("priority")}><option>Low</option><option>Normal</option><option>High</option></Select></Field>
          <Field label="Title *"><Input required value={f.title} onChange={s("title")} /></Field>
          <Field label="Message *"><Textarea required rows={4} value={f.content} onChange={s("content")} /></Field>
          <Button type="submit" className="w-full">Publish &amp; notify</Button>
        </form>
      </Card>
      <Card className="lg:col-span-7 space-y-3">
        <h3 className="font-semibold">Published announcements</h3>
        <Async state={list}>
          {({ announcements }) => announcements.length === 0 ? <Empty title="Nothing published yet" /> : announcements.map((a) => (
            <div key={a.announcement_id} className="bg-slate-50 rounded-xl p-4 space-y-1">
              <div className="flex justify-between items-center gap-2"><span className="font-semibold text-sm">{a.title}</span><Badge status={a.priority} /></div>
              <p className="text-xs text-ink-secondary whitespace-pre-wrap">{a.content}</p>
              <div className="flex items-center justify-between pt-1"><span className="text-[11px] text-slate-400">{fmtDateTime(a.published_at)} · {a.recipient_count} recipient(s)</span><Button small variant="danger" onClick={() => remove(a)}>Delete</Button></div>
            </div>
          ))}
        </Async>
      </Card>
    </div>
  );
}

function Events() {
  const { run } = useApp();
  const list = useLoad(() => api.get("events"), []);
  const empty = { title: "", description: "", location: "", start_datetime: "", end_datetime: "", status: "Scheduled" };
  const [f, setF] = useState(empty);
  const [editId, setEditId] = useState(null);
  const s = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    const r = await run(() => (editId ? api.put(`events/${editId}`, f) : api.post("events", f)), "Event saved.");
    if (r) { setF(empty); setEditId(null); list.reload(); }
  };
  const remove = async (x) => {
    if (!window.confirm(`Delete "${x.title}"?`)) return;
    if (await run(() => api.del(`events/${x.event_id}`), "Event deleted.")) list.reload();
  };
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <Card className="lg:col-span-5 self-start">
        <form onSubmit={submit} className="space-y-3">
          <h3 className="font-semibold">{editId ? "Edit event" : "New event"}</h3>
          <Field label="Title *"><Input required value={f.title} onChange={s("title")} /></Field>
          <Field label="Location"><Input value={f.location} onChange={s("location")} /></Field>
          <div className="grid grid-cols-2 gap-2"><Field label="Starts *"><Input required type="datetime-local" value={f.start_datetime} onChange={s("start_datetime")} /></Field><Field label="Ends"><Input type="datetime-local" value={f.end_datetime} onChange={s("end_datetime")} /></Field></div>
          <Field label="Status"><Select value={f.status} onChange={s("status")}><option>Scheduled</option><option>Cancelled</option><option>Completed</option></Select></Field>
          <Field label="Description"><Textarea value={f.description} onChange={s("description")} /></Field>
          <div className="flex gap-2">{editId && <Button variant="light" onClick={() => { setEditId(null); setF(empty); }}>Cancel</Button>}<Button type="submit" className="flex-1">{editId ? "Save event" : "+ Add event"}</Button></div>
        </form>
      </Card>
      <Card className="lg:col-span-7 space-y-3">
        <h3 className="font-semibold">All events</h3>
        <Async state={list}>
          {({ events }) => events.length === 0 ? <Empty title="No events yet" /> : events.map((x) => (
            <div key={x.event_id} className="bg-slate-50 rounded-xl p-4 space-y-1">
              <div className="flex justify-between items-center gap-2"><span className="font-semibold text-sm">{x.title}</span><Badge status={x.status} /></div>
              <div className="text-xs text-ink-secondary">{fmtDateTime(x.start_datetime)}{x.end_datetime ? ` → ${fmtDateTime(x.end_datetime)}` : ""}{x.location ? ` · ${x.location}` : ""}</div>
              {x.description && <p className="text-xs text-slate-500">{x.description}</p>}
              <div className="flex gap-1.5 pt-1">
                <Button small variant="soft" onClick={() => { setEditId(x.event_id); setF({ title: x.title, description: x.description || "", location: x.location || "", start_datetime: toInputDateTime(x.start_datetime), end_datetime: toInputDateTime(x.end_datetime), status: x.status }); }}>Edit</Button>
                <Button small variant="danger" onClick={() => remove(x)}>Delete</Button>
              </div>
            </div>
          ))}
        </Async>
      </Card>
    </div>
  );
}

export default function Communication() {
  const [tab, setTab] = useState("announcements");
  return (
    <div className="space-y-5">
      <PageHeader title="Communication" subtitle="Announcements are delivered to each recipient's notification bell.">
        <Tabs value={tab} onChange={setTab} tabs={[["announcements", "Announcements"], ["events", "Events"]]} />
      </PageHeader>
      {tab === "announcements" ? <Announcements /> : <Events />}
    </div>
  );
}
