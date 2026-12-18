export const formatDZD = (n) => `${Number(n).toLocaleString('en-US')} DZD`;

const DAY_LABELS_FR = {
  Sunday: "Dimanche",
  Monday: "Lundi",
  Tuesday: "Mardi",
  Wednesday: "Mercredi",
  Thursday: "Jeudi",
  Friday: "Vendredi",
  Saturday: "Samedi",
};

export const formatDayFr = (day) => DAY_LABELS_FR[day] || day;

export const fmtDateTime = (v) => (v ? new Date(v).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "—");
export const toInputDateTime = (v) => (v ? new Date(v).toISOString().slice(0, 16) : "");
export const num = (v, fallback = 0) => (Number.isFinite(Number(v)) ? Number(v) : fallback);
export const fmtDate = (v) => (v ? new Date(v).toLocaleDateString("fr-FR") : "—");
export const todayISO = () => new Date().toISOString().slice(0, 10);
