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
