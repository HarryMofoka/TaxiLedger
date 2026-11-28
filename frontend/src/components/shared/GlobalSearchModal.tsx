import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Receipt, Search, ShieldCheck, Users } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { formatZar } from '../../lib/format';
import { useRouter } from '../../lib/router';

interface GlobalSearchModalProps {
  open: boolean;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({ open, onClose }) => {
  const [query, setQuery] = useState('');
  const { operators, contributions } = useLedger();
  const { navigate } = useRouter();

  const q = query.trim().toLowerCase();

  const matchedOperators = useMemo(() => {
    if (!q) return operators.slice(0, 8);
    return operators.filter(
      (o) =>
        o.fullName.toLowerCase().includes(q) ||
        o.operatorCode.toLowerCase().includes(q) ||
        (o.vehicleReg?.toLowerCase().includes(q) ?? false)
    );
  }, [operators, q]);

  const matchedContributions = useMemo(() => {
    if (!q) return contributions.slice(0, 8);
    return contributions.filter(
      (c) =>
        c.reference.toLowerCase().includes(q) ||
        c.operatorName.toLowerCase().includes(q) ||
        c.operatorCode.toLowerCase().includes(q) ||
        (c.txHash?.toLowerCase().includes(q) ?? false)
    );
  }, [contributions, q]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#001B18] text-[#F4F8F5] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
    >
      {/* Full-Width Search Header */}
      <header className="px-6 lg:px-10 py-4 border-b border-[#183A32] bg-[#001310] flex items-center gap-4 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#061F1C] hover:bg-[#0B2924] border border-[#183A32] text-[12.5px] font-medium text-[#C6DBD3] hover:text-[#F4F8F5] cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-4 h-4" /> Close
        </button>

        <div className="flex-1 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#061F1C] border border-[#1E473D]">
          <Search className="w-4 h-4 text-[#B5FF43] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search operators, contribution references, vehicle plates, or 0x Avalanche Fuji tx hashes..."
            className="flex-1 bg-transparent text-[14px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none"
          />
        </div>
      </header>

      {/* Full-Screen Results Workspace */}
      <div className="flex-1 overflow-y-auto tl-scroll p-6 lg:p-10 space-y-6">
        {q && (
          <button
            type="button"
            onClick={() => {
              onClose();
              navigate(`/verify?q=${encodeURIComponent(query.trim())}`);
            }}
            className="w-full flex items-center justify-between px-5 py-4 rounded-2xl bg-[#0B2924] hover:bg-[#11362F] border border-[#B5FF43]/40 text-left transition cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#B5FF43]" />
              <span className="text-[14px] text-[#F4F8F5]">
                Verify <span className="font-mono font-bold text-[#B5FF43]">{query.trim()}</span> directly on Avalanche Fuji C-Chain
              </span>
            </div>
            <ArrowRight className="w-4 h-4 text-[#B5FF43]" />
          </button>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="tl-card p-5 space-y-3">
            <div className="text-[12px] uppercase tracking-wider font-semibold text-[#899C95] flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <Users className="w-4 h-4 text-[#70ECA3]" /> Operators
              </span>
              <span>{matchedOperators.length}</span>
            </div>
            {matchedOperators.length === 0 ? (
              <p className="text-[13px] text-[#899C95] py-4">No matching operators.</p>
            ) : (
              <div className="space-y-2">
                {matchedOperators.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/operators?operator=${encodeURIComponent(op.id)}`);
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#001815] hover:bg-[#0B2924] border border-[#183A32] text-left transition cursor-pointer"
                  >
                    <div>
                      <div className="text-[13.5px] font-semibold text-[#F4F8F5]">{op.fullName}</div>
                      <div className="text-[12px] text-[#899C95] font-mono">
                        {op.operatorCode} {op.vehicleReg ? `· ${op.vehicleReg}` : ''}
                      </div>
                    </div>
                    <span className="text-[12px] text-[#70ECA3] font-medium">{op.status}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="tl-card p-5 space-y-3">
            <div className="text-[12px] uppercase tracking-wider font-semibold text-[#899C95] flex items-center justify-between">
              <span className="inline-flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#70ECA3]" /> Contributions
              </span>
              <span>{matchedContributions.length}</span>
            </div>
            {matchedContributions.length === 0 ? (
              <p className="text-[13px] text-[#899C95] py-4">No matching contributions.</p>
            ) : (
              <div className="space-y-2">
                {matchedContributions.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/contributions?ref=${encodeURIComponent(c.reference)}`);
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-[#001815] hover:bg-[#0B2924] border border-[#183A32] text-left transition cursor-pointer"
                  >
                    <div>
                      <div className="text-[13.5px] font-semibold text-[#F4F8F5]">
                        {c.reference} · {c.operatorName}
                      </div>
                      <div className="text-[12px] text-[#899C95]">{c.contributionType}</div>
                    </div>
                    <span className="text-[13.5px] font-bold text-[#B5FF43] tabular-nums">
                      {formatZar(c.amountZar)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
