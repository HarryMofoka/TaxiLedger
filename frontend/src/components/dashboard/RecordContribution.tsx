import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Lock,
  PlusCircle,
  Search,
  Wallet,
} from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { useWallet } from '../../context/WalletContext';
import {
  AVALANCHE_FUJI,
  getExplorerTxUrl,
  IS_CONTRACT_DEPLOYED,
  TAXILEDGER_CONTRACT_ADDRESS,
} from '../../lib/avalanche';
import { formatZar, shortenHash } from '../../lib/format';
import { ContributionType } from '../../types/ledger';
import { ConfirmationDialog } from '../shared/ConfirmationDialog';

const CONTRIBUTION_TYPES: ContributionType[] = [
  'Monthly contribution',
  'Weekly contribution',
  'Special levy',
  'Other',
];

const QUICK_AMOUNTS = [250, 500, 1200, 2000];

export const RecordContribution: React.FC = () => {
  const { operators, addContribution, user, addToast } = useLedger();
  const { address, isFuji, connect, switchToFuji, submitContributionTx } = useWallet();

  const [operatorSearch, setOperatorSearch] = useState('');
  const [selectedOperatorId, setSelectedOperatorId] = useState<string>(operators[0]?.id ?? '');
  const [amountInput, setAmountInput] = useState('500');
  const [contributionType, setContributionType] = useState<ContributionType>('Monthly contribution');
  const [paymentReference, setPaymentReference] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<{
    reference: string;
    txHash?: string;
    status: string;
  } | null>(null);

  const activeOperators = useMemo(
    () => operators.filter((o) => o.status === 'Active'),
    [operators]
  );

  const filteredOperators = useMemo(() => {
    const q = operatorSearch.trim().toLowerCase();
    if (!q) return activeOperators;
    return activeOperators.filter(
      (o) =>
        o.fullName.toLowerCase().includes(q) ||
        o.operatorCode.toLowerCase().includes(q) ||
        (o.vehicleReg?.toLowerCase().includes(q) ?? false)
    );
  }, [activeOperators, operatorSearch]);

  const effectiveOperator = useMemo(() => {
    return (
      activeOperators.find((o) => o.id === selectedOperatorId) ??
      filteredOperators[0] ??
      null
    );
  }, [activeOperators, filteredOperators, selectedOperatorId]);

  const parsedAmount = Number(amountInput);
  const isAdmin = user.role === 'admin';

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setLastResult(null);

    if (!isAdmin) {
      setFormError('Only authorised Association Administrators can record contributions.');
      return;
    }
    if (!effectiveOperator) {
      setFormError('Register or select an active taxi operator first.');
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError('Enter a valid positive contribution amount in ZAR.');
      return;
    }
    setConfirmOpen(true);
  };

  const handleConfirmSubmit = async () => {
    if (!effectiveOperator) return;
    setIsSubmitting(true);
    setFormError(null);

    try {
      // Path A: Contract deployed AND user connected on Avalanche Fuji -> real on-chain tx!
      if (IS_CONTRACT_DEPLOYED && address && isFuji) {
        const refToSend =
          paymentReference.trim() || `TL-${Date.now().toString().slice(-6)}`;
        const { txHash, receipt } = await submitContributionTx({
          reference: refToSend,
          operatorCode: effectiveOperator.operatorCode,
          amountZar: parsedAmount,
          contributionType,
        });

        const status =
          receipt.status === 'confirmed'
            ? 'Confirmed'
            : receipt.status === 'failed'
              ? 'Failed'
              : 'Pending';

        const saved = addContribution({
          operatorId: effectiveOperator.id,
          amountZar: parsedAmount,
          contributionType,
          paymentReference: paymentReference.trim() || undefined,
          description: description.trim() || undefined,
          status,
          txHash,
          blockNumber: receipt.blockNumber,
          chainId: AVALANCHE_FUJI.chainId,
          contractAddress: TAXILEDGER_CONTRACT_ADDRESS ?? undefined,
          onChainVerified: status === 'Confirmed',
          recordedByWallet: address,
        });

        if (saved.ok && saved.contribution) {
          setLastResult({
            reference: saved.contribution.reference,
            txHash,
            status,
          });
          addToast({
            variant: status === 'Confirmed' ? 'success' : status === 'Failed' ? 'error' : 'warning',
            title:
              status === 'Confirmed'
                ? `Confirmed on Avalanche Fuji (${saved.contribution.reference})`
                : status === 'Failed'
                  ? 'Blockchain transaction reverted'
                  : 'Transaction submitted (pending confirmation)',
            description: `Tx: ${shortenHash(txHash)}`,
          });
          setPaymentReference('');
          setDescription('');
        }
        setConfirmOpen(false);
        return;
      }

      // Path B: Contract not yet deployed (or off-chain draft) -> HONEST Off-Chain Draft only!
      // NEVER fabricate a transaction hash or mark as Confirmed on-chain.
      const saved = addContribution({
        operatorId: effectiveOperator.id,
        amountZar: parsedAmount,
        contributionType,
        paymentReference: paymentReference.trim() || undefined,
        description: description.trim() || undefined,
        status: 'Off-Chain Draft',
        onChainVerified: false,
        recordedByWallet: address ?? undefined,
      });

      if (!saved.ok || !saved.contribution) {
        setFormError(saved.error || 'Could not save contribution entry.');
        return;
      }

      setLastResult({
        reference: saved.contribution.reference,
        status: 'Off-Chain Draft',
      });
      addToast({
        variant: 'info',
        title: `Saved as Off-Chain Draft (${saved.contribution.reference})`,
        description:
          'TaxiLedger.sol is not yet deployed on Fuji. Entry saved locally without fabricating an on-chain hash.',
      });
      setPaymentReference('');
      setDescription('');
      setConfirmOpen(false);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Transaction submission was rejected or failed.';
      setFormError(msg);
      addToast({
        variant: 'error',
        title: 'Transaction not submitted',
        description: msg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="tl-card p-4 flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h3 className="text-[14.5px] font-semibold text-[#F4F8F5] whitespace-nowrap">
            Record Contribution
          </h3>
          <span
            title={
              IS_CONTRACT_DEPLOYED
                ? 'Configured TaxiLedger contract on Avalanche Fuji (43113)'
                : 'TaxiLedger.sol not yet deployed; entries save honestly as Off-Chain Drafts'
            }
            className={`text-[10px] font-medium px-2 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${
              IS_CONTRACT_DEPLOYED
                ? 'bg-[#63E99B]/10 border-[#63E99B]/30 text-[#63E99B]'
                : 'bg-[#F5CA67]/10 border-[#F5CA67]/30 text-[#F5CA67]'
            }`}
          >
            {IS_CONTRACT_DEPLOYED ? 'Fuji Ready' : 'Off-Chain Mode'}
          </span>
        </div>

        {!isAdmin ? (
          <div className="rounded-xl p-4 bg-[#001310] border border-[#183A32] text-center space-y-2 my-6">
            <Lock className="w-5 h-5 text-[#F5CA67] mx-auto" />
            <div className="text-[13px] font-semibold text-[#F4F8F5]">
              Administrator Access Required
            </div>
            <p className="text-[11.5px] text-[#899C95] leading-relaxed">
              Your current role (<span className="text-[#F4F8F5]">{user.title}</span>) cannot record
              association contributions. Only authorised administrators may submit ledger entries.
            </p>
          </div>
        ) : (
          <form onSubmit={handleOpenConfirm} className="space-y-3">
            {/* Searchable Operator Selector */}
            <div className="space-y-1.5">
              <label className="text-[11.5px] font-medium text-[#899C95] flex items-center justify-between">
                <span>Operator</span>
                {effectiveOperator && (
                  <span className="font-mono text-[10.5px] text-[#70ECA3]">
                    {effectiveOperator.operatorCode}
                  </span>
                )}
              </label>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#6A837B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={operatorSearch}
                  onChange={(e) => setOperatorSearch(e.target.value)}
                  placeholder="Filter operator by name or ID..."
                  className="w-full rounded-t-xl bg-[#001310] border border-[#183A32] border-b-0 pl-8 pr-3 py-1.5 text-[12px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#70ECA3]"
                />
              </div>

              <select
                value={effectiveOperator?.id ?? ''}
                onChange={(e) => setSelectedOperatorId(e.target.value)}
                aria-label="Select taxi operator"
                className="w-full rounded-b-xl bg-[#0B2924] border border-[#183A32] px-3 py-2 text-[12.5px] text-[#F4F8F5] focus:outline-none focus:border-[#B5FF43] cursor-pointer"
              >
                {filteredOperators.length === 0 ? (
                  <option value="">No active operators found</option>
                ) : (
                  filteredOperators.map((op) => (
                    <option key={op.id} value={op.id} className="bg-[#061F1C]">
                      {op.operatorCode} · {op.fullName}
                      {op.vehicleReg ? ` (${op.vehicleReg})` : ''}
                    </option>
                  ))
                )}
              </select>
            </div>

            {/* Contribution Amount (ZAR) */}
            <div className="space-y-1.5">
              <label htmlFor="contrib-amount" className="text-[11.5px] font-medium text-[#899C95] block">
                Contribution Amount (ZAR)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[13px] font-bold text-[#B5FF43]">
                  R
                </span>
                <input
                  id="contrib-amount"
                  type="number"
                  min="1"
                  step="any"
                  required
                  value={amountInput}
                  onChange={(e) => setAmountInput(e.target.value)}
                  placeholder="0.00"
                  className="w-full rounded-xl bg-[#001310] border border-[#183A32] pl-7 pr-12 py-2 text-[14px] font-semibold text-[#F4F8F5] tabular-nums focus:outline-none focus:border-[#B5FF43]"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] font-medium text-[#899C95]">
                  ZAR
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {QUICK_AMOUNTS.map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmountInput(String(val))}
                    className={`py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                      Number(amountInput) === val
                        ? 'bg-[#B5FF43]/15 border-[#B5FF43]/40 text-[#B5FF43]'
                        : 'bg-[#001310] border-[#183A32] text-[#899C95] hover:text-[#F4F8F5]'
                    }`}
                  >
                    R{val.toLocaleString('en-ZA')}
                  </button>
                ))}
              </div>
            </div>

            {/* Contribution Type */}
            <div className="space-y-1">
              <label htmlFor="contrib-type" className="text-[11.5px] font-medium text-[#899C95] block">
                Contribution Type
              </label>
              <select
                id="contrib-type"
                value={contributionType}
                onChange={(e) => setContributionType(e.target.value as ContributionType)}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[12.5px] text-[#F4F8F5] focus:outline-none focus:border-[#B5FF43] cursor-pointer"
              >
                {CONTRIBUTION_TYPES.map((t) => (
                  <option key={t} value={t} className="bg-[#061F1C]">
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Optional Payment Reference & Description */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                value={paymentReference}
                onChange={(e) => setPaymentReference(e.target.value)}
                placeholder="Ref (optional)"
                aria-label="Payment reference"
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-2.5 py-1.5 text-[12px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#70ECA3]"
              />
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Notes (optional)"
                aria-label="Contribution description"
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-2.5 py-1.5 text-[12px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#70ECA3]"
              />
            </div>

            {formError && (
              <div className="rounded-xl px-3 py-2 bg-[#F27676]/12 border border-[#F27676]/30 text-[11.5px] text-[#F27676] flex items-start gap-2">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] active:scale-[0.99] text-[#001B18] text-[13px] font-bold flex items-center justify-center gap-2 shadow-[0_6px_20px_-6px_rgba(181,255,67,0.45)] transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4 stroke-[2.3]" />
              <span>Record Contribution</span>
            </button>
          </form>
        )}
      </div>

      {/* Latest submission result feedback */}
      {lastResult && (
        <div className="mt-3 rounded-xl p-2.5 bg-[#0B2924] border border-[#245946] text-[11.5px] space-y-1">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 text-[#63E99B] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" /> {lastResult.reference}
            </span>
            <span className="text-[#899C95]">{lastResult.status}</span>
          </div>
          {lastResult.txHash ? (
            <a
              href={getExplorerTxUrl(lastResult.txHash)}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-[11px] text-[#B5FF43] hover:underline"
            >
              {shortenHash(lastResult.txHash)} <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <p className="text-[10.5px] text-[#899C95]">
              Stored off-chain pending TaxiLedger.sol deployment on Avalanche Fuji.
            </p>
          )}
        </div>
      )}

      {/* Confirmation Summary Modal */}
      <ConfirmationDialog
        open={confirmOpen}
        title="Confirm Contribution Recording"
        subtitle="Review payment details before recording."
        confirmLabel={
          IS_CONTRACT_DEPLOYED && address && isFuji
            ? 'Approve & Submit on Fuji'
            : 'Save as Off-Chain Draft'
        }
        isSubmitting={isSubmitting}
        onConfirm={() => void handleConfirmSubmit()}
        onCancel={() => setConfirmOpen(false)}
      >
        {effectiveOperator && (
          <div className="space-y-3 text-[12.5px]">
            <div className="rounded-xl p-3.5 bg-[#001310] border border-[#183A32] space-y-2">
              <div className="flex justify-between">
                <span className="text-[#899C95]">Operator</span>
                <span className="font-semibold text-[#F4F8F5]">
                  {effectiveOperator.fullName} ({effectiveOperator.operatorCode})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#899C95]">Amount</span>
                <span className="font-bold text-[#B5FF43] tabular-nums">
                  {formatZar(parsedAmount, true)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#899C95]">Type</span>
                <span className="text-[#F4F8F5]">{contributionType}</span>
              </div>
              {paymentReference.trim() && (
                <div className="flex justify-between">
                  <span className="text-[#899C95]">Reference</span>
                  <span className="font-mono text-[#F4F8F5]">{paymentReference.trim()}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#899C95]">Target Network</span>
                <span className="text-[#70ECA3]">
                  {AVALANCHE_FUJI.name} ({AVALANCHE_FUJI.chainId})
                </span>
              </div>
            </div>

            {!IS_CONTRACT_DEPLOYED ? (
              <div className="rounded-xl p-3 bg-[#F5CA67]/10 border border-[#F5CA67]/30 text-[11.5px] text-[#F5CA67] space-y-1">
                <div className="font-semibold flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" /> Smart Contract Deployment Required
                </div>
                <p className="text-[#E6D6A5] leading-relaxed">
                  <code className="font-mono">TaxiLedger.sol</code> is not yet deployed (`VITE_TAXILEDGER_CONTRACT_ADDRESS` is unset). Proceeding saves this as an honest{' '}
                  <strong>Off-Chain Draft</strong> — it will <strong>not</strong> be marked as confirmed on-chain.
                </p>
              </div>
            ) : !address ? (
              <div className="rounded-xl p-3 bg-[#0B2924] border border-[#1E473D] flex items-center justify-between gap-2 text-[12px]">
                <span className="text-[#C8DBD3]">Connect your wallet to sign on Avalanche Fuji.</span>
                <button
                  type="button"
                  onClick={() => void connect()}
                  className="px-3 py-1.5 rounded-lg bg-[#B5FF43] text-[#001B18] font-semibold text-[11.5px] inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Wallet className="w-3.5 h-3.5" /> Connect
                </button>
              </div>
            ) : !isFuji ? (
              <div className="rounded-xl p-3 bg-[#F5CA67]/10 border border-[#F5CA67]/30 flex items-center justify-between gap-2 text-[12px]">
                <span className="text-[#F5CA67]">Switch wallet to Avalanche Fuji (43113).</span>
                <button
                  type="button"
                  onClick={() => void switchToFuji()}
                  className="px-3 py-1.5 rounded-lg bg-[#F5CA67] text-[#001B18] font-semibold text-[11.5px] cursor-pointer shrink-0"
                >
                  Switch Network
                </button>
              </div>
            ) : null}
          </div>
        )}
      </ConfirmationDialog>
    </div>
  );
};
