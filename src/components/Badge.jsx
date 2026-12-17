export default function Badge({ status }) {
  const styles = {
    Active: "bg-emerald-50 text-emerald-700",
    Paid: "bg-emerald-50 text-emerald-700",
    Present: "bg-emerald-50 text-emerald-700",
    Pending: "bg-amber-50 text-amber-700",
    "Overdue Fee": "bg-red-50 text-red-700",
    Overdue: "bg-red-50 text-red-700",
    Absent: "bg-red-50 text-red-700",
    Refunded: "bg-purple-50 text-purple-700",
    Archived: "bg-slate-100 text-slate-600",
    Inactive: "bg-slate-100 text-slate-600",
    "General Announcement": "bg-blue-50 text-brand-primary",
    "Annonce générale": "bg-blue-50 text-brand-primary",
    "Absence Alert": "bg-red-50 text-red-700",
    "Alerte d'absence": "bg-red-50 text-red-700",
    "Alerte d’absence": "bg-red-50 text-red-700",
    "Payment Reminder": "bg-amber-50 text-amber-700",
    "Rappel de paiement": "bg-amber-50 text-amber-700",
    "Upcoming Event": "bg-emerald-50 text-emerald-700",
    "Événement à venir": "bg-emerald-50 text-emerald-700",
  };
  const labels = {
    Active: "Actif",
    Paid: "Payé",
    Present: "Présent",
    Pending: "En attente",
    "Overdue Fee": "Frais impayés",
    Overdue: "En retard",
    Absent: "Absent",
    Refunded: "Remboursé",
    Archived: "Archivé",
    Inactive: "Inactif",
    "General Announcement": "Annonce générale",
    "Absence Alert": "Alerte d’absence",
    "Payment Reminder": "Rappel de paiement",
    "Upcoming Event": "Événement à venir",
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center ${styles[status] || "bg-slate-100 text-slate-600"}`}>
      {labels[status] || status}
    </span>
  );
}
