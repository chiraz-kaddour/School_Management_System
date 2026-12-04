import { useApp } from "../context/AppContext";

export default function Toast() {
  const { toast } = useApp();
  if (!toast) return null;
  return (
      <div className="fixed bottom-5 right-5 z-50 bg-ink-primary text-white px-5 py-3 rounded-full text-xs font-semibold shadow-pill">
        {toast}
      </div>
  );
}
