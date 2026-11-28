import React from 'react';
import { LucideIcon } from 'lucide-react';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="rounded-2xl border border-dashed border-[#1E473D] bg-[#041815]/70 px-6 py-10 text-center flex flex-col items-center justify-center">
      <div className="w-11 h-11 rounded-2xl bg-[#0B2924] border border-[#183A32] flex items-center justify-center text-[#70ECA3] mb-3">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="text-[14.5px] font-semibold text-[#F4F8F5]">{title}</h3>
      <p className="mt-1.5 text-[12.5px] text-[#899C95] max-w-md leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[12.5px] font-semibold transition cursor-pointer"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
