import { useState } from "react";
import BrandMark from "../components/BrandMark";
import { useApp } from "../context/AppContext";
import { SCHOOL_NAME } from "../data/constants";

export default function AuthScreen() {
  const { t, lang, setLang, login } = useApp();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [forgot, setForgot] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError("");
    try { await login(identifier.trim(), password); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <div className="min-h-screen p-6 md:p-10 flex flex-col items-center justify-center gap-7">
      <div className="bg-white rounded-full px-5 py-2.5 shadow-pill flex items-center gap-6 flex-wrap justify-center">
        <div className="flex items-center gap-2.5">
          <BrandMark size={28} label={SCHOOL_NAME} />
          <span className="font-bold text-base tracking-tight text-ink-primary">{SCHOOL_NAME}</span>
        </div>
        <select value={lang} onChange={(e) => setLang(e.target.value)} aria-label="Language" className="bg-slate-100 rounded-full px-3 py-1 text-xs font-semibold text-ink-primary focus:outline-none cursor-pointer">
          <option value="Français">Français</option>
          <option value="English">English</option>
          <option value="العربية">العربية</option>
        </select>
      </div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-7">
        <form onSubmit={submit} className="bg-white rounded-[28px] p-8 md:p-12 shadow-card flex flex-col justify-center gap-6">
          <BrandMark size={52} label={SCHOOL_NAME} />
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary leading-tight">
              <span className="bg-[#FFF033] px-2.5 py-0.5 rounded-lg inline-block">Wahiba Help</span><br />Academy Portal
            </h1>
            <p className="text-ink-secondary text-sm md:text-base mt-3">{t.auth.subtitle}</p>
          </div>
          <div className="space-y-4">
            <div>
              <label htmlFor="identifier" className="block text-xs font-semibold text-ink-primary mb-1.5">{t.auth.identifier}</label>
              <input id="identifier" autoComplete="username" required value={identifier} onChange={(e) => setIdentifier(e.target.value)} placeholder="e.g. STU-2026-0001" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-primary focus:bg-white transition" />
            </div>
            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-ink-primary mb-1.5">{t.auth.password}</label>
              <div className="relative">
                <input id="password" autoComplete="current-password" required type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm pr-16 focus:outline-none focus:border-brand-primary focus:bg-white transition" />
                <button type="button" onClick={() => setShow(!show)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand-primary">{show ? "Hide" : "Show"}</button>
              </div>
            </div>
            {error && <div role="alert" className="bg-red-50 text-red-700 rounded-xl px-4 py-2.5 text-xs font-semibold">{error}</div>}
            <button type="button" onClick={() => setForgot(!forgot)} className="text-xs font-semibold text-brand-primary hover:underline">{t.auth.forgot}</button>
            {forgot && <p className="bg-blue-50 text-slate-700 rounded-xl px-4 py-3 text-xs">{t.auth.forgotText}</p>}
          </div>
          <div>
            <button type="submit" disabled={busy} className="bg-brand-primary hover:bg-brand-hover disabled:opacity-60 text-white font-semibold text-sm px-8 py-3 rounded-full transition shadow-sm">{busy ? "…" : t.auth.signIn}</button>
          </div>
        </form>

        <div className="showcase-grad rounded-[28px] p-8 md:p-10 text-white flex flex-col justify-between gap-8 shadow-card">
          <div className="space-y-4">
            <span className="inline-block bg-white/15 border border-white/20 px-4 py-1.5 rounded-full text-xs font-semibold">CEM & Lycée</span>
            <h2 className="text-2xl md:text-3xl font-bold leading-snug">{SCHOOL_NAME}</h2>
            <p className="text-slate-200 text-sm leading-relaxed">
              Your login code and temporary password are given to you by the school administration when you are registered.
              Parents see their children, teachers manage their classes, and the administration runs the whole school.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {["Timetables", "Attendance", "Exams & results", "Homework", "Announcements"].map((f) => (
              <span key={f} className="bg-white/15 border border-white/25 px-4 py-1.5 rounded-full text-xs font-semibold">{f}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
