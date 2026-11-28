import React, { useMemo, useState } from 'react';
import { Check, Pencil, Target, X } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { formatZar } from '../../lib/format';

export const CollectionSummary: React.FC = () => {
  const { association, contributions, updateAssociation, user } = useLedger();
  const [editing, setEditing] = useState(false);
  const [targetInput, setTargetInput] = useState(
    association.monthlyTargetZar ? String(association.monthlyTargetZar) : ''
  );

  const collectedThisMonth = useMemo(() => {
    const now = new Date();
    return contributions
      .filter((c) => {
        if (c.status === 'Failed') return false;
        const d = new Date(c.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      })
      .reduce((acc, c) => acc + c.amountZar, 0);
  }, [contributions]);

  const target = association.monthlyTargetZar;
  const outstanding = target ? Math.max(target - collectedThisMonth, 0) : 0;
  const pct = target && target > 0 ? Math.min(Math.round((collectedThisMonth / target) * 100), 100) : 0;

  const handleSaveTarget = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(targetInput);
    if (!Number.isFinite(numeric) || numeric <= 0) {
      updateAssociation({ monthlyTargetZar: null });
    } else {
      updateAssociation({ monthlyTargetZar: numeric });
    }
    setEditing(false);
  };

  return (
    <div className="tl-card p-4 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-[#B5FF43]" />
            <h3 className="text-[14px] font-semibold text-[#F4F8F5]">Collection Summary</h3>
          </div>
          {user.role === 'admin' && !editing && (
            <button
              type="button"
              onClick={() => {
                setTargetInput(target ? String(target) : '');
                setEditing(true);
              }}
              className="inline-flex items-center gap-1 text-[11px] text-[#70ECA3] hover:text-[#B5FF43] cursor-pointer"
            >
              <Pencil className="w-3 h-3" /> {target ? 'Edit target' : 'Set target'}
            </button>
          )}
        </div>

        {editing ? (
          <form onSubmit={handleSaveTarget} className="space-y-3 py-2">
            <label className="block space-y-1">
              <span className="text-[11.5px] text-[#899C95]">
                Monthly Collection Target (ZAR) — leave empty to clear
              </span>
              <input
                type="number"
                min="0"
                step="100"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                placeholder="e.g. 25000"
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] focus:outline-none focus:border-[#B5FF43]"
              />
            </label>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-[#B5FF43] text-[#001B18] text-[12px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Save Target
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="px-3 py-2 rounded-xl border border-[#183A32] text-[#899C95] hover:text-[#F4F8F5] text-[12px] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        ) : !target ? (
          <div className="rounded-xl p-4 bg-[#001815] border border-dashed border-[#1E473D] text-center space-y-2">
            <div className="text-[12.5px] font-semibold text-[#F4F8F5]">
              No Collection Target Configured
            </div>
            <p className="text-[11.5px] text-[#899C95] leading-relaxed">
              Collected this month: <span className="text-[#B5FF43] font-semibold">{formatZar(collectedThisMonth)}</span>. Configure an optional monthly target to track progress.
            </p>
            {user.role === 'admin' && (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="mt-1 px-3.5 py-1.5 rounded-lg bg-[#B5FF43] text-[#001B18] text-[11.5px] font-semibold cursor-pointer"
              >
                Configure Target
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-[22px] font-bold text-[#F4F8F5] tabular-nums">
                  {formatZar(collectedThisMonth)}
                </span>
                <span className="text-[12px] font-semibold text-[#B5FF43] tabular-nums">
                  {pct}%
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full rounded-full bg-[#001310] border border-[#183A32] overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#70ECA3] to-[#B5FF43] transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11.5px]">
              <div className="rounded-xl p-2.5 bg-[#001815] border border-[#183A32]/75">
                <div className="text-[#899C95] text-[10.5px]">Monthly Target</div>
                <div className="mt-0.5 font-semibold text-[#F4F8F5] tabular-nums">
                  {formatZar(target)}
                </div>
              </div>
              <div className="rounded-xl p-2.5 bg-[#001815] border border-[#183A32]/75">
                <div className="text-[#899C95] text-[10.5px]">Outstanding</div>
                <div className="mt-0.5 font-semibold text-[#70ECA3] tabular-nums">
                  {formatZar(outstanding)}
                </div>
              </div>
            </div>

            <p className="text-[10.5px] text-[#6B857C]">
              Progress reflects contributions logged during the current calendar month.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
