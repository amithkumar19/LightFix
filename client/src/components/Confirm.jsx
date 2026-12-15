import { useState } from "react";
import { AlertTriangle } from "lucide-react";

export function Confirm({ message, onConfirm, children, className = "btn-secondary" }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className={className} onClick={() => setOpen(true)} type="button">{children}</button>
      {open && (
        <div className="fixed inset-0 z-50 bg-navy/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in" role="dialog" aria-modal="true">
          <div className="card glass w-full max-w-sm p-6 animate-pop">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-danger/10"><AlertTriangle className="text-danger" size={24} /></span>
            <p className="mt-3 text-sm">{message}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button className="btn-outline" onClick={() => setOpen(false)}>Cancel</button>
              <button className="btn-primary" onClick={() => { setOpen(false); onConfirm(); }}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
