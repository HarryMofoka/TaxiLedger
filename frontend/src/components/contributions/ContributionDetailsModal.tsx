import React from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  ExternalLink,
  Hash,
  Receipt,
  ShieldCheck,
  User,
  Wallet,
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
      className="fixed inset-0 z-50 bg-[#001B18] text-[#F4F8F5] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Contribution Details"
    >
      {/* Full-Width Top Navigation Bar */}
      <header className="h-[64px] px-6 lg:px-10 border-b border-[#183A32] bg-[#001310] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#061F1C] hover:bg-[#0B2924] border border-[#183A32] text-[12.5px] font-medium text-[#C6DBD3] hover:text-[#F4F8F5] transition cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" /> Back
          </button>
          <div className="flex items-center gap-2.5 flex-wrap min-w-0">
            <span className="font-mono text-[14px] font-bold text-[#B5FF43]">
              {contribution.reference}
            </span>
            <StatusBadge status={contribution.status} compact />
            {contribution.isDemo && <StatusBadge status="Demo" compact />}
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            const target = contribution.txHash || contribution.reference;
            onClose();
            navigate(`/verify?q=${encodeURIComponent(target)}`);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[12.5px] font-bold transition cursor-pointer shrink-0"
        >
          <ShieldCheck className="w-4 h-4" /> Verify on Avalanche Fuji
        </button>
      </header>

      {/* Full-Screen Receipt Content */}
      <div className="flex-1 overflow-y-auto tl-scroll p-6 lg:p-10 space-y-6">
        {/* Top Amount Banner */}
        <div className="tl-card-elevated p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-[12px] uppercase tracking-wider text-[#899C95]">
              Recorded Contribution Amount
            </div>
            <div className="mt-1 text-[34px] sm:text-[40px] font-extrabold text-[#B5FF43] tabular-nums leading-none">
              {formatZar(contribution.amountZar, true)}
            </div>
            <div className="mt-2 text-[13.5px] text-[#C6DBD3]">
              {contribution.contributionType} · Logged {formatDateTime(contribution.date)}
            </div>
          </div>

          <div className="text-left sm:text-right space-y-1">
            <div className="text-[11.5px] text-[#899C95]">Blockchain Network</div>
            <div className="text-[14px] font-semibold text-[#F4F8F5]">
              {AVALANCHE_FUJI.name} ({AVALANCHE_FUJI.chainId})
            </div>
          </div>
        </div>

        {!contribution.onChainVerified && (
          <div className="rounded-2xl p-4 bg-[#F5CA67]/10 border border-[#F5CA67]/25 flex items-start gap-3 text-[13px] text-[#F5CA67]">
            <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Not confirmed on Avalanche Fuji yet.</span>{' '}
              <span className="text-[#E6D6A5]">
                This entry is currently stored in the application ledger only. Only confirmed Fuji smart contract transactions display on-chain verification.
              </span>
            </div>
          </div>
        )}

        {/* 4-Column Full-Width Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-[13px]">
          <div className="tl-card p-4">
            <div className="text-[11.5px] text-[#899C95] flex items-center gap-1.5">
              <User className="w-4 h-4 text-[#70ECA3]" /> Operator
            </div>
            <div className="mt-2 font-semibold text-[15px] text-[#F4F8F5]">
              {contribution.operatorName}
            </div>
            <div className="text-[12px] text-[#899C95] font-mono mt-0.5">
              {contribution.operatorCode}
              {contribution.vehicleReg ? ` · ${contribution.vehicleReg}` : ''}
            </div>
          </div>

          <div className="tl-card p-4">
            <div className="text-[11.5px] text-[#899C95] flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-[#70ECA3]" /> Association
            </div>
            <div className="mt-2 font-semibold text-[15px] text-[#F4F8F5]">
              {contribution.associationName}
            </div>
            <div className="text-[12px] text-[#899C95] font-mono mt-0.5 truncate">
              {contribution.associationId}
            </div>
          </div>

          <div className="tl-card p-4">
            <div className="text-[11.5px] text-[#899C95] flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-[#70ECA3]" /> Recording Administrator
            </div>
            <div className="mt-2 font-semibold text-[15px] text-[#F4F8F5]">
              {contribution.recordedBy}
            </div>
            <div className="text-[12px] text-[#899C95] mt-0.5">
              {formatDateTime(contribution.date)}
            </div>
          </div>

          <div className="tl-card p-4">
            <div className="text-[11.5px] text-[#899C95] flex items-center gap-1.5">
              <Receipt className="w-4 h-4 text-[#70ECA3]" /> Payment Reference
            </div>
            <div className="mt-2 font-semibold font-mono text-[15px] text-[#B5FF43]">
              {contribution.paymentReference || contribution.reference}
            </div>
            <div className="text-[12px] text-[#899C95] mt-0.5">{contribution.contributionType}</div>
          </div>
        </div>

        {/* Notes + Blockchain Proof Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 tl-card p-5 space-y-2">
            <h3 className="text-[14px] font-semibold text-[#F4F8F5]">Description & Notes</h3>
            <p className="text-[13px] text-[#C6DBD3] leading-relaxed">
              {contribution.description || 'No additional notes were attached to this contribution record.'}
            </p>
          </div>

          <div className="lg:col-span-7 tl-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold uppercase tracking-wider text-[#70ECA3] flex items-center gap-2">
                <Hash className="w-4 h-4" /> Blockchain Verification Evidence
              </h3>
              <span className="text-[12px] text-[#899C95]">Chain ID {AVALANCHE_FUJI.chainId}</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-[13px]">
              <div className="p-3.5 rounded-xl bg-[#001815] border border-[#183A32]">
                <span className="text-[#899C95] block text-[11px]">Confirmation Status</span>
                <span className="font-semibold text-[#F4F8F5] inline-flex items-center gap-1.5 mt-1">
                  {contribution.onChainVerified ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#63E99B]" /> Confirmed On-Chain
                    </>
                  ) : (
                    'Awaiting On-Chain Submission'
                  )}
                </span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#001815] border border-[#183A32]">
                <span className="text-[#899C95] block text-[11px]">Recording Wallet</span>
                <span className="font-mono text-[#F4F8F5] inline-flex items-center gap-1.5 mt-1">
                  <Wallet className="w-4 h-4 text-[#70ECA3]" />
                  {contribution.recordedByWallet
                    ? shortenAddress(contribution.recordedByWallet)
                    : 'Off-chain entry'}
                </span>
              </div>
            </div>

            <div>
              <span className="text-[#899C95] block text-[11.5px] mb-1.5">Transaction Hash</span>
              {contribution.txHash ? (
                <div className="flex items-center justify-between gap-3 bg-[#001310] border border-[#183A32] rounded-xl px-4 py-3">
                  <span className="font-mono text-[12px] text-[#F4F8F5] break-all">
                    {contribution.txHash}
                  </span>
                  <a
                    href={getExplorerTxUrl(contribution.txHash)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-[12.5px] text-[#B5FF43] hover:underline font-semibold shrink-0"
                  >
                    Open Explorer <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-[#001310] border border-[#183A32] text-[12.5px] text-[#899C95]">
                  No on-chain transaction hash recorded for this entry yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
