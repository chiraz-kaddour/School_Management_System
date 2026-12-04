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
    "Absence Alert": "bg-red-50 text-red-700",
    "Payment Reminder": "bg-amber-50 text-amber-700",
    "Upcoming Event": "bg-emerald-50 text-emerald-700",
  };
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center ${styles[status] || "bg-slate-100 text-slate-600"}`}>
      {status}
    </span>
  );
}
