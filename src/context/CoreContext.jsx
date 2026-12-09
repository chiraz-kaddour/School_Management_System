import { createContext, useContext, useState, useEffect } from "react";
import {
  DEFAULT_MODULE_PERMISSIONS,
  NAV_ITEMS,
  ROLE_BACKGROUNDS,
  INITIAL_USERS,
  INITIAL_SESSIONS,
  INITIAL_AUDIT_LOG,
} from "../data/constants";
import { TRANSLATIONS } from "../data/translations";

const CoreContext = createContext(null);

export function CoreProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentRole, setCurrentRole] = useState("Director");
  const [activePage, setActivePage] = useState("dashboard");
  const [globalSearch, setGlobalSearch] = useState("");
  const [toast, setToast] = useState("");
  const [settingsTab, setSettingsTab] = useState("school");

  const [schoolConfig, setSchoolConfig] = useState({
    name: "Wahiba Help Academy",
    level: "CEM & Lycée (1AM–4AM, 1AS–3AS)",
    director: "Mme Wahiba",
    address: "Hydra, Algiers, Algeria",
    language: localStorage.getItem("edusight_lang") || "Français",
    logoColor: "#1D8BF8",
  });

  useEffect(() => {
    if (document.documentElement.dataset.theme) return;
    document.body.style.background = isAuthenticated
      ? (ROLE_BACKGROUNDS[currentRole] || ROLE_BACKGROUNDS.Director)
      : ROLE_BACKGROUNDS.Director;
  }, [currentRole, isAuthenticated]);

  useEffect(() => {
    localStorage.setItem("edusight_lang", schoolConfig.language);
    document.documentElement.dir = schoolConfig.language === "العربية" ? "rtl" : "ltr";
    document.documentElement.lang =
      schoolConfig.language === "Français" ? "fr" : schoolConfig.language === "العربية" ? "ar" : "en";
  }, [schoolConfig.language]);

  const t = TRANSLATIONS[schoolConfig.language] || TRANSLATIONS.English;

  const [users, setUsers] = useState(INITIAL_USERS);
  const [modulePermissions, setModulePermissions] = useState(DEFAULT_MODULE_PERMISSIONS);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);
  const [auditLog, setAuditLog] = useState(INITIAL_AUDIT_LOG);
  const [userTab, setUserTab] = useState("accounts");
  const [newUser, setNewUser] = useState({ name: "", email: "", role: "Teacher", phone: "" });

  const logAction = (action, module) => {
    const entry = {
      id: `LOG-${400 + auditLog.length + 1}`,
      actor: currentRole,
      action,
      module,
      time: "Just now",
    };
    setAuditLog((prev) => [entry, ...prev]);
  };

  const notifyToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const allowedModules = modulePermissions[currentRole] || ["dashboard"];
  const visibleNavItems = NAV_ITEMS.filter((n) => allowedModules.includes(n.id));

  const switchRole = (role) => {
    setCurrentRole(role);
    const allowed = modulePermissions[role] || ["dashboard"];
    if (!allowed.includes(activePage)) {
      setActivePage(allowed[0]);
    }
    notifyToast(`Switched active role to ${role}`);
  };

  const value = {
    isAuthenticated, setIsAuthenticated, currentRole, setCurrentRole, activePage, setActivePage,
    globalSearch, setGlobalSearch, toast, setToast, schoolConfig, setSchoolConfig, settingsTab, setSettingsTab,
    users, setUsers, modulePermissions, setModulePermissions, sessions, setSessions, auditLog, setAuditLog,
    userTab, setUserTab, newUser, setNewUser, logAction, notifyToast, allowedModules, visibleNavItems,
    switchRole, t,
  };

  return <CoreContext.Provider value={value}>{children}</CoreContext.Provider>;
}

export function useCore() {
  const ctx = useContext(CoreContext);
  if (!ctx) throw new Error("useCore must be used inside <CoreProvider>");
  return ctx;
}
