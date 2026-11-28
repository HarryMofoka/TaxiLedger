import React, { useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Info, UserPlus } from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';

interface OperatorFormModalProps {
  open: boolean;
  onClose: () => void;
}

export const OperatorFormModal: React.FC<OperatorFormModalProps> = ({ open, onClose }) => {
  const { registerOperator, operators, association } = useLedger();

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
      className="fixed inset-0 z-50 bg-[#001B18] text-[#F4F8F5] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-operator-title"
    >
      {/* Full-Width Top Navigation Bar */}
      <header className="h-[64px] px-6 lg:px-10 border-b border-[#183A32] bg-[#001310] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#061F1C] hover:bg-[#0B2924] border border-[#183A32] text-[12.5px] font-medium text-[#C6DBD3] hover:text-[#F4F8F5] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Operators
          </button>
          <div className="hidden sm:block h-5 w-px bg-[#183A32]" />
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#B5FF43]/15 border border-[#B5FF43]/30 flex items-center justify-center text-[#B5FF43]">
              <UserPlus className="w-4 h-4" />
            </div>
            <div>
              <h2 id="register-operator-title" className="text-[15.5px] font-bold text-[#F4F8F5] leading-tight">
                Register Taxi Operator
              </h2>
              <p className="text-[11px] text-[#899C95]">{association.name}</p>
            </div>
          </div>
        </div>
      </header>

      {/* Full-Screen Two-Column Body */}
      <div className="flex-1 overflow-y-auto tl-scroll grid grid-cols-1 lg:grid-cols-12">
        {/* Left Context Column */}
        <div className="lg:col-span-4 bg-[#001310]/60 border-b lg:border-b-0 lg:border-r border-[#183A32] p-6 sm:p-10 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B2924] border border-[#1E473D] text-[11px] font-semibold text-[#70ECA3]">
              Off-Chain Association Directory
            </span>
            <h3 className="mt-3 text-[24px] font-bold text-[#F4F8F5] leading-tight">
              Onboard a new taxi operator
            </h3>
            <p className="mt-2 text-[13.5px] text-[#899C95] leading-relaxed">
              Add verified operator details so authorised treasurers can record contributions and link payment references accurately.
            </p>
          </div>

          <div className="rounded-2xl p-4 bg-[#061F1C] border border-[#183A32] flex items-start gap-2.5 text-[12.5px] text-[#A8C6BC]">
            <Info className="w-4 h-4 text-[#B5FF43] shrink-0 mt-0.5" />
            <span>
              Operator personal information (full name and contact number) is kept strictly{' '}
              <strong className="text-[#F4F8F5]">off-chain</strong> inside your private association directory. Registering an operator does not broadcast personal information to Avalanche Fuji.
            </span>
          </div>

          <ul className="space-y-2.5 text-[12.5px] text-[#C6DBD3]">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#70ECA3] shrink-0 mt-0.5" />
              <span>Duplicate Operator IDs within the same association are prevented automatically.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#70ECA3] shrink-0 mt-0.5" />
              <span>A unique internal identifier is assigned immediately upon registration.</span>
            </li>
          </ul>
        </div>

        {/* Right Full-Width Form Column */}
        <form onSubmit={handleSubmit} className="lg:col-span-8 p-6 sm:p-10 lg:p-14 flex flex-col justify-between">
          <div className="max-w-3xl w-full space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-[12.5px] font-medium text-[#C6DBD3]">Full Name *</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Lerato Mthembu"
                  className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-4 py-3 text-[14px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[12.5px] font-medium text-[#C6DBD3]">Contact Number *</span>
                <input
                  type="tel"
                  required
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="e.g. +27 82 555 0192"
                  className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-4 py-3 text-[14px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-[12.5px] font-medium text-[#C6DBD3]">
                  Operator ID (Association Code) *
                </span>
                <input
                  type="text"
                  value={operatorCode}
                  onChange={(e) => setOperatorCode(e.target.value)}
                  placeholder={suggestedCode}
                  className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-4 py-3 text-[14px] font-mono text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="text-[12.5px] font-medium text-[#C6DBD3]">
                  Vehicle Registration (Optional)
                </span>
                <input
                  type="text"
                  value={vehicleReg}
                  onChange={(e) => setVehicleReg(e.target.value)}
                  placeholder="e.g. GP 0091 ZN"
                  className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-4 py-3 text-[14px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
                />
              </label>
            </div>

            <label className="block space-y-1.5">
              <span className="text-[12.5px] font-medium text-[#C6DBD3]">Primary Route (Optional)</span>
              <input
                type="text"
                value={route}
                onChange={(e) => setRoute(e.target.value)}
                placeholder="e.g. Bree Street ↔ Soweto"
                className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-4 py-3 text-[14px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-[12.5px] font-medium text-[#C6DBD3]">Notes (Optional)</span>
              <textarea
                rows={4}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional association notes or vehicle compliance remarks..."
                className="w-full rounded-xl bg-[#061F1C] border border-[#183A32] px-4 py-3 text-[13.5px] text-[#F4F8F5] placeholder:text-[#5B756D] focus:outline-none focus:border-[#B5FF43] resize-none"
              />
            </label>

            {error && (
              <div className="rounded-xl p-3.5 bg-[#F27676]/12 border border-[#F27676]/30 text-[13px] text-[#F27676] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#183A32]">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-3 rounded-xl border border-[#183A32] text-[#899C95] hover:text-[#F4F8F5] hover:bg-[#061F1C] text-[13.5px] font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[13.5px] font-bold cursor-pointer"
              >
                Register Operator
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
