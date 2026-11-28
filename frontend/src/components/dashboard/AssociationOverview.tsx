import React, { useMemo } from 'react';
import { CalendarDays, Clock, Landmark, Users } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { formatZar } from '../../lib/format';
import { StatCard } from '../shared/StatCard';

export const AssociationOverview: React.FC = () => {
  const { contributions, operators, workspaceMode, user } = useLedger();

  const scopedContributions = useMemo(() => {
    if (user.role === 'operator' && user.operatorId) {
      return contributions.filter((c) => c.operatorId === user.operatorId);
    }
    return contributions;
  }, [contributions, user.operatorId, user.role]);

  const metrics = useMemo(() => {
    const validRecords = scopedContributions.filter((c) => c.status !== 'Failed');
    const totalAmount = validRecords.reduce((acc, c) => acc + c.amountZar, 0);

    const now = new Date();
    const thisMonthRecords = validRecords.filter((c) => {
      const d = new Date(c.date);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    });
    const thisMonthTotal = thisMonthRecords.reduce((acc, c) => acc + c.amountZar, 0);

    const activeOperators = operators.filter((o) => o.status === 'Active').length;
    const pendingVerifications = scopedContributions.filter(
      (c) => !c.onChainVerified && c.status !== 'Failed'
    ).length;

    return {
      totalAmount,
      totalCount: validRecords.length,
      thisMonthTotal,
      thisMonthCount: thisMonthRecords.length,
      totalOperators: operators.length,
      activeOperators,
      pendingVerifications,
    };
  }, [operators, scopedContributions]);

  return (
    <section aria-label="Association overview" className="space-y-2.5">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.08em] text-[#899C95]">
            Association Overview
          </h2>
          {workspaceMode === 'demo' && (
            <span className="px-2 py-0.5 rounded-full bg-[#F5CA67]/12 border border-[#F5CA67]/25 text-[#F5CA67] text-[10px] font-medium">
              Demo Data
            </span>
          )}
        </div>
        <span className="text-[11px] text-[#899C95]">
          {user.role === 'operator'
            ? 'Scoped to your operator contribution ledger'
            : 'All figures derived strictly from current workspace records'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard
          label="Total Contributions"
          value={formatZar(metrics.totalAmount)}
          sublabel={`${metrics.totalCount} recorded ${metrics.totalCount === 1 ? 'entry' : 'entries'} (ZAR)`}
          icon={Landmark}
          highlight
          badge={workspaceMode === 'demo' ? 'Demo' : 'Live'}
        />

        <StatCard
          label="Total Operators"
          value={metrics.totalOperators}
          sublabel={`${metrics.activeOperators} active · ${metrics.totalOperators - metrics.activeOperators} inactive`}
          icon={Users}
        />

        <StatCard
          label="Contributions This Month"
          value={formatZar(metrics.thisMonthTotal)}
          sublabel={`${metrics.thisMonthCount} ${metrics.thisMonthCount === 1 ? 'payment' : 'payments'} logged this month`}
          icon={CalendarDays}
        />

        <StatCard
          label="Pending Verifications"
          value={metrics.pendingVerifications}
          sublabel={
            metrics.pendingVerifications > 0
              ? 'Awaiting confirmed Fuji tx hash'
              : 'All recorded entries confirmed on-chain'
          }
          icon={Clock}
        />
      </div>
    </section>
  );
};
