import React, { useMemo } from 'react';
import { ArrowUpRight, Receipt } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { formatDateShort, formatZar } from '../../lib/format';
import { useRouter } from '../../lib/router';
import { Contribution } from '../../types/ledger';
import { StatusBadge } from '../shared/StatusBadge';

interface RecentContributionsProps {
  onSelectContribution: (c: Contribution) => void;
}

export const RecentContributions: React.FC<RecentContributionsProps> = ({
  onSelectContribution,
}) => {
  const { contributions, user } = useLedger();
  const { navigate } = useRouter();

  const items = useMemo(() => {
    const list =
      user.role === 'operator' && user.operatorId
        ? contributions.filter((c) => c.operatorId === user.operatorId)
        : contributions;
    return list.slice(0, 4);
  }, [contributions, user.operatorId, user.role]);

  return (
    <div className="tl-card p-4 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-[#B5FF43]" />
            <h3 className="text-[14px] font-semibold text-[#F4F8F5]">Recent Contributions</h3>
          </div>
          <button
            type="button"
            onClick={() => navigate('/contributions')}
            className="inline-flex items-center gap-0.5 text-[11.5px] font-medium text-[#70ECA3] hover:text-[#B5FF43] cursor-pointer"
          >
            View all <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {items.length === 0 ? (
          <p className="text-[12px] text-[#899C95] py-6 text-center">
            No contributions recorded yet.
          </p>
        ) : (
          <div className="space-y-2">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectContribution(item)}
                className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-[#001815] hover:bg-[#0B2924] border border-[#183A32]/75 transition text-left cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="text-[12px] font-semibold text-[#F4F8F5] truncate">
                    {item.operatorName}
                  </div>
                  <div className="text-[10.5px] text-[#899C95] font-mono truncate">
                    {item.reference} · {formatDateShort(item.date)}
                  </div>
                </div>
                <div className="text-right shrink-0 flex flex-col items-end gap-1">
                  <span className="text-[12.5px] font-bold text-[#F4F8F5] tabular-nums">
                    {formatZar(item.amountZar)}
                  </span>
                  <StatusBadge status={item.status} compact />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
