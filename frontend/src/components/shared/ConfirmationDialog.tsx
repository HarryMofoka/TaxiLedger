import React from 'react';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  subtitle?: string;
  confirmLabel: string;
  cancelLabel?: string;
  confirmDisabled?: boolean;
  isSubmitting?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  children: React.ReactNode;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  open,
  title,
  subtitle,
  confirmLabel,
  cancelLabel = 'Cancel',
  confirmDisabled = false,
  isSubmitting = false,
  onConfirm,
  onCancel,
  children,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#001B18] text-[#F4F8F5] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <header className="h-[64px] px-6 lg:px-10 border-b border-[#183A32] bg-[#001310] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#061F1C] hover:bg-[#0B2924] border border-[#183A32] text-[12.5px] font-medium text-[#C6DBD3] hover:text-[#F4F8F5] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#B5FF43]/15 border border-[#B5FF43]/30 flex items-center justify-center text-[#B5FF43]">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 id="confirm-dialog-title" className="text-[16px] font-bold text-[#F4F8F5] leading-tight">
                {title}
              </h3>
              {subtitle && <p className="text-[11.5px] text-[#899C95]">{subtitle}</p>}
            </div>
          </div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto tl-scroll p-6 sm:p-10 lg:p-14">
        <div className="max-w-3xl mx-auto w-full">{children}</div>
      </div>

      <footer className="px-6 lg:px-10 py-4 border-t border-[#183A32] bg-[#001310] flex items-center justify-end gap-3 shrink-0">
        <button
          type="button"
          onClick={onCancel}
          disabled={isSubmitting}
          className="px-5 py-2.5 rounded-xl border border-[#183A32] text-[#899C95] hover:text-[#F4F8F5] hover:bg-[#0B2924] text-[13px] font-medium transition cursor-pointer"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={confirmDisabled || isSubmitting}
          className="px-6 py-2.5 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] disabled:opacity-50 disabled:cursor-not-allowed text-[#001B18] text-[13px] font-bold transition cursor-pointer"
        >
          {isSubmitting ? 'Processing...' : confirmLabel}
        </button>
      </footer>
    </div>
  );
};
