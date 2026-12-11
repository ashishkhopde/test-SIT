import { useEffect } from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  LoaderCircle,
  X,
} from "lucide-react";

function ModalShell({ open, onClose, disableClose = false, accentClass, children }) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !disableClose) {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose, disableClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => {
        if (!disableClose) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="modal-pop relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl shadow-slate-950/20"
      >
        <div className={`h-1.5 ${accentClass}`} />
        {!disableClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute right-4 top-5 rounded-xl p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-violet-500"
          >
            <X size={18} />
          </button>
        )}
        <div className="p-6 sm:p-7">{children}</div>
      </div>
    </div>
  );
}

export function FeedbackPopup({ popup, onClose }) {
  const isSuccess = popup?.variant === "success";

  return (
    <ModalShell
      open={Boolean(popup)}
      onClose={onClose}
      accentClass={
        isSuccess
          ? "bg-gradient-to-r from-emerald-500 via-teal-500 to-violet-600"
          : "bg-gradient-to-r from-rose-500 via-pink-500 to-amber-500"
      }
    >
      <div className="flex flex-col items-center text-center">
        <span
          className={`flex h-14 w-14 items-center justify-center rounded-2xl ring-1 ring-inset ${
            isSuccess
              ? "bg-emerald-50 text-emerald-600 ring-emerald-200/70"
              : "bg-rose-50 text-rose-600 ring-rose-200/70"
          }`}
        >
          {isSuccess ? <CheckCircle2 size={28} /> : <AlertCircle size={28} />}
        </span>

        <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
          {popup?.title}
        </h3>
        {popup?.message && (
          <p className="mt-2 text-sm leading-6 text-slate-500">
            {popup.message}
          </p>
        )}

        <button
          type="button"
          onClick={onClose}
          className={`mt-6 w-full rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-lg transition focus:outline-none focus:ring-4 ${
            isSuccess
              ? "bg-gradient-to-r from-violet-700 to-fuchsia-600 shadow-violet-600/20 hover:from-violet-800 hover:to-fuchsia-700 focus:ring-violet-500/25"
              : "bg-slate-900 shadow-slate-900/15 hover:bg-slate-800 focus:ring-slate-500/25"
          }`}
        >
          {isSuccess ? "Got it" : "Close"}
        </button>
      </div>
    </ModalShell>
  );
}

export function ConfirmPopup({
  open,
  title,
  message,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <ModalShell
      open={open}
      onClose={onCancel}
      disableClose={loading}
      accentClass="bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500"
    >
      <div className="flex flex-col items-center text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 ring-1 ring-inset ring-rose-200/70">
          <AlertTriangle size={27} />
        </span>

        <h3 className="mt-4 text-lg font-semibold tracking-tight text-slate-950">
          {title}
        </h3>
        {message && (
          <p className="mt-2 text-sm leading-6 text-slate-500">{message}</p>
        )}

        <div className="mt-6 flex w-full flex-col-reverse gap-2.5 sm:flex-row">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-500/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-rose-600/20 transition hover:bg-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-500/25 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading && <LoaderCircle size={16} className="animate-spin" />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
