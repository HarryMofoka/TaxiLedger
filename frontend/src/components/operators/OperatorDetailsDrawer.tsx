import React from 'react';
import {
  ArrowLeft,
  Calendar,
  CarFront,
  MapPin,
  Phone,
  Receipt,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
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
      className="fixed inset-0 z-50 bg-[#001B18] text-[#F4F8F5] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Operator Profile Details"
    >
      {/* Full-Width Top Navigation Bar */}
      <header className="h-[64px] px-6 lg:px-10 border-b border-[#183A32] bg-[#001310] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#061F1C] hover:bg-[#0B2924] border border-[#183A32] text-[12.5px] font-medium text-[#C6DBD3] hover:text-[#F4F8F5] transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Operators
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[13px] font-bold text-[#B5FF43]">
                {operator.operatorCode}
              </span>
              <StatusBadge status={operator.status} compact />
            </div>
            <h2 className="text-[16px] font-bold text-[#F4F8F5] truncate">{operator.fullName}</h2>
          </div>
        </div>

        {user.role === 'admin' && (
          <button
            type="button"
            onClick={() => toggleOperatorStatus(operator.id)}
            className="px-4 py-2 rounded-xl bg-[#0B2924] hover:bg-[#10362F] border border-[#1E473D] text-[12.5px] font-medium text-[#F4F8F5] inline-flex items-center gap-2 cursor-pointer shrink-0"
          >
            <span>Set {operator.status === 'Active' ? 'Inactive' : 'Active'}</span>
            {operator.status === 'Active' ? (
              <ToggleRight className="w-5 h-5 text-[#63E99B]" />
            ) : (
              <ToggleLeft className="w-5 h-5 text-[#899C95]" />
            )}
          </button>
        )}
      </header>

      {/* Full-Screen Two-Column Profile & Contribution History */}
      <div className="flex-1 overflow-y-auto tl-scroll p-6 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Summary & Profile Metadata */}
          <div className="lg:col-span-4 space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div className="tl-card-elevated p-4">
                <div className="text-[11.5px] text-[#899C95]">Total Contributions</div>
                <div className="mt-1.5 text-[24px] font-bold text-[#B5FF43] tabular-nums">
                  {formatZar(totalPaid)}
                </div>
              </div>
              <div className="tl-card p-4">
                <div className="text-[11.5px] text-[#899C95]">Recorded Payments</div>
                <div className="mt-1.5 text-[24px] font-bold text-[#F4F8F5] tabular-nums">
                  {contributions.length}
                </div>
              </div>
            </div>

            <div className="tl-card p-5 space-y-3.5 text-[13px]">
              <h3 className="text-[14px] font-semibold text-[#F4F8F5] border-b border-[#183A32] pb-2.5">
                Operator Details
              </h3>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#899C95] inline-flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#70ECA3]" /> Contact
                </span>
                <span className="text-[#F4F8F5] font-medium">{operator.contactNumber}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#899C95] inline-flex items-center gap-2">
                  <CarFront className="w-4 h-4 text-[#70ECA3]" /> Vehicle Reg
                </span>
                <span className="text-[#F4F8F5] font-mono">{operator.vehicleReg || 'Not set'}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#899C95] inline-flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#70ECA3]" /> Route
                </span>
                <span className="text-[#F4F8F5] text-right">{operator.route || 'Not assigned'}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[#899C95] inline-flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#70ECA3]" /> Registered
                </span>
                <span className="text-[#F4F8F5]">{formatDateShort(operator.registrationDate)}</span>
              </div>
              <div className="pt-2 border-t border-[#183A32]">
                <span className="text-[11px] text-[#899C95] block">Internal ID</span>
                <span className="font-mono text-[11.5px] text-[#70ECA3] break-all">{operator.id}</span>
              </div>
              {operator.notes && (
                <div className="pt-2 border-t border-[#183A32]">
                  <span className="text-[11px] text-[#899C95] block mb-1">Notes</span>
                  <p className="text-[12.5px] text-[#C6DBD3] leading-relaxed">{operator.notes}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Full Contribution History Table */}
          <div className="lg:col-span-8 tl-card overflow-hidden">
            <div className="px-5 py-4 border-b border-[#183A32] flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#F4F8F5] flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#B5FF43]" /> Contribution History & Verification References
              </h3>
              <span className="text-[12px] text-[#899C95]">{contributions.length} records</span>
            </div>

            {contributions.length === 0 ? (
              <div className="p-10 text-center text-[13px] text-[#899C95]">
                No contributions recorded for {operator.fullName} yet.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[13px] min-w-[620px]">
                  <thead>
                    <tr className="border-b border-[#183A32] bg-[#041815] text-[11px] uppercase text-[#899C95]">
                      <th className="py-3 px-4">Reference</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-4 text-right">Verify</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#183A32]/70">
                    {contributions.map((c) => (
                      <tr key={c.id} className="hover:bg-[#0B2924]/60">
                        <td className="py-3 px-4 font-mono font-semibold text-[#B5FF43]">
                          {c.reference}
                        </td>
                        <td className="py-3 px-4 text-[#C6DBD3]">{c.contributionType}</td>
                        <td className="py-3 px-4 text-[#899C95]">{formatDateShort(c.date)}</td>
                        <td className="py-3 px-4">
                          <StatusBadge status={c.status} compact />
                        </td>
                        <td className="py-3 px-4 text-right font-bold text-[#F4F8F5] tabular-nums">
                          {formatZar(c.amountZar)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              navigate(`/verify?q=${encodeURIComponent(c.txHash || c.reference)}`);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B2924] hover:bg-[#123A32] border border-[#1E473D] text-[11.5px] text-[#70ECA3] font-medium cursor-pointer"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" /> Verify
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
