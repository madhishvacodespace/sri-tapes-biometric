import { CheckCircle2, Info, AlertTriangle, XCircle, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  if (!toasts.length) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-full pointer-events-none no-print"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const styles =
          toast.type === 'success'
            ? 'bg-light-surface-container-lowest border-light-success text-light-on-surface'
            : toast.type === 'warning'
              ? 'bg-light-surface-container-lowest border-brand-warning text-light-on-surface'
              : toast.type === 'error'
                ? 'bg-light-surface-container-lowest border-light-error text-light-on-surface'
                : 'bg-light-surface-container-lowest border-light-secondary text-light-on-surface';

        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'warning'
              ? AlertTriangle
              : toast.type === 'error'
                ? XCircle
                : Info;

        const iconColor =
          toast.type === 'success'
            ? 'text-light-success'
            : toast.type === 'warning'
              ? 'text-light-warning'
              : toast.type === 'error'
                ? 'text-light-error'
                : 'text-light-secondary';

        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex items-start gap-3 px-4 py-3 rounded-md border shadow-lg ${styles}`}
          >
            <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
            <p className="font-body text-body-sm flex-1 leading-snug">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-light-on-surface-variant hover:text-light-on-surface shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
