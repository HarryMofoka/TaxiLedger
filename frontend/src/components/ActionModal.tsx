import React, { useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Plus,
  Search,
  ShieldCheck,
  UserPlus,
  Wallet,
  X,
} from 'lucide-react';
import { ContributionRecord } from '../data/ledgerData';

export type ModalType = 'wallet' | 'record' | 'verify' | 'register' | null;

interface ActionModalProps {
  modalType: ModalType;
  onClose: () => void;
  walletAddress: string | null;
  onConnectWallet: (address: string) => void;
  onDisconnectWallet: () => void;
  contributions: ContributionRecord[];
  selectedReceipt: ContributionRecord | null;
  onSelectReceipt: (record: ContributionRecord | null) => void;
  onAddContribution: (plate: string, operatorName: string, amountZar: number) => ContributionRecord;
  onRegisterOperator: (name: string, plate: string, route: string) => void;
}

export const ActionModal: React.FC<ActionModalProps> = ({
  modalType,
  onClose,
  walletAddress,
  onConnectWallet,
  onDisconnectWallet,
  contributions,
  selectedReceipt,
  onSelectReceipt,
  onAddContribution,
  onRegisterOperator,
}) => {
  const [plate, setPlate] = useState('GP 0021');
  const [operatorName, setOperatorName] = useState('Sipho Dlamini');
  const [amount, setAmount] = useState('500');
  const [route, setRoute] = useState('Bree St ↔ Soweto');
  const [verifyQuery, setVerifyQuery] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!modalType) return null;

  const handleBrowserWallet = async () => {
    const eth = (window as unknown as { ethereum?: { request: (args: { method: string }) => Promise<string[]> } }).ethereum;
    if (eth) {
      try {
        const accounts = await eth.request({ method: 'eth_requestAccounts' });
        if (accounts[0]) {
          onConnectWallet(accounts[0]);
          setStatusMessage('Connected to browser wallet on Avalanche Fuji.');
          return;
        }
      } catch {
        setStatusMessage('Wallet connection cancelled — you can use the Demo Treasurer Wallet below.');
        return;
      }
    }
    onConnectWallet('0x742d35Cc6634C0532925a3b844Bc454e4438f44e');
    setStatusMessage('Demo Association Treasurer wallet connected (Avalanche Fuji Testnet).');
  };

  const handleRecordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!plate.trim() || !operatorName.trim() || Number.isNaN(numericAmount) || numericAmount <= 0) {
      return;
    }
    const created = onAddContribution(plate.trim().toUpperCase(), operatorName.trim(), numericAmount);
    onSelectReceipt(created);
    setStatusMessage(`Receipt ${created.id} recorded and confirmed on-chain.`);
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!operatorName.trim() || !plate.trim()) return;
    onRegisterOperator(operatorName.trim(), plate.trim().toUpperCase(), route.trim());
    setStatusMessage(`${operatorName.trim()} (${plate.trim().toUpperCase()}) registered to Johannesburg Central Taxi Association.`);
  };

  const matchingReceipt =
    selectedReceipt ||
    contributions.find(
      (c) =>
        verifyQuery.trim() &&
        (c.id.toLowerCase().includes(verifyQuery.trim().toLowerCase()) ||
          c.plate.toLowerCase().includes(verifyQuery.trim().toLowerCase()) ||
          c.txHash.toLowerCase().includes(verifyQuery.trim().toLowerCase()))
    );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#04120D]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-lg rounded-[24px] p-6 sm:p-7 dark-emerald-card text-white shadow-2xl">
        <button
          type="button"
          onClick={() => {
            setStatusMessage(null);
            onClose();
          }}
          aria-label="Close dialog"
          className="absolute top-4 right-4 p-2 rounded-full text-emerald-100/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {modalType === 'wallet' && (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/20 text-[#86EFAC] text-xs font-semibold">
              <Wallet className="w-3.5 h-3.5" />
              Avalanche Fuji C-Chain (43113)
            </div>
            <h3 className="text-2xl font-bold">Connect Association Wallet</h3>
            <p className="text-sm text-emerald-100/75 leading-relaxed">
              Connect Core, MetaMask, or use the demo association treasurer wallet to sign operator registrations and contribution receipts.
            </p>

            {walletAddress ? (
              <div className="rounded-2xl p-4 bg-[#0B2920] border border-emerald-400/25 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-emerald-200/70">Connected Address</span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#86EFAC]">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Fuji Testnet
                  </span>
                </div>
                <div className="font-mono text-xs break-all text-white bg-black/25 p-2.5 rounded-xl">
                  {walletAddress}
                </div>
                <button
                  type="button"
                  onClick={onDisconnectWallet}
                  className="w-full py-2.5 rounded-full border border-white/20 text-sm font-semibold hover:bg-white/10 transition cursor-pointer"
                >
                  Disconnect Wallet
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleBrowserWallet}
                  className="w-full py-3 px-4 rounded-2xl bg-[#9AF5B4] hover:bg-[#AEF9C3] text-[#062018] font-semibold text-sm flex items-center justify-between transition cursor-pointer"
                >
                  <span>Connect Core / MetaMask</span>
                  <Wallet className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onConnectWallet('0x742d35Cc6634C0532925a3b844Bc454e4438f44e');
                    setStatusMessage('Demo Treasurer Wallet activated.');
                  }}
                  className="w-full py-3 px-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-emerald-400/20 text-white font-semibold text-sm flex items-center justify-between transition cursor-pointer"
                >
                  <span>Use Demo Treasurer Wallet</span>
                  <span className="text-xs text-[#86EFAC]">Instant</span>
                </button>
              </div>
            )}
          </div>
        )}

        {modalType === 'record' && (
          <form onSubmit={handleRecordSubmit} className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/20 text-[#86EFAC] text-xs font-semibold">
              <Plus className="w-3.5 h-3.5" />
              On-Chain Contribution Entry
            </div>
            <h3 className="text-2xl font-bold">Record Contribution</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs text-emerald-100/75">Operator Name</span>
                <input
                  type="text"
                  required
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full rounded-xl bg-[#071913] border border-emerald-400/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#86EFAC]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs text-emerald-100/75">Vehicle Plate</span>
                <input
                  type="text"
                  required
                  value={plate}
                  onChange={(e) => setPlate(e.target.value)}
                  className="w-full rounded-xl bg-[#071913] border border-emerald-400/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#86EFAC]"
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span className="text-xs text-emerald-100/75">Contribution Amount (ZAR)</span>
              <input
                type="number"
                min="10"
                step="10"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-xl bg-[#071913] border border-emerald-400/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#86EFAC]"
              />
            </label>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#9AF5B4] hover:bg-[#AEF9C3] text-[#062018] font-semibold text-sm transition cursor-pointer"
            >
              Submit & Mint Receipt
            </button>
          </form>
        )}

        {modalType === 'register' && (
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/20 text-[#86EFAC] text-xs font-semibold">
              <UserPlus className="w-3.5 h-3.5" />
              Association Onboarding
            </div>
            <h3 className="text-2xl font-bold">Register Taxi Operator</h3>
            <p className="text-sm text-emerald-100/75">
              Add an operator and vehicle registration plate to the verifiable association registry on Avalanche Fuji.
            </p>
            <div className="space-y-3">
              <label className="block space-y-1">
                <span className="text-xs text-emerald-100/75">Full Name</span>
                <input
                  type="text"
                  required
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full rounded-xl bg-[#071913] border border-emerald-400/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#86EFAC]"
                />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs text-emerald-100/75">Vehicle Plate</span>
                  <input
                    type="text"
                    required
                    value={plate}
                    onChange={(e) => setPlate(e.target.value)}
                    className="w-full rounded-xl bg-[#071913] border border-emerald-400/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#86EFAC]"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs text-emerald-100/75">Primary Route</span>
                  <input
                    type="text"
                    required
                    value={route}
                    onChange={(e) => setRoute(e.target.value)}
                    className="w-full rounded-xl bg-[#071913] border border-emerald-400/20 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#86EFAC]"
                  />
                </label>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-full bg-[#9AF5B4] hover:bg-[#AEF9C3] text-[#062018] font-semibold text-sm transition cursor-pointer"
            >
              Register Operator On-Chain
            </button>
          </form>
        )}

        {modalType === 'verify' && (
          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-400/10 border border-emerald-400/20 text-[#86EFAC] text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Independent Receipt Lookup
            </div>
            <h3 className="text-2xl font-bold">Verify Payment Record</h3>
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#071913] border border-emerald-400/20">
              <Search className="w-4 h-4 text-emerald-300/70" />
              <input
                type="text"
                value={verifyQuery}
                onChange={(e) => {
                  onSelectReceipt(null);
                  setVerifyQuery(e.target.value);
                }}
                placeholder="Enter receipt ID (e.g. TL-000086) or plate (GP 0021)"
                className="w-full bg-transparent text-sm text-white placeholder:text-emerald-100/40 focus:outline-none"
              />
            </div>

            {matchingReceipt ? (
              <div className="rounded-2xl p-4 bg-[#0B2920] border border-emerald-400/25 space-y-2.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-sm text-white">
                    <FileCheck2 className="w-4 h-4 text-[#86EFAC]" />
                    {matchingReceipt.id}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#154A34] text-[#86EFAC] font-semibold">
                    {matchingReceipt.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div>
                    <div className="text-emerald-100/55">Operator</div>
                    <div className="font-medium text-white">{matchingReceipt.operatorName}</div>
                  </div>
                  <div>
                    <div className="text-emerald-100/55">Vehicle Plate</div>
                    <div className="font-medium text-white">{matchingReceipt.plate}</div>
                  </div>
                  <div>
                    <div className="text-emerald-100/55">Amount</div>
                    <div className="font-semibold text-[#86EFAC]">R{matchingReceipt.amountZar.toFixed(2)}</div>
                  </div>
                  <div>
                    <div className="text-emerald-100/55">Block Number</div>
                    <div className="font-mono text-white">#{matchingReceipt.blockNumber}</div>
                  </div>
                </div>
                <div>
                  <div className="text-emerald-100/55">Transaction Hash</div>
                  <div className="font-mono text-[11px] break-all text-emerald-100/90 mt-0.5">
                    {matchingReceipt.txHash}
                  </div>
                </div>
                <a
                  href={`https://testnet.snowtrace.io/tx/${matchingReceipt.txHash}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-[#86EFAC] hover:underline font-semibold pt-1"
                >
                  View on Avalanche Fuji Explorer <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="text-xs text-emerald-100/60">Quick Select Recent Receipts:</div>
                <div className="flex flex-wrap gap-2">
                  {contributions.slice(0, 4).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => onSelectReceipt(c)}
                      className="px-3 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-emerald-400/20 text-xs font-medium text-emerald-50 cursor-pointer"
                    >
                      {c.id} · {c.plate}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {statusMessage && (
          <div className="mt-4 rounded-xl px-3.5 py-2.5 bg-emerald-400/15 border border-emerald-400/30 text-xs font-medium text-[#9AF5B4] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
};
