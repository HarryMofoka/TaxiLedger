import React from 'react';
import {
  AlertTriangle,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Hash,
  Receipt,
  ShieldCheck,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { AVALANCHE_FUJI, getExplorerTxUrl } from '../../lib/avalanche';
import { formatDateTime, formatZar, shortenAddress } from '../../lib/format';
import { useRouter } from '../../lib/router';
import { Contribution } from '../../types/ledger';
import { StatusBadge } from '../shared/StatusBadge';

interface ContributionDetailsModalProps {
  contribution: Contribution | null;
  onClose: () => void;
}

export const ContributionDetailsModal: React.FC<ContributionDetailsModalProps> = ({
  contribution,
  onClose,
}) => {
  const { navigate } = useRouter();
  if (!contribution) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Contribution Details"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-[#061F1C] border border-[#1E473D] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#183A32] flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[13px] font-semibold text-[#B5FF43]">
                {contribution.reference}
              </span>
              <StatusBadge status={contribution.status} compact />
              {contribution.isDemo && <StatusBadge status="Demo" compact />}
            </div>
            <h3 className="mt-1 text-[17px] font-bold text-[#F4F8F5]">
              {formatZar(contribution.amountZar, true)} · {contribution.contributionType}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contribution details"
            className="p-1.5 rounded-lg text-[#899C95] hover:text-[#F4F8F5] hover:bg-[#0B2924] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto tl-scroll">
          {!contribution.onChainVerified && (
            <div className="rounded-xl p-3 bg-[#F5CA67]/10 border border-[#F5CA67]/25 flex items-start gap-2.5 text-[12px] text-[#F5CA67]">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Not confirmed on Avalanche Fuji yet.</span>{' '}
                <span className="text-[#E6D6A5]">
                  This entry is currently stored in the application ledger only. Only confirmed Fuji smart contract transactions display on-chain verification.
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px]">
            <div className="rounded-xl p-3 bg-[#001B18] border border-[#183A32]">
              <div className="text-[11px] text-[#899C95] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#70ECA3]" /> Operator
              </div>
              <div className="mt-1 font-semibold text-[#F4F8F5]">{contribution.operatorName}</div>
              <div className="text-[11.5px] text-[#899C95] font-mono">
                {contribution.operatorCode}
                {contribution.vehicleReg ? ` · ${contribution.vehicleReg}` : ''}
              </div>
            </div>

            <div className="rounded-xl p-3 bg-[#001B18] border border-[#183A32]">
              <div className="text-[11px] text-[#899C95] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-[#70ECA3]" /> Association
              </div>
              <div className="mt-1 font-semibold text-[#F4F8F5]">{contribution.associationName}</div>
              <div className="text-[11.5px] text-[#899C95] font-mono">
                {contribution.associationId}
              </div>
            </div>

            <div className="rounded-xl p-3 bg-[#001B18] border border-[#183A32]">
              <div className="text-[11px] text-[#899C95] flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#70ECA3]" /> Date Recorded
              </div>
              <div className="mt-1 font-medium text-[#F4F8F5]">{formatDateTime(contribution.date)}</div>
              <div className="text-[11.5px] text-[#899C95]">By {contribution.recordedBy}</div>
            </div>

            <div className="rounded-xl p-3 bg-[#001B18] border border-[#183A32]">
              <div className="text-[11px] text-[#899C95] flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-[#70ECA3]" /> Payment Reference
              </div>
              <div className="mt-1 font-medium text-[#F4F8F5]">
                {contribution.paymentReference || contribution.reference}
              </div>
              <div className="text-[11.5px] text-[#899C95]">{contribution.contributionType}</div>
            </div>
          </div>

          {contribution.description && (
            <div className="rounded-xl p-3 bg-[#001B18] border border-[#183A32]">
              <div className="text-[11px] text-[#899C95] mb-1">Notes / Description</div>
              <p className="text-[12.5px] text-[#D8E6E0] leading-relaxed">
                {contribution.description}
              </p>
            </div>
          )}

          {/* Blockchain Details Section */}
          <div className="rounded-xl p-3.5 bg-[#041714] border border-[#183A32] space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#70ECA3] flex items-center gap-1.5">
                <Hash className="w-3.5 h-3.5" /> Blockchain Verification Record
              </span>
              <span className="text-[11px] text-[#899C95]">
                {AVALANCHE_FUJI.name} ({AVALANCHE_FUJI.chainId})
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px]">
              <div>
                <span className="text-[#899C95] block text-[11px]">Confirmation Status</span>
                <span className="font-medium text-[#F4F8F5] inline-flex items-center gap-1 mt-0.5">
                  {contribution.onChainVerified ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#63E99B]" /> Confirmed On-Chain
                    </>
                  ) : (
                    'Awaiting On-Chain Submission'
                  )}
                </span>
              </div>
              <div>
                <span className="text-[#899C95] block text-[11px]">Recording Wallet</span>
                <span className="font-mono text-[#F4F8F5] inline-flex items-center gap-1 mt-0.5">
                  <Wallet className="w-3.5 h-3.5 text-[#70ECA3]" />
                  {contribution.recordedByWallet
                    ? shortenAddress(contribution.recordedByWallet)
                    : 'Off-chain entry'}
                </span>
              </div>
            </div>

            <div>
              <span className="text-[#899C95] block text-[11px]">Transaction Hash</span>
              {contribution.txHash ? (
                <div className="mt-1 flex items-center justify-between gap-2 bg-[#001310] border border-[#183A32] rounded-lg px-2.5 py-2">
                  <span className="font-mono text-[11px] text-[#F4F8F5] break-all">
                    {contribution.txHash}
                  </span>
                  <a
                    href={getExplorerTxUrl(contribution.txHash)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[11.5px] text-[#B5FF43] hover:underline shrink-0"
                  >
                    Explorer <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              ) : (
                <div className="mt-1 text-[12px] text-[#899C95] italic">
                  No on-chain transaction hash recorded yet.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 border-t border-[#183A32] bg-[#041815] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              const target = contribution.txHash || contribution.reference;
              onClose();
              navigate(`/verify?q=${encodeURIComponent(target)}`);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0B2924] hover:bg-[#10362F] border border-[#245946] text-[#B5FF43] text-[12px] font-semibold transition cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" /> Open in Verify Records
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-[#183A32] text-[#899C95] hover:text-[#F4F8F5] text-[12px] font-medium cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
