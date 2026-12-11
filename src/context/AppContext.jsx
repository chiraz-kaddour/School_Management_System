import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../utils/api";
import { supabase } from "../utils/supabase";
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

  // restore = true when the person comes back with a saved session: reopen the page they were on.
  const startSession = useCallback((u, restore = false) => {
    setUser(u);
    const saved = restore ? localStorage.getItem(`wahiba_page_${u.user_id}`) : null;
    const allowed = NAV[u.role] || [];
    setPage(saved && allowed.includes(saved) ? saved : allowed[0] || "dashboard");
  }, []);

  // On start: if a session was saved in the browser, sign the person straight back in.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const { user } = await api.me();
          if (!cancelled) startSession(user, true);
          break;
        } catch (e) {
          if (e.status) break; // 401 etc.: not signed in (or expired), show the login screen
          // status 0 = could not reach the server (offline?). The session is still saved, so retry.
          if (attempt === 2) { if (!cancelled) notify("Cannot reach the server. Check your connection and reload the page.", "error"); break; }
          await new Promise((r) => setTimeout(r, 1200));
        }
      }
      if (!cancelled) setBooting(false);
    })();
    return () => { cancelled = true; };
  }, [startSession, notify]);

  // Remember the current page so a reload / reopening the site returns to it.
  useEffect(() => {
    if (user && page) localStorage.setItem(`wahiba_page_${user.user_id}`, page);
  }, [user, page]);

  // Logging out in another tab logs out this one too.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") { setUser(null); setChildId(null); }
    });
    return () => data.subscription.unsubscribe();
  }, []);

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
    const id = user?.user_id;
    try { await api.logout(); } catch { /* ignore */ }
    if (id) localStorage.removeItem(`wahiba_page_${id}`);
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
