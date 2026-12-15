import { createContext, useContext, useState, useCallback } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";

const ToastCtx = createContext(null);
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((type, message) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, type, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);
  const api = {
    success: (m) => push("success", m),
    error: (m) => push("error", m),
  };
  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="fixed top-4 right-4 z-[100] space-y-2 w-[min(92vw,360px)]" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`card glass flex items-start gap-3 p-4 border-l-4 shadow-[0_12px_30px_rgba(16,29,53,0.12)] animate-fade-in ${t.type === "success" ? "border-l-success" : "border-l-danger"}`}>
            {t.type === "success" ? <CheckCircle2 className="text-success mt-0.5" size={18} /> : <AlertCircle className="text-danger mt-0.5" size={18} />}
            <p className="text-sm text-navy flex-1">{t.message}</p>
            <button onClick={() => setToasts((x) => x.filter((i) => i.id !== t.id))} className="text-tgrey hover:text-navy transition" aria-label="Dismiss"><X size={16}/></button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
export function useToast() { return useContext(ToastCtx); }
