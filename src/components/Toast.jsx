import { CheckCircle2 } from "lucide-react";
import { useApp } from "../context/AppContext";

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
      <div
        key={toast}
        className="fixed bottom-5 right-5 z-50 bg-ink-primary text-white px-5 py-3 rounded-full text-xs font-semibold shadow-pill flex items-center gap-2 animate-pulse-confirm"
      >
        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>{toast}</span>
      </div>
  );
}
