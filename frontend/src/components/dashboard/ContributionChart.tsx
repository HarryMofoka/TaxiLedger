import React, { useMemo, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { formatCompactZar, formatZar } from '../../lib/format';
import { EmptyState } from '../shared/EmptyState';

type RangeKey = '7d' | '30d' | '6m' | '12m';

interface ChartBucket {
  label: string;
  fullLabel: string;
  totalZar: number;
  count: number;
}

const RANGE_OPTIONS: Array<{ key: RangeKey; label: string }> = [
  { key: '7d', label: '7D' },
  { key: '30d', label: '30D' },
  { key: '6m', label: '6M' },
  { key: '12m', label: '12M' },
];

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export const ContributionChart: React.FC = () => {
  const { contributions, workspaceMode, setWorkspaceMode, user } = useLedger();
  const [range, setRange] = useState<RangeKey>('6m');
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const scopedContributions = useMemo(() => {
    const valid = contributions.filter((c) => c.status !== 'Failed');
    if (user.role === 'operator' && user.operatorId) {
      return valid.filter((c) => c.operatorId === user.operatorId);
    }
    return valid;
  }, [contributions, user.operatorId, user.role]);

  const buckets = useMemo<ChartBucket[]>(() => {
    const now = new Date();
    const list: ChartBucket[] = [];

    if (range === '7d') {
      for (let i = 6; i >= 0; i--) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const key = d.toDateString();
        const matching = scopedContributions.filter((c) => new Date(c.date).toDateString() === key);
        list.push({
          label: d.toLocaleDateString('en-ZA', { weekday: 'short' }),
          fullLabel: d.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short', year: 'numeric' }),
          totalZar: matching.reduce((s, c) => s + c.amountZar, 0),
          count: matching.length,
        });
      }
      return list;
    }

    if (range === '30d') {
      // 6 buckets of 5 days each
      for (let b = 5; b >= 0; b--) {
        const end = new Date(now);
        end.setDate(now.getDate() - b * 5);
        end.setHours(23, 59, 59, 999);
        const start = new Date(end);
        start.setDate(end.getDate() - 4);
        start.setHours(0, 0, 0, 0);

        const matching = scopedContributions.filter((c) => {
          const dt = new Date(c.date);
          return dt >= start && dt <= end;
        });
        list.push({
          label: end.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short' }),
          fullLabel: `${start.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short' })} – ${end.toLocaleDateString('en-ZA', { day: '2-digit', month: 'short' })}`,
          totalZar: matching.reduce((s, c) => s + c.amountZar, 0),
          count: matching.length,
        });
      }
      return list;
    }

    const months = range === '6m' ? 6 : 12;
    for (let i = months - 1; i >= 0; i--) {
      const mDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const matching = scopedContributions.filter((c) => {
        const dt = new Date(c.date);
        return dt.getMonth() === mDate.getMonth() && dt.getFullYear() === mDate.getFullYear();
      });
      list.push({
        label: mDate.toLocaleDateString('en-ZA', { month: 'short' }),
        fullLabel: mDate.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' }),
        totalZar: matching.reduce((s, c) => s + c.amountZar, 0),
        count: matching.length,
      });
    }
    return list;
  }, [range, scopedContributions]);

  const periodTotal = useMemo(
    () => buckets.reduce((acc, b) => acc + b.totalZar, 0),
    [buckets]
  );
  const periodCount = useMemo(
    () => buckets.reduce((acc, b) => acc + b.count, 0),
    [buckets]
  );

  // Chart SVG dimensions
  const width = 640;
  const height = 248;
  const padLeft = 58;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxRaw = Math.max(...buckets.map((b) => b.totalZar), 0);
  const yStep = maxRaw <= 5000 ? 1250 : maxRaw <= 20000 ? 5000 : Math.ceil(maxRaw / 4 / 1000) * 1000;
  const yMax = Math.max(yStep * 4, 5000);
  const yTicks = [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax];

  const points = buckets.map((bucket, idx) => {
    const x =
      buckets.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (buckets.length - 1)) * plotW;
    const ratio = yMax > 0 ? bucket.totalZar / yMax : 0;
    const y = padTop + plotH - ratio * plotH;
    return { x, y, bucket };
  });

  const linePath = buildSmoothPath(points);
  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x} ${padTop + plotH} L ${points[0].x} ${padTop + plotH} Z`
      : '';

  const activePoint =
    hoveredIndex !== null && points[hoveredIndex] ? points[hoveredIndex] : null;

  return (
    <div className="tl-card p-4 sm:p-5 flex flex-col justify-between h-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="text-[15px] font-semibold text-[#F4F8F5]">Contribution Overview</h3>
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[#70ECA3] bg-[#0B2924] border border-[#183A32] px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-[#B5FF43]" />
              {workspaceMode === 'demo' ? 'Demo Series (ZAR)' : 'Recorded Ledger (ZAR)'}
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
            <span className="text-[28px] font-bold tracking-tight text-[#F4F8F5] tabular-nums leading-none">
              {formatZar(periodTotal)}
            </span>
            <span className="text-[12px] text-[#899C95]">
              across {periodCount} {periodCount === 1 ? 'contribution' : 'contributions'} in selected window
            </span>
          </div>
        </div>

        {/* Date Range Switcher */}
        <div
          className="inline-flex items-center p-1 rounded-xl bg-[#001310] border border-[#183A32] self-start"
          role="tablist"
          aria-label="Contribution chart timeframe"
        >
          {RANGE_OPTIONS.map((opt) => {
            const active = range === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setRange(opt.key);
                  setHoveredIndex(null);
                }}
                className={`px-2.5 py-1 rounded-lg text-[11.5px] font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-[#B5FF43] text-[#001B18]'
                    : 'text-[#899C95] hover:text-[#F4F8F5]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart Body or Empty State */}
      <div className="mt-4 flex-1 flex flex-col justify-center">
        {scopedContributions.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No contributions recorded in Live Workspace yet"
            description="Record your first association contribution using the panel on the right, or switch to the clearly labelled Demo Dataset to preview historical charts."
            actionLabel="Preview Demo Dataset"
            onAction={() => setWorkspaceMode('demo')}
          />
        ) : (
          <div className="relative w-full">
            {/* Hover Tooltip */}
            {activePoint && (
              <div
                className="pointer-events-none absolute top-1 z-20 rounded-xl bg-[#0B2924]/95 border border-[#245946] px-3 py-2 shadow-xl backdrop-blur-sm text-[11.5px]"
                style={{
                  left: `${Math.min(Math.max((activePoint.x / width) * 100, 12), 78)}%`,
                  transform: 'translateX(-50%)',
                }}
              >
                <div className="text-[#899C95] text-[10.5px]">{activePoint.bucket.fullLabel}</div>
                <div className="font-bold text-[#B5FF43] text-[13px] tabular-nums">
                  {formatZar(activePoint.bucket.totalZar, true)}
                </div>
                <div className="text-[#C6DBD3] text-[10.5px]">
                  {activePoint.bucket.count} {activePoint.bucket.count === 1 ? 'record' : 'records'}
                </div>
              </div>
            )}

            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-[230px] sm:h-[252px] overflow-visible select-none"
              role="img"
              aria-label="Contribution collection chart in South African Rand"
              onMouseLeave={() => setHoveredIndex(null)}
            >
              <defs>
                <linearGradient id="tlChartArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#B5FF43" stopOpacity="0.28" />
                  <stop offset="55%" stopColor="#70ECA3" stopOpacity="0.09" />
                  <stop offset="100%" stopColor="#061F1C" stopOpacity="0" />
                </linearGradient>
                <linearGradient id="tlChartStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#70ECA3" />
                  <stop offset="65%" stopColor="#B5FF43" />
                  <stop offset="100%" stopColor="#B5FF43" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & ZAR Y-Axis Labels */}
              {yTicks.map((tick) => {
                const y = padTop + plotH - (tick / yMax) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      stroke="#14332C"
                      strokeDasharray="3 4"
                      strokeWidth="1"
                    />
                    <text
                      x={padLeft - 10}
                      y={y + 4}
                      textAnchor="end"
                      fill="#7A928A"
                      fontSize="10.5"
                    >
                      {formatCompactZar(tick)}
                    </text>
                  </g>
                );
              })}

              {/* Area Fill */}
              {areaPath && <path d={areaPath} fill="url(#tlChartArea)" />}

              {/* Smooth Curve */}
              {linePath && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="url(#tlChartStroke)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Active Vertical Crosshair */}
              {activePoint && (
                <line
                  x1={activePoint.x}
                  y1={padTop}
                  x2={activePoint.x}
                  y2={padTop + plotH}
                  stroke="#B5FF43"
                  strokeOpacity="0.4"
                  strokeDasharray="3 3"
                  strokeWidth="1"
                />
              )}

              {/* Interactive Data Points & X-Axis Labels */}
              {points.map((pt, idx) => {
                const isHovered = hoveredIndex === idx;
                const colWidth = plotW / Math.max(points.length, 1);
                return (
                  <g
                    key={pt.bucket.fullLabel}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    className="cursor-pointer"
                  >
                    <rect
                      x={pt.x - colWidth / 2}
                      y={padTop}
                      width={colWidth}
                      height={plotH + padBottom}
                      fill="transparent"
                    />
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 5.5 : 3}
                      fill={isHovered ? '#B5FF43' : '#061F1C'}
                      stroke={isHovered ? '#001B18' : '#B5FF43'}
                      strokeWidth={isHovered ? 2.2 : 1.8}
                    />
                    <text
                      x={pt.x}
                      y={height - 8}
                      textAnchor="middle"
                      fill={isHovered ? '#F4F8F5' : '#7A928A'}
                      fontSize="10.5"
                      fontWeight={isHovered ? '600' : '400'}
                    >
                      {pt.bucket.label}
                    </text>
                  </g>
                );
              })}
            </svg>

            {/* Bottom Legend Row */}
            <div className="mt-2 pt-2.5 border-t border-[#183A32]/70 flex items-center justify-between text-[11px] text-[#899C95] flex-wrap gap-2">
              <div className="flex items-center gap-4">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-1 rounded-full bg-[#B5FF43]" />
                  Recorded Contributions (ZAR)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#70ECA3]/40 border border-[#70ECA3]" />
                  Hover points for period breakdown
                </span>
              </div>
              <span className="font-mono text-[10.5px] text-[#6B857C]">Currency: ZAR (R)</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
