import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import BrandMark from "../components/BrandMark";
import { useApp } from "../context/AppContext";

export default function AuthScreen({ onLogin, schoolName }) {
  const { t, schoolConfig, setSchoolConfig } = useApp();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("director@wahiba-academy.dz");
  const [password, setPassword] = useState("Hello There!");
  const [showPass, setShowPass] = useState(false);
  const authRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".auth-top-pill",
        { y: -14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, ease: "power2.out", clearProps: "transform" }
      );
    }, authRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".auth-panel",
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.08, ease: "power3.out", clearProps: "transform" }
      );

      gsap.utils.toArray(".auth-stat-count").forEach((el) => {
        const target = parseFloat(el.dataset.target || "0");
        const suffix = el.dataset.suffix || "";
        const decimals = parseInt(el.dataset.decimals || "0", 10);
        const proxy = { val: 0 };
        gsap.to(proxy, {
          val: target,
          duration: 1.0,
          delay: 0.15,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = proxy.val.toFixed(decimals) + suffix;
          },
        });
      });
    }, authRef);
    return () => ctx.revert();
  }, [mode]);

  return (
    <div ref={authRef} className="min-h-screen p-6 md:p-10 flex flex-col items-center justify-center gap-7">
      <div className="auth-top-pill bg-white rounded-full px-5 py-2.5 shadow-pill flex items-center gap-6 flex-wrap justify-center">
        <div className="flex items-center gap-2.5">
          <BrandMark size={28} label={schoolName} />
          <span className="font-bold text-base tracking-tight text-ink-primary">{schoolName}</span>
        </div>
        <div className="hidden sm:flex items-center gap-5 text-sm font-medium text-ink-secondary">
          <button onClick={() => setMode("login")} className="hover:text-ink-primary">{t.auth.signIn}</button>
          <button onClick={() => setMode("forgot")} className="hover:text-ink-primary">{t.auth.forgot}</button>
          <button onClick={() => setMode("change")} className="hover:text-ink-primary">{t.auth.changePwd}</button>
        </div>
        <select
          value={schoolConfig.language}
          onChange={(e) => setSchoolConfig({ ...schoolConfig, language: e.target.value })}
          className="bg-slate-100 rounded-full px-3 py-1 text-xs font-semibold text-ink-primary focus:outline-none cursor-pointer"
        >
          <option value="Français">Français</option>
          <option value="English">English</option>
          <option value="العربية">العربية</option>
        </select>
      </div>

      {mode === "login" && (
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-7">
          <div className="auth-panel bg-white rounded-[28px] p-8 md:p-12 shadow-card flex flex-col justify-center gap-6">
            <BrandMark size={52} label={schoolName} />
            <div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary leading-tight">
                Manage{" "}
                <span className="bg-[#FFF033] px-2.5 py-0.5 rounded-lg inline-block">Wahiba Help</span>
                <br />
                Academy Portal
              </h1>
              <p className="text-ink-secondary text-sm md:text-base mt-3">
                {t.auth.subtitle}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-primary mb-1.5">{t.auth.email}</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-brand-primary focus:bg-white transition" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-primary mb-1.5">{t.auth.password}</label>
                <div className="relative">
                  <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm pr-16 focus:outline-none focus:border-brand-primary focus:bg-white transition" />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-brand-primary">
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-ink-secondary cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  Keep session active
                </label>
                <button onClick={() => setMode("forgot")} className="font-semibold text-brand-primary hover:underline">{t.auth.forgot}</button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button onClick={() => onLogin("Director")} className="bg-brand-primary hover:bg-brand-hover text-white font-semibold text-sm px-8 py-3 rounded-full transition shadow-sm">
                {t.auth.signIn}
              </button>
            </div>
          </div>

          <div className="auth-panel showcase-grad rounded-[28px] p-8 md:p-10 text-white flex flex-col justify-between gap-8 shadow-card">
            <div className="space-y-4">
              <span className="inline-block bg-white/15 border border-white/20 px-4 py-1.5 rounded-full text-xs font-semibold">
                {t.auth.yearBadge}
              </span>
              <h2 className="text-2xl md:text-3xl font-bold leading-snug">
                {schoolName}
              </h2>
              <p className="text-slate-200 text-sm leading-relaxed">
                {t.auth.desc}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[
                [480, "", 0, t.auth.studentsLbl],
                [95.4, "%", 1, t.auth.attendanceLbl],
                [36, "", 0, t.auth.teachersLbl],
              ].map(([target, suffix, decimals, lbl]) => (
                <div key={lbl} className="bg-white/10 border border-white/20 backdrop-blur rounded-2xl p-4">
                  <div
                    className="auth-stat-count text-xl md:text-2xl font-bold"
                    data-target={target}
                    data-suffix={suffix}
                    data-decimals={decimals}
                  >
                    {target}{suffix}
                  </div>
                  <div className="text-xs text-slate-200 mt-1">{lbl}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {["CEM & Lycée", "Smart Attendance", "Timetable", "DZD Finance", "Parent & Student Portal"].map((f) => (
                <span key={f} className="bg-white/15 border border-white/25 px-4 py-1.5 rounded-full text-xs font-semibold">{f}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {mode === "forgot" && (
        <div className="auth-panel bg-white rounded-[28px] p-10 shadow-card w-full max-w-md space-y-6">
          <BrandMark size={48} label={schoolName} />
          <div>
            <h2 className="text-2xl font-bold text-ink-primary">Reset your password</h2>
            <p className="text-sm text-ink-secondary mt-2">Enter your {schoolName} email to receive a secure reset token.</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-primary mb-1.5">Registered Email</label>
            <input type="email" defaultValue="director@wahiba-academy.dz" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" />
          </div>
          <button onClick={() => setMode("change")} className="w-full bg-brand-primary text-white font-semibold text-sm py-3 rounded-full hover:bg-brand-hover transition">Continue to Password Reset</button>
          <button onClick={() => setMode("login")} className="text-xs font-semibold text-ink-secondary hover:text-ink-primary">← Return to Sign in</button>
        </div>
      )}

      {mode === "change" && (
        <div className="auth-panel bg-white rounded-[28px] p-10 shadow-card w-full max-w-md space-y-5">
          <BrandMark size={48} label={schoolName} />
          <div>
            <h2 className="text-2xl font-bold text-ink-primary">Change / Set New Password</h2>
            <p className="text-sm text-ink-secondary mt-2">Choose a strong password with at least 8 characters.</p>
          </div>
          <div><label className="block text-xs font-semibold text-ink-primary mb-1.5">New Password</label><input type="password" defaultValue="••••••••••••" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" /></div>
          <div><label className="block text-xs font-semibold text-ink-primary mb-1.5">Confirm Password</label><input type="password" defaultValue="••••••••••••" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" /></div>
          <button onClick={() => setMode("login")} className="w-full bg-ink-primary text-white font-semibold text-sm py-3 rounded-full hover:opacity-90 transition">Save New Password</button>
          <button onClick={() => setMode("login")} className="text-xs font-semibold text-ink-secondary hover:text-ink-primary">← Return to Sign in</button>
        </div>
      )}
    </div>
  );
}

// --- MAIN APP ---
