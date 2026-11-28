import React, { useMemo, useState } from 'react';
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Lock,
  Search,
  UserCheck,
  UserPlus,
  Users,
  UserX,
} from 'lucide-react';
import { OperatorDetailsDrawer } from '../components/operators/OperatorDetailsDrawer';
import { OperatorFormModal } from '../components/operators/OperatorFormModal';
import { EmptyState } from '../components/shared/EmptyState';
import { StatCard } from '../components/shared/StatCard';
import { StatusBadge } from '../components/shared/StatusBadge';
import { useLedger } from '../context/LedgerContext';
import { formatDateShort, formatZar } from '../lib/format';
import { useRouter } from '../lib/router';
import { Operator, OperatorStatus } from '../types/ledger';

const PAGE_SIZE = 6;

export const OperatorsPage: React.FC = () => {
  const { operators, contributions, user, workspaceMode } = useLedger();
  const { queryParams } = useRouter();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OperatorStatus>('All');
  const [sortBy, setSortBy] = useState<'date' | 'name' | 'total'>('date');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const [registerOpen, setRegisterOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(
    () => queryParams.get('operator')
  );

  const totalsByOperator = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of contributions) {
      if (c.status === 'Failed') continue;
      map.set(c.operatorId, (map.get(c.operatorId) ?? 0) + c.amountZar);
    }
    return map;
  }, [contributions]);

  const stats = useMemo(() => {
    const active = operators.filter((o) => o.status === 'Active').length;
    const inactive = operators.length - active;
    const thirtyDaysAgo = Date.now() - 30 * 86_400_000;
    const recent = operators.filter(
      (o) => new Date(o.registrationDate).getTime() >= thirtyDaysAgo
    ).length;
    return { total: operators.length, active, inactive, recent };
  }, [operators]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = operators.filter((op) => {
      if (statusFilter !== 'All' && op.status !== statusFilter) return false;
      if (!q) return true;
      return (
        op.fullName.toLowerCase().includes(q) ||
        op.operatorCode.toLowerCase().includes(q) ||
        op.contactNumber.toLowerCase().includes(q) ||
        (op.vehicleReg?.toLowerCase().includes(q) ?? false)
      );
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') {
        cmp = a.fullName.localeCompare(b.fullName);
      } else if (sortBy === 'total') {
        cmp = (totalsByOperator.get(a.id) ?? 0) - (totalsByOperator.get(b.id) ?? 0);
      } else {
        cmp =
          new Date(a.registrationDate).getTime() - new Date(b.registrationDate).getTime();
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [operators, search, sortAsc, sortBy, statusFilter, totalsByOperator]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const selectedOperator: Operator | null = useMemo(
    () => operators.find((o) => o.id === selectedId) ?? null,
    [operators, selectedId]
  );

  const selectedOperatorContributions = useMemo(() => {
    if (!selectedOperator) return [];
    return contributions.filter((c) => c.operatorId === selectedOperator.id);
  }, [contributions, selectedOperator]);

  if (user.role !== 'admin') {
    return (
      <div className="tl-card p-8 text-center max-w-lg mx-auto mt-8 space-y-3">
        <Lock className="w-7 h-7 text-[#F5CA67] mx-auto" />
        <h2 className="text-[17px] font-bold text-[#F4F8F5]">Restricted Association Directory</h2>
        <p className="text-[13px] text-[#899C95] leading-relaxed">
          Only authorised Association Administrators can view private operator contact information or register taxi operators. Switch to the Administrator role in Settings to inspect this view.
        </p>
      </div>
    );
  }

  const toggleSort = (col: 'date' | 'name' | 'total') => {
    if (sortBy === col) {
      setSortAsc((prev) => !prev);
    } else {
      setSortBy(col);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[20px] font-bold text-[#F4F8F5]">Operators</h2>
            {workspaceMode === 'demo' && <StatusBadge status="Demo" compact />}
          </div>
          <p className="text-[12.5px] text-[#899C95]">
            Manage registered taxi operators within your association.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRegisterOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[13px] font-bold transition cursor-pointer shrink-0"
        >
          <UserPlus className="w-4 h-4 stroke-[2.3]" />
          Register Operator
        </button>
      </div>

      {/* Top 4 Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard label="Total Operators" value={stats.total} icon={Users} highlight />
        <StatCard label="Active Operators" value={stats.active} icon={UserCheck} />
        <StatCard label="Inactive Operators" value={stats.inactive} icon={UserX} />
        <StatCard
          label="Recently Registered"
          value={stats.recent}
          sublabel="Within the last 30 days"
          icon={Clock}
        />
      </div>

      {/* Controls & Table Card */}
      <div className="tl-card overflow-hidden">
        <div className="p-4 border-b border-[#183A32] flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[#6A837B] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by name, operator ID, phone, or plate..."
              className="w-full rounded-xl bg-[#001310] border border-[#183A32] pl-9 pr-3 py-2 text-[12.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {(['All', 'Active', 'Inactive'] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => {
                  setStatusFilter(status);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-xl text-[12px] font-medium border transition cursor-pointer ${
                  statusFilter === status
                    ? 'bg-[#B5FF43]/15 border-[#B5FF43]/40 text-[#B5FF43]'
                    : 'bg-[#001310] border-[#183A32] text-[#899C95] hover:text-[#F4F8F5]'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title={operators.length === 0 ? 'No operators registered yet' : 'No matching operators'}
              description={
                operators.length === 0
                  ? 'Register your first taxi operator to begin recording association contributions.'
                  : 'Try adjusting your search query or status filter.'
              }
              actionLabel={operators.length === 0 ? 'Register Operator' : undefined}
              onAction={operators.length === 0 ? () => setRegisterOpen(true) : undefined}
            />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[740px]">
                <thead>
                  <tr className="border-b border-[#183A32] bg-[#041815] text-[11px] uppercase tracking-wider text-[#899C95]">
                    <th className="py-3 px-4 font-semibold">Operator ID</th>
                    <th className="py-3 px-4 font-semibold">
                      <button
                        type="button"
                        onClick={() => toggleSort('name')}
                        className="inline-flex items-center gap-1 hover:text-[#F4F8F5] cursor-pointer"
                      >
                        Full Name <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-4 font-semibold">Contact Number</th>
                    <th className="py-3 px-4 font-semibold">
                      <button
                        type="button"
                        onClick={() => toggleSort('date')}
                        className="inline-flex items-center gap-1 hover:text-[#F4F8F5] cursor-pointer"
                      >
                        Registration Date <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">
                      <button
                        type="button"
                        onClick={() => toggleSort('total')}
                        className="inline-flex items-center gap-1 hover:text-[#F4F8F5] cursor-pointer"
                      >
                        Total Contributions <ArrowUpDown className="w-3 h-3" />
                      </button>
                    </th>
                    <th className="py-3 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#183A32]/70 text-[12.5px]">
                  {paginated.map((op) => {
                    const total = totalsByOperator.get(op.id) ?? 0;
                    return (
                      <tr
                        key={op.id}
                        onClick={() => setSelectedId(op.id)}
                        className="hover:bg-[#0B2924]/70 transition cursor-pointer"
                      >
                        <td className="py-3 px-4 font-mono font-semibold text-[#B5FF43]">
                          {op.operatorCode}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#F4F8F5]">{op.fullName}</div>
                          {op.vehicleReg && (
                            <div className="text-[11px] text-[#899C95]">{op.vehicleReg}</div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-[#C6DBD3]">{op.contactNumber}</td>
                        <td className="py-3 px-4 text-[#899C95]">
                          {formatDateShort(op.registrationDate)}
                        </td>
                        <td className="py-3 px-4">
                          <StatusBadge status={op.status} compact />
                        </td>
                        <td className="py-3 px-4 text-right font-semibold text-[#F4F8F5] tabular-nums">
                          {formatZar(total)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedId(op.id);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B2924] hover:bg-[#123A32] border border-[#1E473D] text-[11.5px] text-[#70ECA3] font-medium cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" /> Details
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-3 border-t border-[#183A32] flex items-center justify-between text-[12px] text-[#899C95]">
              <span>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filtered.length)} of {filtered.length} operators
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

      <OperatorFormModal open={registerOpen} onClose={() => setRegisterOpen(false)} />
      <OperatorDetailsDrawer
        operator={selectedOperator}
        contributions={selectedOperatorContributions}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
};
