// Money helpers. The school works in Algerian dinars (DA).
export const CURRENCY = "DA";

export const money = (v, { sign = false } = {}) => {
  if (v === null || v === undefined || v === "") return "—";
  const n = Number(v);
  if (!Number.isFinite(n)) return "—";
  const s = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })
    .format(Math.abs(n)).replace(/[\u202f\u00a0]/g, " ");
  return `${n < 0 ? "−" : sign && n > 0 ? "+" : ""}${s} ${CURRENCY}`;
};

// 1 250 000 -> "1.25M", 85 000 -> "85k" (for chart labels)
export const moneyShort = (v) => {
  const n = Math.abs(Number(v) || 0);
  const sign = Number(v) < 0 ? "−" : "";
  if (n >= 1e6) return `${sign}${(n / 1e6).toFixed(n >= 1e7 ? 0 : 2).replace(/\.?0+$/, "")}M`;
  if (n >= 1e3) return `${sign}${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1).replace(/\.0$/, "")}k`;
  return `${sign}${Math.round(n)}`;
};

export const monthLabel = (ym) => {
  const d = new Date(`${ym}-01T00:00:00`);
  return isNaN(d) ? ym : d.toLocaleDateString("en-GB", { month: "short", year: "2-digit" });
};
export const monthLong = (ym) => {
  const d = new Date(`${ym}-01T00:00:00`);
  return isNaN(d) ? ym : d.toLocaleDateString("en-GB", { month: "long", year: "numeric" });
};
export const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
export const pct = (a, b) => (Number(b) > 0 ? Math.round((Number(a) / Number(b)) * 1000) / 10 : null);

export const PAYMENT_METHODS = ["Cash", "Bank transfer", "CCP", "BaridiMob", "Cheque", "Card"];
export const SALARY_METHODS = ["Cash", "Bank transfer", "CCP", "Cheque"];
export const EXPENSE_CATEGORIES = ["Rent", "Utilities", "Supplies", "Maintenance", "Equipment", "Transport", "Marketing", "Taxes", "Other"];

// Downloads a spreadsheet-friendly CSV (UTF-8 with BOM, ";" separator so it opens correctly in Excel with French/Arabic settings).
export function downloadCsv(filename, columns, rows) {
  const cell = (v) => {
    let s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@]/.test(s) && Number.isNaN(Number(s))) s = `'${s}`; // stop spreadsheet formula injection
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines = [columns.map(([, h]) => cell(h)).join(";"), ...rows.map((r) => columns.map(([k]) => cell(typeof k === "function" ? k(r) : r[k])).join(";"))];
  const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
