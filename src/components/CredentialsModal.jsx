import { Modal, Button } from "./ui";
import { useApp } from "../context/AppContext";
import { SCHOOL_NAME } from "../data/constants";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Shown once after the admin registers someone or resets a password.
export default function CredentialsModal() {
  const { credentials: c, setCredentials, notify } = useApp();
  if (!c) return null;

  const text = `${SCHOOL_NAME}\nName: ${c.full_name}\nRole: ${c.role}\nLogin code: ${c.login_code}\nE-mail: ${c.email}\nTemporary password: ${c.temporary_password}\n(You will be asked to choose a new password at your first login.)`;

  const copy = async () => {
    try { await navigator.clipboard.writeText(text); notify("Login details copied."); }
    catch { notify("Could not copy automatically. Select the text and copy it.", "error"); }
  };
  const print = () => {
    const w = window.open("", "_blank", "width=480,height=620");
    if (!w) return notify("Allow pop-ups to print the slip.", "error");
    w.document.write(`<html><head><title>Login details</title></head><body style="font-family:Arial,sans-serif;padding:28px">
      <h2 style="margin:0 0 4px">${esc(SCHOOL_NAME)}</h2><p style="color:#555;margin:0 0 18px">Account login details</p>
      <table style="font-size:15px;line-height:2">
      <tr><td><b>Name</b></td><td>${esc(c.full_name)}</td></tr><tr><td><b>Role</b></td><td>${esc(c.role)}</td></tr>
      <tr><td><b>Login code</b></td><td style="font-family:monospace;font-size:18px">${esc(c.login_code)}</td></tr>
      <tr><td><b>E-mail</b></td><td>${esc(c.email)}</td></tr>
      <tr><td><b>Temporary password</b></td><td style="font-family:monospace;font-size:18px">${esc(c.temporary_password)}</td></tr></table>
      <p style="color:#555;font-size:13px">Sign in with the login code (or e-mail) and this password. You will be asked to choose a new password.</p>
      </body></html>`);
    w.document.close(); w.focus(); w.print();
  };

  const Row = ({ label, value, mono }) => (
    <div className="flex justify-between gap-4 py-2.5 border-t border-slate-100 text-sm">
      <span className="text-slate-400">{label}</span>
      <b className={`text-right break-all select-all ${mono ? "font-mono text-base text-ink-primary" : "text-slate-700"}`}>{value}</b>
    </div>
  );

  return (
    <Modal title="Account created — give these details to the user" onClose={() => setCredentials(null)}>
      <div className="bg-amber-50 text-amber-800 rounded-xl px-4 py-3 text-xs font-semibold mb-3">
        The temporary password is shown only now and is not stored in readable form. Copy or print it before closing. If it is lost, use “Reset password”.
      </div>
      <Row label="Name" value={c.full_name} />
      <Row label="Role" value={c.role} />
      <Row label="Login code" value={c.login_code} mono />
      <Row label="E-mail" value={c.email} />
      <Row label="Temporary password" value={c.temporary_password} mono />
      <div className="flex justify-end gap-2 pt-4">
        <Button variant="light" onClick={print}>Print slip</Button>
        <Button variant="tint" onClick={copy}>Copy details</Button>
        <Button onClick={() => setCredentials(null)}>Done</Button>
      </div>
    </Modal>
  );
}
