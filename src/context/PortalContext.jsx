import { createContext, useContext, useState } from "react";
import { INITIAL_NOTIFICATIONS } from "../data/constants";

const PortalContext = createContext(null);

export function PortalProvider({ children }) {
  const [portalChildId, setPortalChildId] = useState("STU-001");
  const [portalPhoneEdit, setPortalPhoneEdit] = useState("+213 554 12 89 01");
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [newNotif, setNewNotif] = useState({
    type: "General Announcement",
    audience: "All Parents & Students",
    title: "",
    body: "",
  });
  const [notifTypesConfig, setNotifTypesConfig] = useState({
    "General Announcement": true,
    "Absence Alert": true,
    "Payment Reminder": true,
    "Upcoming Event": true,
  });

  const value = {
    portalChildId, setPortalChildId, portalPhoneEdit, setPortalPhoneEdit,
    notifications, setNotifications, newNotif, setNewNotif, notifTypesConfig, setNotifTypesConfig,
  };

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error("usePortal must be used inside <PortalProvider>");
  return ctx;
}
