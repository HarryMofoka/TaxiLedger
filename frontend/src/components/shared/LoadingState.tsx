import React from 'react';
import { Loader2 } from 'lucide-react';

interface LoadingStateProps {
  label?: string;
  compact?: boolean;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  label = 'Querying Avalanche Fuji C-Chain...',
  compact = false,
}) => {
  return (
    <div
      className={`flex items-center justify-center gap-2.5 text-[#899C95] ${
        compact ? 'py-4 text-[12px]' : 'py-10 text-[13px]'
      }`}
    >
      <Loader2 className="w-4 h-4 text-[#B5FF43] animate-spin shrink-0" />
      <span>{label}</span>
    </div>
  );
};
