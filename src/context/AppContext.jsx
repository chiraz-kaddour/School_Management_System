import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../utils/api";
import { NAV, ROLE_BACKGROUNDS } from "../data/constants";
import { TRANSLATIONS } from "../data/translations";

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [booting, setBooting] = useState(true);
  const [page, setPage] = useState("dashboard");
  const [toast, setToast] = useState(null);
  const [credentials, setCredentials] = useState(null); // one-time login details after registration
  const [meta, setMeta] = useState({ classes: [], subjects: [], academic_years: [], teachers: [] });
  const [childId, setChildId] = useState(null); // selected child in the parent portal
  const [lang, setLang] = useState(localStorage.getItem("wahiba_lang") || "English");

  const t = TRANSLATIONS[lang] || TRANSLATIONS.English;

  useEffect(() => {
    localStorage.setItem("wahiba_lang", lang);
    document.documentElement.dir = lang === "العربية" ? "rtl" : "ltr";
    document.documentElement.lang = lang === "Français" ? "fr" : lang === "العربية" ? "ar" : "en";
  }, [lang]);

  useEffect(() => {
    document.body.style.background = ROLE_BACKGROUNDS[user?.role] || ROLE_BACKGROUNDS.Admin;
  }, [user?.role]);

  const notify = useCallback((message, kind = "ok") => {
    setToast({ message, kind });
    setTimeout(() => setToast(null), kind === "error" ? 5200 : 3200);
  }, []);

  // Run an API action; show an error toast on failure, a success toast when okMsg is given.
  const run = useCallback(async (fn, okMsg) => {
    try {
      const result = await fn();
      if (okMsg) notify(okMsg);
      return result === undefined ? true : result;
    } catch (e) {
      if (e.code === "PASSWORD_CHANGE_REQUIRED") setUser((u) => (u ? { ...u, must_change_password: true } : u));
      notify(e.message, "error");
      return undefined;
    }
  }, [notify]);

  const startSession = useCallback((u) => {
    setUser(u);
    setPage(NAV[u.role]?.[0] || "dashboard");
  }, []);

  useEffect(() => {
    api.me().then(({ user }) => startSession(user)).catch(() => {}).finally(() => setBooting(false));
  }, [startSession]);

  useEffect(() => {
    const expired = () => { setUser(null); notify("Your session has ended. Please sign in again.", "error"); };
    window.addEventListener("auth-expired", expired);
    return () => window.removeEventListener("auth-expired", expired);
  }, [notify]);

  const loadMeta = useCallback(async () => {
    try { setMeta(await api.get("meta")); } catch { /* pages show their own errors */ }
  }, []);

  useEffect(() => {
    if (user && (user.role === "Admin" || user.role === "Teacher") && !user.must_change_password) loadMeta();
  }, [user?.user_id, user?.role, user?.must_change_password, loadMeta]); // eslint-disable-line

  const login = async (identifier, password) => {
    const { user } = await api.login(identifier, password);
    startSession(user);
  };
  const logout = async () => {
    try { await api.logout(); } catch { /* ignore */ }
    setUser(null); setChildId(null);
  };

  const allowedPages = user ? NAV[user.role] || [] : [];
  const go = (p) => setPage(allowedPages.includes(p) ? p : allowedPages[0]);
  const currentPage = allowedPages.includes(page) ? page : allowedPages[0];

  const value = useMemo(() => ({
    user, setUser, booting, page: currentPage, go, allowedPages, toast, notify, run, credentials, setCredentials,
    meta, loadMeta, childId, setChildId, lang, setLang, t, login, logout,
  }), [user, booting, currentPage, toast, credentials, meta, childId, lang]); // eslint-disable-line

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}
