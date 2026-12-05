import { useApp } from "../context/AppContext";

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
    <div role="status" className={`fixed bottom-5 right-5 z-[60] text-white px-5 py-3 rounded-full text-xs font-semibold shadow-pill max-w-[90vw] ${toast.kind === "error" ? "bg-red-600" : "bg-ink-primary"}`}>
      {toast.message}
    </div>
  );
}
