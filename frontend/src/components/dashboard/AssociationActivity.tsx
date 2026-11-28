import React from 'react';
import { Activity, ArrowUpRight, Link2, Monitor } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { formatRelativeTime } from '../../lib/format';
import { useRouter } from '../../lib/router';

export const AssociationActivity: React.FC = () => {
  const { activities } = useLedger();
  const { navigate } = useRouter();

  return (
    <div className="tl-card p-4 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-[#B5FF43]" />
            <h3 className="text-[14px] font-semibold text-[#F4F8F5]">Association Activity</h3>
          </div>
          <button
            type="button"
            onClick={() => navigate('/activity')}
            className="inline-flex items-center gap-0.5 text-[11.5px] font-medium text-[#70ECA3] hover:text-[#B5FF43] cursor-pointer"
          >
            View all <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {activities.length === 0 ? (
          <p className="text-[12px] text-[#899C95] py-6 text-center">
            No association activity logged yet.
          </p>
        ) : (
          <div className="space-y-2.5">
            {activities.slice(0, 4).map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2.5 p-2 rounded-xl bg-[#001815] border border-[#183A32]/70"
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${
                    item.category === 'blockchain'
                      ? 'bg-[#B5FF43]/12 border-[#B5FF43]/30 text-[#B5FF43]'
                      : 'bg-[#0B2924] border-[#183A32] text-[#70ECA3]'
                  }`}
                >
                  {item.category === 'blockchain' ? (
                    <Link2 className="w-3.5 h-3.5" />
                  ) : (
                    <Monitor className="w-3.5 h-3.5" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-[#F4F8F5] truncate">
                      {item.title}
                    </span>
                    <span className="text-[10px] text-[#6B857C] shrink-0">
                      {formatRelativeTime(item.timestamp)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#899C95] line-clamp-1 mt-0.5">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
