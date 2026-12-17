import { useState } from "react";
import BrandMark from "../components/BrandMark";
import { Field, Input, Button, Modal } from "../components/ui";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import { SCHOOL_NAME } from "../data/constants";

export function ChangePasswordForm({ forced, onDone }) {
  const { setUser, notify, logout } = useApp();
  const [f, setF] = useState({ current: "", next: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (f.next !== f.confirm) return setError("The two new passwords do not match.");
    setBusy(true);
    try {
      const { user } = await api.post("auth/change-password", { current_password: f.current, new_password: f.next });
      setUser(user);
      notify("Password updated.");
      onDone && onDone();
    } catch (err) { setError(err.message); }
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {forced && <p className="text-sm text-slate-600">For your security, replace the temporary password you received from the school with your own.</p>}
      <Field label={forced ? "Temporary password" : "Current password"}><Input type="password" required autoComplete="current-password" value={f.current} onChange={set("current")} /></Field>
      <Field label="New password" hint="At least 8 characters, with a letter and a number."><Input type="password" required autoComplete="new-password" value={f.next} onChange={set("next")} /></Field>
      <Field label="Confirm new password"><Input type="password" required autoComplete="new-password" value={f.confirm} onChange={set("confirm")} /></Field>
      {error && <div role="alert" className="bg-red-50 text-red-700 rounded-xl px-4 py-2.5 text-xs font-semibold">{error}</div>}
      <div className="flex gap-2 justify-end">
        {forced && <Button type="button" variant="light" onClick={logout}>Sign out</Button>}
        <Button type="submit" disabled={busy}>Save new password</Button>
      </div>
    </form>
  );
}

export function ChangePasswordModal({ onClose }) {
  return <Modal title="Change password" onClose={onClose}><ChangePasswordForm onDone={onClose} /></Modal>;
}

export default function ChangePassword({ forced }) {
  return (
    <div className="min-h-screen p-6 flex items-center justify-center">
      <div className="bg-white rounded-[28px] p-8 md:p-10 shadow-card w-full max-w-md space-y-5">
        <BrandMark size={48} label={SCHOOL_NAME} />
        <h1 className="text-2xl font-bold text-ink-primary">Choose your password</h1>
        <ChangePasswordForm forced={forced} />
      </div>
    </div>
  );
}
