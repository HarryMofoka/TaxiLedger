import React from 'react';
import { AlertTriangle, CheckCircle2, Info, X, XCircle } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';

export const ToastContainer: React.FC = () => {
  const { toasts, dismissToast } = useLedger();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-4 right-4 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100%-2rem)] no-print"
    >
      {toasts.map((toast) => {
        const iconMap = {
          success: <CheckCircle2 className="w-4 h-4 text-[#63E99B] shrink-0 mt-0.5" />,
          error: <XCircle className="w-4 h-4 text-[#F27676] shrink-0 mt-0.5" />,
          warning: <AlertTriangle className="w-4 h-4 text-[#F5CA67] shrink-0 mt-0.5" />,
          info: <Info className="w-4 h-4 text-[#70ECA3] shrink-0 mt-0.5" />,
        };
        const borderMap = {
          success: 'border-[#63E99B]/35',
          error: 'border-[#F27676]/35',
          warning: 'border-[#F5CA67]/35',
          info: 'border-[#1E473D]',
        };

        return (
          <div
            key={toast.id}
            className={`rounded-xl bg-[#0B2924]/95 backdrop-blur-md border ${borderMap[toast.variant]} p-3.5 shadow-xl flex items-start gap-2.5`}
          >
            {iconMap[toast.variant]}
            <div className="flex-1 min-w-0">
              <div className="text-[12.5px] font-semibold text-[#F4F8F5]">{toast.title}</div>
              {toast.description && (
                <p className="mt-0.5 text-[11.5px] text-[#899C95] leading-snug">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#899C95] hover:text-[#F4F8F5] p-0.5 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
