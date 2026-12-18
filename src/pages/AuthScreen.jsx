import { useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { GraduationCap, BookOpen, Calculator, Atom, Compass, Award, PenTool, Check, Eye, EyeOff } from "lucide-react";
import BrandMark from "../components/BrandMark";
import { useApp } from "../context/AppContext";
import { api } from "../utils/api";
import { supabase } from "../utils/supabase";

export default function AuthScreen({ onLogin, schoolName }) {
  const { t, schoolConfig, setSchoolConfig, setUser, notifyToast } = useApp();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginSuccess, setLoginSuccess] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") {
        setMode("change");
      }
    });
    return () => subscription?.unsubscribe();
  }, []);
  const authRef = useRef(null);

  const handleSignIn = async () => {
    if (isLoggingIn) return;
    if (!email.trim() || !password) {
      notifyToast("Veuillez saisir votre email et mot de passe.");
      return;
    }
    setIsLoggingIn(true);
    try {
      const { user } = await api.login(email.trim(), password);
      setLoginSuccess(true);
      setUser(user);
      setTimeout(() => onLogin(user?.role || "Director"), 900);
    } catch (err) {
      notifyToast(err?.message || "Email ou mot de passe incorrect.");
    } finally {
      setIsLoggingIn(false);
    }
  };
  const navPillRef = useRef(null);
  const [tabIndicatorStyle, setTabIndicatorStyle] = useState({ opacity: 0 });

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

      gsap.utils.toArray(".auth-float-icon").forEach((el, i) => {
        gsap.to(el, {
          y: i % 2 === 0 ? -14 : 14,
          x: i % 3 === 0 ? 8 : -8,
          rotation: i % 2 === 0 ? 8 : -8,
          duration: 3.5 + (i % 3) * 0.8,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: i * 0.25,
        });
      });
    }, authRef);
    return () => ctx.revert();
  }, [mode]);

  useLayoutEffect(() => {
    const updateTabIndicator = () => {
      const container = navPillRef.current;
      if (!container) return;
      const activeEl = container.querySelector('[data-active="true"]');
      if (!activeEl) {
        setTabIndicatorStyle({ opacity: 0 });
        return;
      }
      setTabIndicatorStyle({
        opacity: 1,
        width: `${activeEl.offsetWidth}px`,
        height: `${activeEl.offsetHeight}px`,
        transform: `translate3d(${activeEl.offsetLeft}px, ${activeEl.offsetTop}px, 0)`,
      });
    };

    updateTabIndicator();
    window.addEventListener("resize", updateTabIndicator);
    return () => window.removeEventListener("resize", updateTabIndicator);
  }, [mode, t]);

  return (
    <div ref={authRef} className="min-h-screen lg:h-dvh lg:min-h-0 lg:overflow-hidden p-5 md:p-8 lg:pt-3 lg:pb-5 lg:px-5 flex flex-col items-center justify-start gap-4 lg:gap-3.5">
      <div className="auth-top-pill bg-white rounded-full px-5 py-2.5 shadow-pill flex items-center gap-6 flex-wrap justify-center">
        <div className="flex items-center gap-2.5">
          <BrandMark size={28} label={schoolName} />
          <span className="font-bold text-base tracking-tight text-ink-primary">{schoolName}</span>
        </div>
        <div ref={navPillRef} className="relative hidden sm:flex items-center gap-1 text-sm font-medium text-ink-secondary bg-slate-100/80 p-1 rounded-full">
          <div
            aria-hidden="true"
            style={tabIndicatorStyle}
            className="absolute top-0 left-0 bg-ink-primary rounded-full shadow-sm pointer-events-none transition-all duration-300 ease-[cubic-bezier(0.34,1.25,0.64,1)] z-0"
          />
          {[
            { id: "login", label: t.auth.signIn },
            { id: "forgot", label: t.auth.forgot },
            { id: "change", label: t.auth.changePwd },
          ].map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                data-active={active ? "true" : "false"}
                onClick={() => setMode(tab.id)}
                className={`relative z-10 px-3.5 py-1.5 rounded-full transition-colors duration-200 ${
                  active ? "text-white font-semibold" : "hover:text-ink-primary"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {mode === "login" && (
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-7 lg:gap-5 lg:flex-1 lg:min-h-0">
          <div className="auth-panel bg-white rounded-[28px] p-8 md:p-12 shadow-card flex flex-col justify-center gap-6">
            <BrandMark size={52} label={schoolName} />
            <div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-ink-primary leading-tight">
                {t.auth.managePrefix}{" "}
                <span className="bg-[#FFF033] px-2.5 py-0.5 rounded-lg inline-block">{schoolName}</span>
                {t.auth.portalSuffix ? (
                  <>
                    <br />
                    {t.auth.portalSuffix}
                  </>
                ) : null}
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
                  <button type="button" onClick={() => setShowPass(!showPass)} aria-label={showPass ? t.auth.hide : t.auth.show} style={{ transform: "translateY(-50%)" }} className="absolute right-4 top-1/2 text-ink-secondary hover:text-brand-primary">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs">
                <label className="flex items-center gap-2 text-ink-secondary cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded text-brand-primary" />
                  {t.auth.keepSession}
                </label>
                <button onClick={() => setMode("forgot")} className="font-semibold text-brand-primary hover:underline">{t.auth.forgot}</button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={handleSignIn}
                disabled={isLoggingIn}
                className={`overflow-hidden text-white font-semibold text-sm px-8 py-3 rounded-full transition-all duration-300 shadow-sm flex items-center gap-2 ${
                  loginSuccess
                    ? "bg-green-600 animate-pulse-confirm"
                    : "bg-brand-primary hover:bg-brand-hover disabled:opacity-70"
                }`}
              >
                {loginSuccess && <Check className="w-4 h-4 stroke-[2.5] animate-elastic" />}
                <span className={loginSuccess ? "inline-block animate-roll-up" : "inline-block"}>
                  {t.auth.signIn}
                </span>
              </button>
            </div>
          </div>

          <div className="auth-panel relative overflow-hidden rounded-[28px] p-8 md:p-10 text-white flex flex-col justify-between gap-8 shadow-card">
            <img
              src="/showcase-bg.jpg"
              alt=""
              className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center scale-[1.04]"
            />
            {/* Dark overlay for text readability */}
            <div className="pointer-events-none absolute inset-0 bg-slate-950/70" />
            {/* Animated study-themed background */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-sky-400/20 blur-3xl" />
              <div className="absolute -bottom-20 -left-16 w-72 h-72 rounded-full bg-indigo-400/20 blur-3xl" />
              <GraduationCap className="auth-float-icon absolute top-8 right-10 w-16 h-16 text-white/20" strokeWidth={1.5} />
              <BookOpen className="auth-float-icon absolute top-[42%] right-[28%] w-11 h-11 text-white/20" strokeWidth={1.5} />
              <Atom className="auth-float-icon absolute bottom-28 right-12 w-14 h-14 text-white/20" strokeWidth={1.5} />
              <Calculator className="auth-float-icon absolute bottom-12 right-36 w-10 h-10 text-white/20" strokeWidth={1.5} />
              <Compass className="auth-float-icon absolute top-1/2 left-8 w-12 h-12 text-white/20" strokeWidth={1.5} />
              <Award className="auth-float-icon absolute bottom-20 left-14 w-10 h-10 text-white/20" strokeWidth={1.5} />
              <PenTool className="auth-float-icon absolute top-16 left-1/2 w-9 h-9 text-white/20" strokeWidth={1.5} />
            </div>
            <div className="relative z-10 space-y-4">
              <span className="inline-block bg-white/15 border border-white/20 px-4 py-1.5 rounded-full text-xs font-semibold">
                {t.auth.yearBadge}
              </span>
              <h2 className="text-2xl md:text-3xl font-bold leading-snug">
                {schoolName}
              </h2>
              <p className="text-white/85 text-sm leading-relaxed">
                {t.auth.welcomePrefix} {schoolName}. {t.auth.welcomeBody}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="flex items-center gap-2 bg-white/15 border border-white/20 rounded-2xl px-3.5 py-2 text-xs font-medium">
                  <GraduationCap className="w-4 h-4 text-sky-200" />
                  <span>CEM (1AM – 4AM)</span>
                </div>
                <div className="flex items-center gap-2 bg-white/15 border border-white/20 rounded-2xl px-3.5 py-2 text-xs font-medium">
                  <BookOpen className="w-4 h-4 text-indigo-200" />
                  <span>Lycée (1AS – 3AS)</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-3 md:translate-y-8">
              {[
                [t.auth.card1Title, t.auth.card1Sub],
                [t.auth.card2Title, t.auth.card2Sub],
                [t.auth.card3Title, t.auth.card3Sub],
              ].map(([title, sub]) => (
                <div key={title} className="bg-white/10 border border-white/20 backdrop-blur rounded-2xl p-4">
                  <div className="text-sm font-bold text-white">{title}</div>
                  <div className="text-xs text-slate-200 mt-1">{sub}</div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2.5">
              {(t.auth.chips || []).map((f) => (
                <span key={f} className="bg-white/15 border border-white/25 px-4 py-1.5 rounded-full text-xs font-semibold">{f}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {mode === "forgot" && (
        <div className="auth-panel my-auto bg-white rounded-[28px] p-10 shadow-card w-full max-w-md space-y-6">
          <BrandMark size={48} label={schoolName} />
          <div>
            <h2 className="text-2xl font-bold text-ink-primary">{t.auth.forgotTitle}</h2>
            <p className="text-sm text-ink-secondary mt-2">{t.auth.forgotDesc}</p>
          </div>
          <div>
            <label className="block text-xs font-semibold text-ink-primary mb-1.5">{t.auth.registeredEmail}</label>
            <input type="email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" />
          </div>
          <button
            disabled={authBusy}
            onClick={async () => {
              if (!resetEmail.trim()) {
                notifyToast("Veuillez saisir votre email.");
                return;
              }
              setAuthBusy(true);
              try {
                const { error } = await supabase.auth.resetPasswordForEmail(resetEmail.trim(), {
                  redirectTo: window.location.origin,
                });
                if (error) throw error;
                notifyToast("Email de réinitialisation envoyé. Vérifiez votre boîte mail.");
                setMode("login");
              } catch (err) {
                notifyToast(err?.message || "Impossible d'envoyer l'email de réinitialisation.");
              } finally {
                setAuthBusy(false);
              }
            }}
            className="w-full bg-brand-primary text-white font-semibold text-sm py-3 rounded-full hover:bg-brand-hover transition disabled:opacity-60"
          >
            {t.auth.continueReset}
          </button>
          <button onClick={() => setMode("login")} className="text-xs font-semibold text-ink-secondary hover:text-ink-primary">{t.auth.returnSignIn}</button>
        </div>
      )}

      {mode === "change" && (
        <div className="auth-panel my-auto bg-white rounded-[28px] p-10 shadow-card w-full max-w-md space-y-5">
          <BrandMark size={48} label={schoolName} />
          <div>
            <h2 className="text-2xl font-bold text-ink-primary">{t.auth.changeTitle}</h2>
            <p className="text-sm text-ink-secondary mt-2">{t.auth.changeDesc}</p>
          </div>
          <div><label className="block text-xs font-semibold text-ink-primary mb-1.5">{t.auth.newPassword}</label><input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" /></div>
          <div><label className="block text-xs font-semibold text-ink-primary mb-1.5">{t.auth.confirmPassword}</label><input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm" /></div>
          <button
            disabled={authBusy}
            onClick={async () => {
              if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(newPassword)) {
                notifyToast("Le mot de passe doit contenir au moins 8 caractères, une lettre et un chiffre.");
                return;
              }
              if (newPassword !== confirmPassword) {
                notifyToast("Les mots de passe ne correspondent pas.");
                return;
              }
              setAuthBusy(true);
              try {
                const { error } = await supabase.auth.updateUser({ password: newPassword });
                if (error) throw error;
                if (window.location.hash.includes("type=recovery")) {
                  window.history.replaceState(null, "", window.location.pathname);
                }
                notifyToast("Mot de passe mis à jour avec succès.");
                setNewPassword("");
                setConfirmPassword("");
                setMode("login");
              } catch (err) {
                notifyToast(err?.message || "Impossible de mettre à jour le mot de passe.");
              } finally {
                setAuthBusy(false);
              }
            }}
            className="w-full bg-ink-primary text-white font-semibold text-sm py-3 rounded-full hover:opacity-90 transition disabled:opacity-60"
          >
            {t.auth.savePassword}
          </button>
          <button onClick={() => setMode("login")} className="text-xs font-semibold text-ink-secondary hover:text-ink-primary">{t.auth.returnSignIn}</button>
        </div>
      )}
    </div>
  );
}

// --- MAIN APP ---
