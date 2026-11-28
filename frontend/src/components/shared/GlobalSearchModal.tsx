import React, { useMemo, useState } from 'react';
import { ArrowRight, Receipt, Search, ShieldCheck, Users, X } from 'lucide-react';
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
    if (!q) return operators.slice(0, 3);
    return operators
      .filter(
        (o) =>
          o.fullName.toLowerCase().includes(q) ||
          o.operatorCode.toLowerCase().includes(q) ||
          (o.vehicleReg?.toLowerCase().includes(q) ?? false)
      )
      .slice(0, 4);
  }, [operators, q]);

  const matchedContributions = useMemo(() => {
    if (!q) return contributions.slice(0, 3);
    return contributions
      .filter(
        (c) =>
          c.reference.toLowerCase().includes(q) ||
          c.operatorName.toLowerCase().includes(q) ||
          c.operatorCode.toLowerCase().includes(q) ||
          (c.txHash?.toLowerCase().includes(q) ?? false)
      )
      .slice(0, 4);
  }, [contributions, q]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 p-4 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Global search"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl rounded-2xl bg-[#061F1C] border border-[#1E473D] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3.5 border-b border-[#183A32]">
          <Search className="w-4 h-4 text-[#B5FF43] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search operators, contribution references, plates, or 0x tx hashes..."
            className="flex-1 bg-transparent text-[13.5px] text-[#F4F8F5] placeholder:text-[#899C95] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1 rounded-lg text-[#899C95] hover:text-[#F4F8F5] hover:bg-[#0B2924] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4 max-h-[65vh] overflow-y-auto tl-scroll">
          {q && (
            <button
              type="button"
              onClick={() => {
                onClose();
                navigate(`/verify?q=${encodeURIComponent(query.trim())}`);
              }}
              className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#0B2924] hover:bg-[#11362F] border border-[#1E473D] text-left transition cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#B5FF43]" />
                <span className="text-[12.5px] text-[#F4F8F5]">
                  Verify <span className="font-mono text-[#B5FF43]">{query.trim()}</span> on Avalanche Fuji
                </span>
              </div>
              <ArrowRight className="w-3.5 h-3.5 text-[#899C95]" />
            </button>
          )}

          <div>
            <div className="text-[10.5px] uppercase tracking-wider font-semibold text-[#899C95] mb-2 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#70ECA3]" /> Operators
            </div>
            {matchedOperators.length === 0 ? (
              <p className="text-[12px] text-[#899C95] px-2 py-1">No matching operators.</p>
            ) : (
              <div className="space-y-1">
                {matchedOperators.map((op) => (
                  <button
                    key={op.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/operators?operator=${encodeURIComponent(op.id)}`);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#0B2924] text-left transition cursor-pointer"
                  >
                    <div>
                      <div className="text-[12.5px] font-medium text-[#F4F8F5]">{op.fullName}</div>
                      <div className="text-[11px] text-[#899C95]">
                        {op.operatorCode} {op.vehicleReg ? `· ${op.vehicleReg}` : ''}
                      </div>
                    </div>
                    <span className="text-[11px] text-[#70ECA3]">{op.status}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="text-[10.5px] uppercase tracking-wider font-semibold text-[#899C95] mb-2 flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-[#70ECA3]" /> Contributions
            </div>
            {matchedContributions.length === 0 ? (
              <p className="text-[12px] text-[#899C95] px-2 py-1">No matching contributions.</p>
            ) : (
              <div className="space-y-1">
                {matchedContributions.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      onClose();
                      navigate(`/contributions?ref=${encodeURIComponent(c.reference)}`);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl hover:bg-[#0B2924] text-left transition cursor-pointer"
                  >
                    <div>
                      <div className="text-[12.5px] font-medium text-[#F4F8F5]">
                        {c.reference} · {c.operatorName}
                      </div>
                      <div className="text-[11px] text-[#899C95]">{c.contributionType}</div>
                    </div>
                    <span className="text-[12px] font-semibold text-[#B5FF43] tabular-nums">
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
