import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Download,
  Lock,
  Printer,
  ShieldCheck,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { EmptyState } from '../components/shared/EmptyState';
import { StatusBadge } from '../components/shared/StatusBadge';
import { useLedger } from '../context/LedgerContext';
import { downloadCsv, formatDateShort, formatZar } from '../lib/format';
import { ContributionType } from '../types/ledger';

type ReportRange = 'all' | '30d' | '6m' | '12m';

export const ReportsPage: React.FC = () => {
  const { contributions, association, user, workspaceMode, addToast } = useLedger();
  const [range, setRange] = useState<ReportRange>('all');
  const [anonymiseOperators, setAnonymiseOperators] = useState(false);

  const filtered = useMemo(() => {
    const valid = contributions.filter((c) => c.status !== 'Failed');
    if (range === 'all') return valid;
    const now = Date.now();
    const days = range === '30d' ? 30 : range === '6m' ? 180 : 365;
    const cutoff = now - days * 86_400_000;
    return valid.filter((c) => new Date(c.date).getTime() >= cutoff);
  }, [contributions, range]);

  const totalCollected = useMemo(
    () => filtered.reduce((acc, c) => acc + c.amountZar, 0),
    [filtered]
  );

  const monthlyTotals = useMemo(() => {
    const map = new Map<string, { label: string; sortKey: number; total: number; count: number }>();
    for (const c of filtered) {
      const d = new Date(c.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const existing = map.get(key) ?? {
        label: d.toLocaleDateString('en-ZA', { month: 'short', year: '2-digit' }),
        sortKey: new Date(d.getFullYear(), d.getMonth(), 1).getTime(),
        total: 0,
        count: 0,
      };
      existing.total += c.amountZar;
      existing.count += 1;
      map.set(key, existing);
    }
    return Array.from(map.values()).sort((a, b) => a.sortKey - b.sortKey);
  }, [filtered]);

  const weeklyTrend = useMemo(() => {
    const weeks: Array<{ label: string; total: number; count: number }> = [];
    const now = new Date();
    for (let w = 5; w >= 0; w--) {
      const end = new Date(now);
      end.setDate(now.getDate() - w * 7);
      end.setHours(23, 59, 59, 999);
      const start = new Date(end);
      start.setDate(end.getDate() - 6);
      start.setHours(0, 0, 0, 0);
      const matching = filtered.filter((c) => {
        const dt = new Date(c.date);
        return dt >= start && dt <= end;
      });
      weeks.push({
        label: start.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short' }),
        total: matching.reduce((s, c) => s + c.amountZar, 0),
        count: matching.length,
      });
    }
    return weeks;
  }, [filtered]);

  const byType = useMemo(() => {
    const types: ContributionType[] = [
      'Monthly contribution',
      'Weekly contribution',
      'Special levy',
      'Other',
    ];
    return types.map((t) => {
      const items = filtered.filter((c) => c.contributionType === t);
      const sum = items.reduce((s, c) => s + c.amountZar, 0);
      const pct = totalCollected > 0 ? Math.round((sum / totalCollected) * 100) : 0;
      return { type: t, count: items.length, total: sum, pct };
    });
  }, [filtered, totalCollected]);

  const rankings = useMemo(() => {
    const map = new Map<
      string,
      { operatorCode: string; operatorName: string; total: number; count: number }
    >();
    for (const c of filtered) {
      const prev = map.get(c.operatorId) ?? {
        operatorCode: c.operatorCode,
        operatorName: c.operatorName,
        total: 0,
        count: 0,
      };
      prev.total += c.amountZar;
      prev.count += 1;
      map.set(c.operatorId, prev);
    }
    return Array.from(map.values()).sort((a, b) => b.total - a.total);
  }, [filtered]);

  if (user.role !== 'admin') {
    return (
      <div className="tl-card p-8 text-center max-w-lg mx-auto mt-8 space-y-3">
        <Lock className="w-7 h-7 text-[#F5CA67] mx-auto" />
        <h2 className="text-[17px] font-bold text-[#F4F8F5]">Administrator Reports Only</h2>
        <p className="text-[13px] text-[#899C95]">
          Association financial reports are restricted to authorised Association Administrators.
        </p>
      </div>
    );
  }

  const handleExportCsv = () => {
    const headers = [
      'Reference',
      'Operator Code',
      ...(anonymiseOperators ? [] : ['Operator Name']),
      'Contribution Type',
      'Amount (ZAR)',
      'Date',
      'Status',
      'On-Chain Verified',
      'Transaction Hash',
    ];
    const rows = filtered.map((c) => [
      c.reference,
      c.operatorCode,
      ...(anonymiseOperators ? [] : [c.operatorName]),
      c.contributionType,
      c.amountZar,
      c.date,
      c.status,
      c.onChainVerified ? 'Yes' : 'No',
      c.txHash ?? '',
    ]);
    downloadCsv(
      `taxiledger-report-${association.id.toLowerCase()}-${range}.csv`,
      headers,
      rows
    );
    addToast({
      variant: 'success',
      title: 'CSV report exported',
      description: `Exported ${filtered.length} contribution records without private phone numbers.`,
    });
  };

  const maxMonthly = Math.max(...monthlyTotals.map((m) => m.total), 1);
  const maxWeekly = Math.max(...weeklyTrend.map((w) => w.total), 1);

  return (
    <div className="space-y-4">
      {/* Header & Export Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-[20px] font-bold text-[#F4F8F5]">Reports & Analytics</h2>
            {workspaceMode === 'demo' && <StatusBadge status="Demo" compact />}
          </div>
          <p className="text-[12.5px] text-[#899C95]">
            Association contribution totals, category distribution, rankings, and exportable statements.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap no-print">
          <div className="inline-flex p-1 rounded-xl bg-[#001310] border border-[#183A32]">
            {(
              [
                { k: '30d', l: '30D' },
                { k: '6m', l: '6M' },
                { k: '12m', l: '12M' },
                { k: 'all', l: 'All' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.k}
                type="button"
                onClick={() => setRange(opt.k)}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold cursor-pointer transition ${
                  range === opt.k
                    ? 'bg-[#B5FF43] text-[#001B18]'
                    : 'text-[#899C95] hover:text-[#F4F8F5]'
                }`}
              >
                {opt.l}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={filtered.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] disabled:opacity-40 text-[#001B18] text-[12px] font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B2924] hover:bg-[#10362F] border border-[#1E473D] text-[#F4F8F5] text-[12px] font-medium cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-[#70ECA3]" /> Print Report
          </button>
        </div>
      </div>

      {/* Privacy Toggle Banner */}
      <div className="tl-card px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] no-print">
        <span className="text-[#A8C6BC] inline-flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-[#70ECA3] shrink-0" />
          Private operator contact numbers are automatically excluded from all reports and exports.
        </span>
        <label className="inline-flex items-center gap-2 text-[#F4F8F5] cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={anonymiseOperators}
            onChange={(e) => setAnonymiseOperators(e.target.checked)}
            className="accent-[#B5FF43]"
          />
          <span>Public-safe mode (Operator IDs only)</span>
        </label>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No contributions in selected report period"
          description="Select a wider date range or record association contributions to generate reports."
        />
      ) : (
        <>
          {/* Summary Banner */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <div className="tl-card-elevated p-4">
              <div className="text-[11.5px] text-[#899C95]">Total Collected ({range.toUpperCase()})</div>
              <div className="mt-1.5 text-[26px] font-bold text-[#B5FF43] tabular-nums">
                {formatZar(totalCollected)}
              </div>
              <div className="text-[11px] text-[#899C95] mt-1">
                {filtered.length} recorded contributions · {association.shortName}
              </div>
            </div>
            <div className="tl-card p-4">
              <div className="text-[11.5px] text-[#899C95]">Average Contribution</div>
              <div className="mt-1.5 text-[24px] font-bold text-[#F4F8F5] tabular-nums">
                {formatZar(Math.round(totalCollected / filtered.length))}
              </div>
              <div className="text-[11px] text-[#899C95] mt-1">Across active contributors</div>
            </div>
            <div className="tl-card p-4">
              <div className="text-[11.5px] text-[#899C95]">On-Chain Verified Share</div>
              <div className="mt-1.5 text-[24px] font-bold text-[#70ECA3] tabular-nums">
                {filtered.filter((c) => c.onChainVerified).length} / {filtered.length}
              </div>
              <div className="text-[11px] text-[#899C95] mt-1">
                Confirmed Avalanche Fuji transactions
              </div>
            </div>
          </div>

          {/* Monthly Totals & Weekly Trends */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="tl-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[14.5px] font-semibold text-[#F4F8F5] flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#B5FF43]" /> Monthly Contribution Totals
                </h3>
                <span className="text-[11px] text-[#899C95]">ZAR</span>
              </div>
              <div className="space-y-3">
                {monthlyTotals.map((m) => (
                  <div key={m.label} className="space-y-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-[#C6DBD3] font-medium">{m.label}</span>
                      <span className="text-[#F4F8F5] font-semibold tabular-nums">
                        {formatZar(m.total)}{' '}
                        <span className="text-[#899C95] font-normal">({m.count})</span>
                      </span>
                    </div>
                    <div className="h-2.5 rounded-full bg-[#001310] border border-[#183A32] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#70ECA3] to-[#B5FF43]"
                        style={{ width: `${Math.max(4, Math.round((m.total / maxMonthly) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="tl-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-[14.5px] font-semibold text-[#F4F8F5] flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-[#B5FF43]" /> Weekly Collection Trend (6 Weeks)
                </h3>
                <span className="text-[11px] text-[#899C95]">ZAR</span>
              </div>
              <div className="grid grid-cols-6 gap-2 items-end h-[180px] pt-4">
                {weeklyTrend.map((w) => {
                  const hPct = w.total > 0 ? Math.max(12, Math.round((w.total / maxWeekly) * 100)) : 4;
                  return (
                    <div key={w.label} className="flex flex-col items-center justify-end h-full gap-1.5">
                      <span className="text-[10px] text-[#B5FF43] font-medium tabular-nums">
                        {w.total > 0 ? formatZar(w.total) : 'R0'}
                      </span>
                      <div className="w-full flex-1 flex items-end">
                        <div
                          className={`w-full rounded-t-lg transition-all ${
                            w.total > 0
                              ? 'bg-gradient-to-t from-[#164A39] to-[#B5FF43]'
                              : 'bg-[#0B2924]'
                          }`}
                          style={{ height: `${hPct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-[#899C95]">{w.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Distribution by Type + Operator Contribution Rankings */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-5 tl-card p-5 space-y-3.5">
              <h3 className="text-[14.5px] font-semibold text-[#F4F8F5]">
                Contribution Distribution by Type
              </h3>
              <div className="space-y-3">
                {byType.map((item) => (
                  <div key={item.type} className="rounded-xl p-3 bg-[#001815] border border-[#183A32]">
                    <div className="flex items-center justify-between text-[12.5px]">
                      <span className="text-[#F4F8F5] font-medium">{item.type}</span>
                      <span className="text-[#B5FF43] font-bold tabular-nums">{item.pct}%</span>
                    </div>
                    <div className="mt-1.5 h-1.5 rounded-full bg-[#001310] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#70ECA3]"
                        style={{ width: `${item.pct}%` }}
                      />
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#899C95]">
                      <span>{item.count} payments</span>
                      <span className="tabular-nums font-medium text-[#C6DBD3]">
                        {formatZar(item.total)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 tl-card p-5 space-y-3.5">
              <div className="flex items-center justify-between">
                <h3 className="text-[14.5px] font-semibold text-[#F4F8F5] flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-[#B5FF43]" /> Operator Contribution Rankings
                </h3>
                <span className="text-[11px] text-[#899C95]">No private contact details shown</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[12.5px]">
                  <thead>
                    <tr className="border-b border-[#183A32] text-[11px] uppercase text-[#899C95]">
                      <th className="py-2 pr-3">#</th>
                      <th className="py-2 px-3">Operator</th>
                      <th className="py-2 px-3 text-right">Payments</th>
                      <th className="py-2 pl-3 text-right">Total (ZAR)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#183A32]/60">
                    {rankings.map((r, idx) => (
                      <tr key={r.operatorCode}>
                        <td className="py-2.5 pr-3 font-mono text-[#70ECA3]">{idx + 1}</td>
                        <td className="py-2.5 px-3">
                          <span className="font-mono text-[#B5FF43] font-semibold mr-2">
                            {r.operatorCode}
                          </span>
                          <span className="text-[#F4F8F5]">
                            {anonymiseOperators ? 'Registered Operator' : r.operatorName}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right text-[#899C95]">{r.count}</td>
                        <td className="py-2.5 pl-3 text-right font-bold text-[#F4F8F5] tabular-nums">
                          {formatZar(r.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Recent Transaction Activity Summary */}
          <div className="tl-card p-5">
            <h3 className="text-[14.5px] font-semibold text-[#F4F8F5] mb-3">
              Recent Contribution Entries Included in Report
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[12px] min-w-[600px]">
                <thead>
                  <tr className="border-b border-[#183A32] text-[10.5px] uppercase text-[#899C95]">
                    <th className="py-2 pr-3">Reference</th>
                    <th className="py-2 px-3">Operator</th>
                    <th className="py-2 px-3">Type</th>
                    <th className="py-2 px-3">Date</th>
                    <th className="py-2 px-3">Status</th>
                    <th className="py-2 pl-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#183A32]/60">
                  {filtered.slice(0, 8).map((c) => (
                    <tr key={c.id}>
                      <td className="py-2 pr-3 font-mono text-[#B5FF43]">{c.reference}</td>
                      <td className="py-2 px-3 text-[#F4F8F5]">
                        {anonymiseOperators ? c.operatorCode : `${c.operatorName} (${c.operatorCode})`}
                      </td>
                      <td className="py-2 px-3 text-[#899C95]">{c.contributionType}</td>
                      <td className="py-2 px-3 text-[#899C95]">{formatDateShort(c.date)}</td>
                      <td className="py-2 px-3">
                        <StatusBadge status={c.status} compact />
                      </td>
                      <td className="py-2 pl-3 text-right font-semibold text-[#F4F8F5] tabular-nums">
                        {formatZar(c.amountZar)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
