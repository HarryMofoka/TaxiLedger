import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Eye,
  Landmark,
  PlusCircle,
  Receipt,
  Search,
} from 'lucide-react';
import { ContributionDetailsModal } from '../components/contributions/ContributionDetailsModal';
import { EmptyState } from '../components/shared/EmptyState';
import { StatCard } from '../components/shared/StatCard';
import { StatusBadge } from '../components/shared/StatusBadge';
import { useLedger } from '../context/LedgerContext';
import { getExplorerTxUrl } from '../lib/avalanche';
import { formatDateShort, formatZar, shortenHash } from '../lib/format';
import { useRouter } from '../lib/router';
import { Contribution, ContributionStatus, ContributionType } from '../types/ledger';

const PAGE_SIZE = 7;

export const ContributionsPage: React.FC = () => {
  const { contributions, user, workspaceMode } = useLedger();
  const { navigate, queryParams } = useRouter();

  const [search, setSearch] = useState(() => queryParams.get('ref') ?? '');
  const [statusFilter, setStatusFilter] = useState<'All' | ContributionStatus>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | ContributionType>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Contribution | null>(() => {
    const refParam = queryParams.get('ref');
    return refParam ? contributions.find((c) => c.reference === refParam) ?? null : null;
  });

  const scoped = useMemo(() => {
    if (user.role === 'operator' && user.operatorId) {
      return contributions.filter((c) => c.operatorId === user.operatorId);
    }
    return contributions;
  }, [contributions, user.operatorId, user.role]);

  const overview = useMemo(() => {
    const nonFailed = scoped.filter((c) => c.status !== 'Failed');
    const totalCollected = nonFailed.reduce((s, c) => s + c.amountZar, 0);
    const now = new Date();
    const monthlyCollected = nonFailed
      .filter((c) => {
        const d = new Date(c.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((s, c) => s + c.amountZar, 0);
    const pendingCount = scoped.filter(
      (c) => c.status === 'Pending' || c.status === 'Off-Chain Draft'
    ).length;

    return {
      totalCount: scoped.length,
      totalCollected,
      monthlyCollected,
      pendingCount,
    };
  }, [scoped]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = scoped.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (typeFilter !== 'All' && c.contributionType !== typeFilter) return false;
      if (dateFrom && new Date(c.date) < new Date(dateFrom)) return false;
      if (dateTo) {
        const end = new Date(dateTo);
        end.setHours(23, 59, 59, 999);
        if (new Date(c.date) > end) return false;
      }
      if (!q) return true;
      return (
        c.reference.toLowerCase().includes(q) ||
        c.operatorName.toLowerCase().includes(q) ||
        c.operatorCode.toLowerCase().includes(q) ||
        (c.txHash?.toLowerCase().includes(q) ?? false)
      );
    });

    return [...list].sort((a, b) => {
      const cmp =
        sortBy === 'amount'
          ? a.amountZar - b.amountZar
          : new Date(a.date).getTime() - new Date(b.date).getTime();
      return sortAsc ? cmp : -cmp;
    });
  }, [dateFrom, dateTo, scoped, search, sortAsc, sortBy, statusFilter, typeFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const toggleSort = (col: 'date' | 'amount') => {
    if (sortBy === col) setSortAsc((p) => !p);
    else {
      setSortBy(col);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[20px] font-bold text-[#F4F8F5]">Contributions</h2>
            {workspaceMode === 'demo' && <StatusBadge status="Demo" compact />}
          </div>
          <p className="text-[12.5px] text-[#899C95]">
            {user.role === 'operator'
              ? 'View your personal contribution history and verifiable references.'
              : 'Audit, filter, and inspect all association member contributions and blockchain receipts.'}
          </p>
        </div>

        {user.role === 'admin' && (
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[13px] font-bold transition cursor-pointer shrink-0"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.3]" />
            Record Contribution
          </button>
        )}
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          label="Total Amount Collected"
          value={formatZar(overview.totalCollected)}
          icon={Landmark}
          highlight
        />
        <StatCard label="Total Contributions" value={overview.totalCount} icon={Receipt} />
        <StatCard
          label="Monthly Collections"
          value={formatZar(overview.monthlyCollected)}
          icon={CalendarDays}
        />
        <StatCard
          label="Pending / Unconfirmed"
          value={overview.pendingCount}
          sublabel="Not yet confirmed on Fuji"
          icon={Clock}
        />
      </div>

      {/* Filter Bar & Table */}
      <div className="tl-card overflow-hidden">
        <div className="p-4 border-b border-[#183A32] grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-[#6A837B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search operator, ref ID, or 0x tx hash..."
              className="w-full rounded-xl bg-[#001310] border border-[#183A32] pl-9 pr-3 py-2 text-[12.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as 'All' | ContributionStatus);
              setPage(1);
            }}
            aria-label="Filter by status"
            className="md:col-span-2 rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[12px] text-[#F4F8F5] focus:outline-none focus:border-[#B5FF43]"
          >
            <option value="All">All Statuses</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Pending">Pending</option>
            <option value="Off-Chain Draft">Off-Chain Draft</option>
            <option value="Failed">Failed</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value as 'All' | ContributionType);
              setPage(1);
            }}
            aria-label="Filter by contribution type"
            className="md:col-span-2 rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[12px] text-[#F4F8F5] focus:outline-none focus:border-[#B5FF43]"
          >
            <option value="All">All Types</option>
            <option value="Monthly contribution">Monthly</option>
            <option value="Weekly contribution">Weekly</option>
            <option value="Special levy">Special levy</option>
            <option value="Other">Other</option>
          </select>

          <input
            type="date"
            value={dateFrom}
            onChange={(e) => {
              setDateFrom(e.target.value);
              setPage(1);
            }}
            aria-label="From date"
            className="md:col-span-2 rounded-xl bg-[#001310] border border-[#183A32] px-2.5 py-2 text-[12px] text-[#F4F8F5] focus:outline-none focus:border-[#B5FF43]"
          />

          <input
            type="date"
            value={dateTo}
            onChange={(e) => {
              setDateTo(e.target.value);
              setPage(1);
            }}
            aria-label="To date"
            className="md:col-span-2 rounded-xl bg-[#001310] border border-[#183A32] px-2.5 py-2 text-[12px] text-[#F4F8F5] focus:outline-none focus:border-[#B5FF43]"
          />
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Receipt}
              title="No matching contribution records"
              description="Adjust your filters or record a new association contribution from the dashboard."
              actionLabel={user.role === 'admin' ? 'Go to Record Contribution' : undefined}
              onAction={user.role === 'admin' ? () => navigate('/dashboard') : undefined}
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[840px]">
                <thead>
                  <tr className="border-b border-[#183A32] bg-[#041815] text-[11px] uppercase tracking-wider text-[#899C95]">
                    <th className="py-3 px-4 font-semibold">Reference ID</th>
                    <th className="py-3 px-4 font-semibold">Operator</th>
                    <th className="py-3 px-4 font-semibold">Type</th>
                    <th className="py-3 px-4 font-semibold text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('amount')}
                        className="inline-flex items-center gap-1 hover:text-[#F4F8F5] cursor-pointer"
                      >
                        Amount <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-4 font-semibold">
                      <button
                        type="button"
                        onClick={() => toggleSort('date')}
                        className="inline-flex items-center gap-1 hover:text-[#F4F8F5] cursor-pointer"
                      >
                        Date <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-4 font-semibold">Blockchain Status</th>
                    <th className="py-3 px-4 font-semibold">Transaction Hash</th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#183A32]/70 text-[12.5px]">
                  {paginated.map((c) => (
                    <tr
                      key={c.id}
                      onClick={() => setSelected(c)}
                      className="hover:bg-[#0B2924]/70 transition cursor-pointer"
                    >
                      <td className="py-3 px-4 font-mono font-semibold text-[#B5FF43]">
                        {c.reference}
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#F4F8F5]">{c.operatorName}</div>
                        <div className="text-[11px] text-[#899C95] font-mono">{c.operatorCode}</div>
                      </td>
                      <td className="py-3 px-4 text-[#C6DBD3]">{c.contributionType}</td>
                      <td className="py-3 px-4 text-right font-bold text-[#F4F8F5] tabular-nums">
                        {formatZar(c.amountZar)}
                      </td>
                      <td className="py-3 px-4 text-[#899C95]">{formatDateShort(c.date)}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={c.status} compact />
                      </td>
                      <td className="py-3 px-4 font-mono text-[11.5px]">
                        {c.txHash ? (
                          <a
                            href={getExplorerTxUrl(c.txHash)}
                            target="_blank"
                            rel="noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1 text-[#70ECA3] hover:text-[#B5FF43] hover:underline"
                          >
                            {shortenHash(c.txHash)} <ExternalLink className="w-3 h-3" />
                          </a>
                        ) : (
                          <span className="text-[#5B756D]">Not on-chain</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelected(c);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B2924] hover:bg-[#123A32] border border-[#1E473D] text-[11.5px] text-[#70ECA3] font-medium cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" /> Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-3 border-t border-[#183A32] flex items-center justify-between text-[12px] text-[#899C95]">
              <span>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} records
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="p-1.5 rounded-lg border border-[#183A32] disabled:opacity-40 hover:bg-[#0B2924] cursor-pointer"
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 text-[#F4F8F5] font-medium">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="p-1.5 rounded-lg border border-[#183A32] disabled:opacity-40 hover:bg-[#0B2924] cursor-pointer"
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <ContributionDetailsModal contribution={selected} onClose={() => setSelected(null)} />
    </div>
  );
};
