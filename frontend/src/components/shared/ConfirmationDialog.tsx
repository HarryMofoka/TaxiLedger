import React from 'react';
import { X } from 'lucide-react';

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-[#061F1C] border border-[#1E473D] shadow-2xl overflow-hidden">
        <div className="flex items-start justify-between px-5 py-4 border-b border-[#183A32]">
          <div>
            <h3 id="confirm-dialog-title" className="text-[16px] font-semibold text-[#F4F8F5]">
              {title}
            </h3>
            {subtitle && <p className="mt-0.5 text-[12px] text-[#899C95]">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#899C95] hover:text-[#F4F8F5] hover:bg-[#0B2924] transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5">{children}</div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-[#183A32] bg-[#041815]">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-4 py-2 rounded-xl border border-[#183A32] text-[#899C95] hover:text-[#F4F8F5] hover:bg-[#0B2924] text-[12.5px] font-medium transition cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={confirmDisabled || isSubmitting}
            className="px-4 py-2 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] disabled:opacity-50 disabled:cursor-not-allowed text-[#001B18] text-[12.5px] font-semibold transition cursor-pointer"
          >
            {isSubmitting ? 'Processing...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
