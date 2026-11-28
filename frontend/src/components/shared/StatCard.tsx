import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  sublabel?: string;
  icon: LucideIcon;
  highlight?: boolean;
  badge?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  sublabel,
  icon: Icon,
  highlight = false,
  badge,
}) => {
  return (
    <div
      className={`rounded-2xl p-4 border transition-colors ${
        highlight
          ? 'bg-gradient-to-br from-[#0D3127] via-[#07231E] to-[#061F1C] border-[#265A48]'
          : 'bg-[#061F1C] border-[#183A32] hover:border-[#235246]'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="text-[12px] font-medium text-[#899C95] leading-tight">{label}</span>
        <div
          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
            highlight
              ? 'bg-[#B5FF43]/15 border-[#B5FF43]/30 text-[#B5FF43]'
              : 'bg-[#0B2924] border-[#183A32] text-[#70ECA3]'
          }`}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>

      <div className="mt-2.5 flex items-baseline gap-2 flex-wrap">
        <div className="text-[22px] sm:text-[24px] font-bold tracking-tight text-[#F4F8F5] tabular-nums leading-none">
          {value}
        </div>
        {badge && (
          <span className="text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-[#0B2924] border border-[#183A32] text-[#70ECA3]">
            {badge}
          </span>
        )}
      </div>

      {sublabel && (
        <p className="mt-1.5 text-[11.5px] text-[#899C95] leading-snug truncate">{sublabel}</p>
      )}
    </div>
  );
};
