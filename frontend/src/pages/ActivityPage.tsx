import React, { useMemo, useState } from 'react';
import {
  Activity,
  ExternalLink,
  Link2,
  Monitor,
  Search,
} from 'lucide-react';
import { EmptyState } from '../components/shared/EmptyState';
import { StatusBadge } from '../components/shared/StatusBadge';
import { useLedger } from '../context/LedgerContext';
import { getExplorerTxUrl } from '../lib/avalanche';
import { formatDateTime, shortenHash } from '../lib/format';
import { ActivityCategory } from '../types/ledger';

export const ActivityPage: React.FC = () => {
  const { activities } = useLedger();
  const [categoryFilter, setCategoryFilter] = useState<'all' | ActivityCategory>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activities.filter((act) => {
      if (categoryFilter !== 'all' && act.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        act.title.toLowerCase().includes(q) ||
        act.description.toLowerCase().includes(q) ||
        act.actor.toLowerCase().includes(q) ||
        (act.reference?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [activities, categoryFilter, search]);

  return (
    <div className="space-y-4 max-w-5xl">
      <div>
        <h2 className="text-[20px] font-bold text-[#F4F8F5]">Activity Log</h2>
        <p className="text-[12.5px] text-[#899C95]">
          Chronological audit trail clearly distinguishing off-chain application events from Avalanche Fuji blockchain transactions.
        </p>
      </div>

      {/* Filters */}
      <div className="tl-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#6A837B] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter activity by description, actor, or reference..."
            className="w-full rounded-xl bg-[#001310] border border-[#183A32] pl-9 pr-3 py-2 text-[12.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {(
            [
              { k: 'all', l: 'All Events' },
              { k: 'application', l: 'Application Events' },
              { k: 'blockchain', l: 'Blockchain Events' },
            ] as const
          ).map((item) => (
            <button
              key={item.k}
              type="button"
              onClick={() => setCategoryFilter(item.k)}
              className={`px-3 py-1.5 rounded-xl text-[12px] font-medium border transition cursor-pointer ${
                categoryFilter === item.k
                  ? 'bg-[#B5FF43]/15 border-[#B5FF43]/40 text-[#B5FF43]'
                  : 'bg-[#001310] border-[#183A32] text-[#899C95] hover:text-[#F4F8F5]'
              }`}
            >
              {item.l}
            </button>
          ))}
        </div>
      </div>

      {/* Chronological Feed */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No matching activity events"
          description="Actions such as registering operators, recording contributions, verifying records, and updating association settings appear here."
        />
      ) : (
        <div className="tl-card divide-y divide-[#183A32]/75">
          {filtered.map((ev) => (
            <div key={ev.id} className="p-4 flex items-start gap-3.5 hover:bg-[#0B2924]/50 transition">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border mt-0.5 ${
                  ev.category === 'blockchain'
                    ? 'bg-[#B5FF43]/12 border-[#B5FF43]/30 text-[#B5FF43]'
                    : 'bg-[#0B2924] border-[#183A32] text-[#70ECA3]'
                }`}
              >
                {ev.category === 'blockchain' ? (
                  <Link2 className="w-4 h-4" />
                ) : (
                  <Monitor className="w-4 h-4" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[13.5px] font-semibold text-[#F4F8F5]">{ev.title}</span>
                    <StatusBadge
                      status={ev.category === 'blockchain' ? 'On-Chain' : 'Off-Chain'}
                      compact
                    />
                  </div>
                  <span className="text-[11.5px] text-[#899C95]">
                    {formatDateTime(ev.timestamp)}
                  </span>
                </div>

                <p className="mt-1 text-[12.5px] text-[#C6DBD3] leading-relaxed">
                  {ev.description}
                </p>

                <div className="mt-2 flex items-center gap-4 flex-wrap text-[11.5px] text-[#899C95]">
                  <span>
                    Actor: <strong className="text-[#F4F8F5] font-medium">{ev.actor}</strong>
                  </span>
                  {ev.reference && (
                    <span>
                      Ref: <span className="font-mono text-[#70ECA3]">{ev.reference}</span>
                    </span>
                  )}
                  {ev.txHash && (
                    <a
                      href={getExplorerTxUrl(ev.txHash)}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[#B5FF43] hover:underline"
                    >
                      Tx {shortenHash(ev.txHash)} <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
