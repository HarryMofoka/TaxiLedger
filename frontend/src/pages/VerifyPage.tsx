import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileWarning,
  HelpCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { LoadingState } from '../components/shared/LoadingState';
import { useLedger } from '../context/LedgerContext';
import {
  AVALANCHE_FUJI,
  fetchFujiTransactionVerification,
  getExplorerTxUrl,
  IS_CONTRACT_DEPLOYED,
  isValidReferenceFormat,
  isValidTxHash,
  TAXILEDGER_CONTRACT_ADDRESS,
} from '../lib/avalanche';
import { formatDateTime, formatZar, shortenAddress } from '../lib/format';
import { useRouter } from '../lib/router';
import { VerificationResult } from '../types/ledger';

export const VerifyPage: React.FC = () => {
  const { contributions, logVerificationActivity } = useLedger();
  const { queryParams } = useRouter();

  const initialQuery = queryParams.get('q') ?? '';
  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);

  const runVerification = useCallback(
    async (rawInput: string) => {
      const clean = rawInput.trim();
      if (!clean) {
        setResult({
          query: '',
          outcome: 'invalid',
          summary: 'Enter a reference or transaction hash',
          detail:
            'Provide a TaxiLedger contribution reference (e.g. TL-2026-0101) or a 66-character 0x Avalanche Fuji transaction hash.',
          checkedAt: new Date().toISOString(),
        });
        return;
      }

      const looksLikeHash = isValidTxHash(clean);
      const looksLikeRef = isValidReferenceFormat(clean);

      if (!looksLikeHash && !looksLikeRef) {
        setResult({
          query: clean,
          outcome: 'invalid',
          summary: 'Invalid reference or transaction hash format',
          detail:
            'Expected either a 66-character hex transaction hash (0x followed by 64 hex characters) or a TaxiLedger reference (TL-...).',
          checkedAt: new Date().toISOString(),
        });
        logVerificationActivity(clean, 'Invalid format');
        return;
      }

      setLoading(true);
      try {
        // Step 1: Lookup matching local application record (if any)
        const localMatch = contributions.find(
          (c) =>
            c.reference.toLowerCase() === clean.toLowerCase() ||
            c.paymentReference?.toLowerCase() === clean.toLowerCase() ||
            c.txHash?.toLowerCase() === clean.toLowerCase()
        );

        const hashToQuery = looksLikeHash ? clean : localMatch?.txHash;

        // Step 2: If no blockchain tx hash exists at all
        if (!hashToQuery) {
          if (localMatch) {
            setResult({
              query: clean,
              outcome: 'offchain_only',
              summary: 'Application Record Only — Not Verified On-Chain',
              detail:
                'A matching entry exists in the local application ledger, but it has NO confirmed Avalanche Fuji transaction hash. TaxiLedger never displays a green blockchain-verified badge without live on-chain evidence.',
              checkedAt: new Date().toISOString(),
              localRecord: localMatch,
            });
            logVerificationActivity(clean, 'Off-chain record only');
          } else {
            setResult({
              query: clean,
              outcome: 'not_found',
              summary: 'Record Not Found',
              detail:
                'No matching contribution reference was found in the application directory, and no 0x transaction hash was supplied to query Avalanche Fuji.',
              checkedAt: new Date().toISOString(),
            });
            logVerificationActivity(clean, 'Not found');
          }
          return;
        }

        // Step 3: Query real Avalanche Fuji C-Chain RPC
        const onChain = await fetchFujiTransactionVerification(hashToQuery);

        if (!onChain) {
          setResult({
            query: clean,
            outcome: 'not_found',
            summary: 'Transaction Not Found on Avalanche Fuji',
            detail:
              'Direct JSON-RPC query to Avalanche Fuji C-Chain (43113) returned no transaction or receipt for this hash.',
            checkedAt: new Date().toISOString(),
            localRecord: localMatch,
            explorerUrl: getExplorerTxUrl(hashToQuery),
          });
          logVerificationActivity(clean, 'Not found on Fuji', hashToQuery);
          return;
        }

        if (onChain.status === 'pending') {
          setResult({
            query: clean,
            outcome: 'pending',
            summary: 'Transaction Pending Confirmation',
            detail:
              'The transaction was found on Avalanche Fuji C-Chain but has not yet been mined into a confirmed block.',
            checkedAt: new Date().toISOString(),
            localRecord: localMatch,
            onChain,
            explorerUrl: getExplorerTxUrl(hashToQuery),
          });
          logVerificationActivity(clean, 'Pending on Fuji', hashToQuery);
          return;
        }

        if (onChain.status === 'failed') {
          setResult({
            query: clean,
            outcome: 'failed',
            summary: 'Blockchain Transaction Failed (Reverted)',
            detail:
              'The transaction receipt on Avalanche Fuji C-Chain returned status 0x0 (execution reverted). This payment is NOT confirmed.',
            checkedAt: new Date().toISOString(),
            localRecord: localMatch,
            onChain,
            explorerUrl: getExplorerTxUrl(hashToQuery),
          });
          logVerificationActivity(clean, 'Failed on Fuji', hashToQuery);
          return;
        }

        // Confirmed on Fuji! Check contract match honestly.
        if (TAXILEDGER_CONTRACT_ADDRESS && onChain.contractMatchesConfigured === false) {
          setResult({
            query: clean,
            outcome: 'invalid',
            summary: 'Confirmed Fuji Transaction — Contract Address Mismatch',
            detail: `Transaction succeeded on Fuji block #${onChain.blockNumber ?? '?'}, but target address (${shortenAddress(onChain.to)}) does not match the configured TaxiLedger contract (${shortenAddress(TAXILEDGER_CONTRACT_ADDRESS)}).`,
            checkedAt: new Date().toISOString(),
            localRecord: localMatch,
            onChain,
            explorerUrl: getExplorerTxUrl(hashToQuery),
          });
          logVerificationActivity(clean, 'Contract mismatch', hashToQuery);
          return;
        }

        setResult({
          query: clean,
          outcome: 'verified',
          summary: TAXILEDGER_CONTRACT_ADDRESS
            ? 'Verified on Avalanche Fuji TaxiLedger Contract'
            : 'Confirmed on Avalanche Fuji C-Chain (Raw Receipt Verified)',
          detail: TAXILEDGER_CONTRACT_ADDRESS
            ? `Confirmed on Avalanche Fuji block #${onChain.blockNumber ?? '?'} targeting the configured TaxiLedger contract.`
            : `Confirmed on Avalanche Fuji block #${onChain.blockNumber ?? '?'}. Note: VITE_TAXILEDGER_CONTRACT_ADDRESS is not yet configured, so contract event-signature matching requires deploying TaxiLedger.sol.`,
          checkedAt: new Date().toISOString(),
          localRecord: localMatch,
          onChain,
          explorerUrl: getExplorerTxUrl(hashToQuery),
        });
        logVerificationActivity(clean, 'Verified on Fuji', hashToQuery);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to reach Avalanche Fuji RPC.';
        setResult({
          query: clean,
          outcome: 'failed',
          summary: 'Blockchain Verification Request Failed',
          detail: `Could not query Avalanche Fuji RPC (${AVALANCHE_FUJI.rpcUrl}): ${message}`,
          checkedAt: new Date().toISOString(),
        });
      } finally {
        setLoading(false);
      }
    },
    [contributions, logVerificationActivity]
  );

  useEffect(() => {
    if (initialQuery) {
      void runVerification(initialQuery);
    }
  }, [initialQuery, runVerification]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runVerification(query);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header Banner */}
      <div className="tl-card-elevated p-5 sm:p-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#B5FF43]/12 border border-[#B5FF43]/30 text-[#B5FF43] text-[11.5px] font-semibold">
          <ShieldCheck className="w-3.5 h-3.5" />
          Public On-Chain Verification · Avalanche Fuji C-Chain ({AVALANCHE_FUJI.chainId})
        </div>

        <h2 className="mt-3 text-[24px] font-bold text-[#F4F8F5] tracking-tight">
          Verify a Payment
        </h2>
        <p className="mt-1 text-[13.5px] text-[#899C95] max-w-2xl leading-relaxed">
          Independently verify whether a contribution record exists on the Avalanche blockchain.
          Direct JSON-RPC checks verify live Fuji receipts without trusting a local spreadsheet.
        </p>

        {/* Verification Form */}
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#70ECA3] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter contribution reference or transaction hash"
              aria-label="Enter contribution reference or transaction hash"
              className="w-full rounded-xl bg-[#001310] border border-[#1E473D] pl-10 pr-4 py-3 text-[13.5px] font-mono text-[#F4F8F5] placeholder:font-sans placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] disabled:opacity-60 text-[#001B18] text-[13.5px] font-bold transition cursor-pointer shrink-0"
          >
            {loading ? 'Verifying...' : 'Verify Record'}
          </button>
        </form>

        {/* Quick Inspect Chips */}
        {contributions.length > 0 && (
          <div className="mt-3 flex items-center gap-2 flex-wrap text-[11.5px]">
            <span className="text-[#899C95]">Test with recent entry:</span>
            {contributions.slice(0, 3).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  const val = c.txHash || c.reference;
                  setQuery(val);
                  void runVerification(val);
                }}
                className="px-2.5 py-1 rounded-lg bg-[#001310] hover:bg-[#0B2924] border border-[#183A32] font-mono text-[11px] text-[#70ECA3] cursor-pointer"
              >
                {c.reference}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Contract Deployment Transparency Notice */}
      {!IS_CONTRACT_DEPLOYED && (
        <div className="rounded-2xl p-4 bg-[#061F1C] border border-[#F5CA67]/30 flex items-start gap-3 text-[12.5px]">
          <AlertTriangle className="w-5 h-5 text-[#F5CA67] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div className="font-semibold text-[#F5CA67]">
              Smart Contract Integration Notice (`TaxiLedger.sol` Pending Deployment)
            </div>
            <p className="text-[#C6DBD3] leading-relaxed">
              The repository currently contains the starter contract (<code className="font-mono text-[#F4F8F5]">contracts/Starter.sol</code>). Live raw Avalanche Fuji (<code className="font-mono">43113</code>) transaction receipts are queried directly via RPC, while event-level <code className="font-mono">ContributionRecorded</code> verification will activate automatically once <code className="font-mono">TaxiLedger.sol</code> is deployed and <code className="font-mono">VITE_TAXILEDGER_CONTRACT_ADDRESS</code> is configured.
            </p>
          </div>
        </div>
      )}

      {/* Loading Indicator */}
      {loading && (
        <div className="tl-card p-6">
          <LoadingState label="Querying Avalanche Fuji C-Chain RPC for transaction receipt..." />
        </div>
      )}

      {/* Result Card */}
      {!loading && result && (
        <div className="tl-card p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                result.outcome === 'verified'
                  ? 'bg-[#63E99B]/15 border-[#63E99B]/40 text-[#63E99B]'
                  : result.outcome === 'pending' || result.outcome === 'offchain_only'
                    ? 'bg-[#F5CA67]/15 border-[#F5CA67]/40 text-[#F5CA67]'
                    : result.outcome === 'not_found'
                      ? 'bg-[#899C95]/15 border-[#1E473D] text-[#899C95]'
                      : 'bg-[#F27676]/15 border-[#F27676]/40 text-[#F27676]'
              }`}
            >
              {result.outcome === 'verified' && <CheckCircle2 className="w-6 h-6" />}
              {result.outcome === 'pending' && <Clock className="w-6 h-6" />}
              {result.outcome === 'offchain_only' && <FileWarning className="w-6 h-6" />}
              {result.outcome === 'not_found' && <HelpCircle className="w-6 h-6" />}
              {result.outcome === 'invalid' && <ShieldAlert className="w-6 h-6" />}
              {result.outcome === 'failed' && <XCircle className="w-6 h-6" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-[16.5px] font-bold text-[#F4F8F5]">{result.summary}</h3>
                <span className="text-[11px] font-mono text-[#899C95]">
                  Checked {formatDateTime(result.checkedAt)}
                </span>
              </div>
              <p className="mt-1 text-[13px] text-[#C6DBD3] leading-relaxed">{result.detail}</p>
            </div>
          </div>

          {/* Local Record Details (if matched) */}
          {result.localRecord && (
            <div className="rounded-xl p-4 bg-[#001815] border border-[#183A32] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[12.5px]">
              <div>
                <div className="text-[11px] text-[#899C95]">Reference</div>
                <div className="font-mono font-semibold text-[#B5FF43]">
                  {result.localRecord.reference}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#899C95]">Amount</div>
                <div className="font-bold text-[#F4F8F5] tabular-nums">
                  {formatZar(result.localRecord.amountZar, true)}
                </div>
              </div>
              <div>
                <div className="text-[11px] text-[#899C95]">Association</div>
                <div className="text-[#F4F8F5] truncate">{result.localRecord.associationName}</div>
              </div>
              <div>
                <div className="text-[11px] text-[#899C95]">Recorded Date</div>
                <div className="text-[#F4F8F5]">{formatDateTime(result.localRecord.date)}</div>
              </div>
            </div>
          )}

          {/* On-Chain Evidence Details */}
          {result.onChain && (
            <div className="rounded-xl p-4 bg-[#041714] border border-[#1E473D] space-y-3 text-[12px]">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-[#70ECA3]">
                Live Avalanche Fuji C-Chain Evidence
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-[#899C95] block text-[11px]">Block Number</span>
                  <span className="font-mono text-[#F4F8F5] font-semibold">
                    {result.onChain.blockNumber ? `#${result.onChain.blockNumber}` : 'Pending'}
                  </span>
                </div>
                <div>
                  <span className="text-[#899C95] block text-[11px]">From Wallet</span>
                  <span className="font-mono text-[#F4F8F5]">
                    {shortenAddress(result.onChain.from)}
                  </span>
                </div>
                <div>
                  <span className="text-[#899C95] block text-[11px]">Contract / To</span>
                  <span className="font-mono text-[#F4F8F5]">
                    {shortenAddress(result.onChain.to)}
                  </span>
                </div>
              </div>
              <div>
                <span className="text-[#899C95] block text-[11px]">Transaction Hash</span>
                <div className="mt-1 flex items-center justify-between gap-2 bg-[#001310] border border-[#183A32] rounded-lg px-3 py-2">
                  <span className="font-mono text-[11.5px] text-[#F4F8F5] break-all">
                    {result.onChain.txHash}
                  </span>
                  {result.explorerUrl && (
                    <a
                      href={result.explorerUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#B5FF43] hover:underline font-semibold shrink-0"
                    >
                      Explorer <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
