const GREEN = "bg-emerald-50 text-emerald-700";
const RED = "bg-red-50 text-red-700";
const AMBER = "bg-amber-50 text-amber-700";
const SLATE = "bg-slate-100 text-slate-600";
const BLUE = "bg-blue-50 text-brand-primary";
const styles = {
  Active: GREEN, Present: GREEN, Published: GREEN, Graded: GREEN, Scheduled: GREEN, Submitted: BLUE,
  Absent: RED, Cancelled: RED, High: RED, Late: AMBER, Excused: BLUE, Draft: SLATE, Pending: AMBER,
  Paid: GREEN, Partial: AMBER, Unpaid: BLUE, Overdue: RED, Voided: SLATE, Inactive: SLATE, Closed: SLATE, Completed: SLATE, Planned: AMBER, Normal: BLUE, Low: SLATE,
};
export default function Badge({ status }) {
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center ${styles[status] || SLATE}`}>{status}</span>
  );
}
