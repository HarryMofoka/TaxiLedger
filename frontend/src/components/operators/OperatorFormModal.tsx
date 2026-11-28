import React, { useState } from 'react';
import { AlertTriangle, Info, UserPlus, X } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';

interface OperatorFormModalProps {
  open: boolean;
  onClose: () => void;
}

export const OperatorFormModal: React.FC<OperatorFormModalProps> = ({ open, onClose }) => {
  const { registerOperator, operators } = useLedger();

  const suggestedCode = `OP-${String(operators.length + 1).padStart(3, '0')}`;
  const [fullName, setFullName] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [operatorCode, setOperatorCode] = useState('');
  const [vehicleReg, setVehicleReg] = useState('');
  const [route, setRoute] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const codeToUse = (operatorCode.trim() || suggestedCode).toUpperCase();
    const res = registerOperator({
      fullName,
      contactNumber,
      operatorCode: codeToUse,
      vehicleReg,
      route,
      notes,
    });
    if (!res.ok) {
      setError(res.error || 'Could not register operator.');
      return;
    }
    setFullName('');
    setContactNumber('');
    setOperatorCode('');
    setVehicleReg('');
    setRoute('');
    setNotes('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-operator-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl bg-[#061F1C] border border-[#1E473D] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#183A32] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#B5FF43]/15 border border-[#B5FF43]/30 flex items-center justify-center text-[#B5FF43]">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h3 id="register-operator-title" className="text-[15.5px] font-semibold text-[#F4F8F5]">
                Register Taxi Operator
              </h3>
              <p className="text-[11.5px] text-[#899C95]">
                Add an operator profile to your association directory.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-[#899C95] hover:text-[#F4F8F5] hover:bg-[#0B2924] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="rounded-xl p-3 bg-[#0B2924]/70 border border-[#183A32] flex items-start gap-2 text-[11.5px] text-[#A8C6BC]">
            <Info className="w-4 h-4 text-[#70ECA3] shrink-0 mt-0.5" />
            <span>
              Operator personal details (full name and phone number) are stored{' '}
              <strong className="text-[#F4F8F5]">off-chain</strong> in the association directory.
              Registering an operator does not broadcast personal information to the blockchain.
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11.5px] font-medium text-[#899C95]">Full Name *</span>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="e.g. Lerato Mthembu"
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11.5px] font-medium text-[#899C95]">Contact Number *</span>
              <input
                type="tel"
                required
                value={contactNumber}
                onChange={(e) => setContactNumber(e.target.value)}
                placeholder="e.g. +27 82 555 0192"
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[11.5px] font-medium text-[#899C95]">
                Operator ID (Association Code) *
              </span>
              <input
                type="text"
                value={operatorCode}
                onChange={(e) => setOperatorCode(e.target.value)}
                placeholder={suggestedCode}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] font-mono text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[11.5px] font-medium text-[#899C95]">
                Vehicle Registration (Optional)
              </span>
              <input
                type="text"
                value={vehicleReg}
                onChange={(e) => setVehicleReg(e.target.value)}
                placeholder="e.g. GP 0091 ZN"
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-[11.5px] font-medium text-[#899C95]">Primary Route (Optional)</span>
            <input
              type="text"
              value={route}
              onChange={(e) => setRoute(e.target.value)}
              placeholder="e.g. Bree Street ↔ Soweto"
              className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
            />
          </label>

          <label className="block space-y-1">
            <span className="text-[11.5px] font-medium text-[#899C95]">Notes (Optional)</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional association notes..."
              className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[12.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43] resize-none"
            />
          </label>

          {error && (
            <div className="rounded-xl p-2.5 bg-[#F27676]/12 border border-[#F27676]/30 text-[12px] text-[#F27676] flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-[#183A32] text-[#899C95] hover:text-[#F4F8F5] text-[12.5px] font-medium cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[12.5px] font-semibold cursor-pointer"
            >
              Register Operator
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
