import React from 'react';
import {
  Calendar,
  CarFront,
  MapPin,
  Phone,
  Receipt,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  X,
} from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { formatDateShort, formatZar } from '../../lib/format';
import { useRouter } from '../../lib/router';
import { Contribution, Operator } from '../../types/ledger';
import { StatusBadge } from '../shared/StatusBadge';

interface OperatorDetailsDrawerProps {
  operator: Operator | null;
  contributions: Contribution[];
  onClose: () => void;
}

export const OperatorDetailsDrawer: React.FC<OperatorDetailsDrawerProps> = ({
  operator,
  contributions,
  onClose,
}) => {
  const { toggleOperatorStatus, user } = useLedger();
  const { navigate } = useRouter();

  if (!operator) return null;

  const totalPaid = contributions
    .filter((c) => c.status !== 'Failed')
    .reduce((acc, c) => acc + c.amountZar, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Operator Profile Details"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#061F1C] border-l border-[#1E473D] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#183A32] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[12px] font-semibold text-[#B5FF43]">
                {operator.operatorCode}
              </span>
              <StatusBadge status={operator.status} compact />
            </div>
            <h3 className="mt-1 text-[17px] font-bold text-[#F4F8F5]">{operator.fullName}</h3>
            <p className="text-[11px] text-[#899C95] font-mono">Internal ID: {operator.id}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close operator details"
            className="p-1.5 rounded-lg text-[#899C95] hover:text-[#F4F8F5] hover:bg-[#0B2924] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto tl-scroll p-5 space-y-5">
          {/* Summary Stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl p-3 bg-[#001B18] border border-[#183A32]">
              <div className="text-[11px] text-[#899C95]">Total Contributions</div>
              <div className="mt-1 text-[18px] font-bold text-[#B5FF43] tabular-nums">
                {formatZar(totalPaid)}
              </div>
            </div>
            <div className="rounded-xl p-3 bg-[#001B18] border border-[#183A32]">
              <div className="text-[11px] text-[#899C95]">Recorded Payments</div>
              <div className="mt-1 text-[18px] font-bold text-[#F4F8F5] tabular-nums">
                {contributions.length}
              </div>
            </div>
          </div>

          {/* Contact & Vehicle Info */}
          <div className="rounded-xl p-4 bg-[#001815] border border-[#183A32] space-y-2.5 text-[12.5px]">
            <div className="flex items-center justify-between">
              <span className="text-[#899C95] inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#70ECA3]" /> Contact
              </span>
              <span className="text-[#F4F8F5] font-medium">{operator.contactNumber}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#899C95] inline-flex items-center gap-1.5">
                <CarFront className="w-3.5 h-3.5 text-[#70ECA3]" /> Vehicle Reg
              </span>
              <span className="text-[#F4F8F5] font-mono">{operator.vehicleReg || 'Not set'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#899C95] inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#70ECA3]" /> Route
              </span>
              <span className="text-[#F4F8F5] text-right">{operator.route || 'Not assigned'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#899C95] inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#70ECA3]" /> Registered
              </span>
              <span className="text-[#F4F8F5]">{formatDateShort(operator.registrationDate)}</span>
            </div>
            {operator.notes && (
              <div className="pt-2 border-t border-[#183A32] text-[12px] text-[#A8C6BC]">
                {operator.notes}
              </div>
            )}
          </div>

          {/* Status Toggle */}
          {user.role === 'admin' && (
            <button
              type="button"
              onClick={() => toggleOperatorStatus(operator.id)}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0B2924] hover:bg-[#10362F] border border-[#1E473D] text-[12.5px] font-medium text-[#F4F8F5] flex items-center justify-between cursor-pointer"
            >
              <span>
                Mark Operator as {operator.status === 'Active' ? 'Inactive' : 'Active'}
              </span>
              {operator.status === 'Active' ? (
                <ToggleRight className="w-5 h-5 text-[#63E99B]" />
              ) : (
                <ToggleLeft className="w-5 h-5 text-[#899C95]" />
              )}
            </button>
          )}

          {/* Contribution History */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <h4 className="text-[13px] font-semibold text-[#F4F8F5] flex items-center gap-1.5">
                <Receipt className="w-4 h-4 text-[#B5FF43]" /> Contribution History
              </h4>
            </div>

            {contributions.length === 0 ? (
              <p className="text-[12px] text-[#899C95] rounded-xl p-4 bg-[#001815] border border-[#183A32] text-center">
                No contributions recorded for this operator yet.
              </p>
            ) : (
              <div className="space-y-2">
                {contributions.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl p-3 bg-[#001815] border border-[#183A32] space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[12px] font-semibold text-[#F4F8F5]">
                        {c.reference}
                      </span>
                      <span className="font-bold text-[13px] text-[#B5FF43] tabular-nums">
                        {formatZar(c.amountZar)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#899C95]">
                      <span>
                        {c.contributionType} · {formatDateShort(c.date)}
                      </span>
                      <StatusBadge status={c.status} compact />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        navigate(`/verify?q=${encodeURIComponent(c.txHash || c.reference)}`);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] text-[#70ECA3] hover:text-[#B5FF43] pt-0.5 cursor-pointer"
                    >
                      <ShieldCheck className="w-3 h-3" /> Verify reference
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
