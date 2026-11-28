import React, { useState } from 'react';
import {
  FileText,
  Home,
  Menu,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Users,
  Wifi,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import { ContributionRecord, OPERATORS } from '../data/ledgerData';
import { TaxiMark } from './Icons';

interface PhoneMockupProps {
  contributions: ContributionRecord[];
  operatorCount: number;
  contributionCount: number;
  onOpenRecordModal: () => void;
  onSelectReceipt: (record: ContributionRecord) => void;
}

type PhoneTab = 'home' | 'verify' | 'operators' | 'settings';

export const PhoneMockup: React.FC<PhoneMockupProps> = ({
  contributions,
  operatorCount,
  contributionCount,
  onOpenRecordModal,
  onSelectReceipt,
}) => {
  const [activeTab, setActiveTab] = useState<PhoneTab>('home');
  const [verifySearch, setVerifySearch] = useState('');

  const filteredRecords = contributions.filter(
    (c) =>
      c.id.toLowerCase().includes(verifySearch.toLowerCase()) ||
      c.plate.toLowerCase().includes(verifySearch.toLowerCase())
  );

  return (
    <div className="relative mx-auto w-[285px] sm:w-[306px] select-none transform -rotate-[6deg] hover:-rotate-[3deg] transition-transform duration-500 ease-out">
      {/* Subtle ambient glow behind phone */}
      <div className="pointer-events-none absolute -inset-4 rounded-[48px] bg-emerald-400/20 blur-2xl -z-10" />

      {/* Outer Titanium iPhone Chassis */}
      <div className="relative rounded-[44px] p-[9px] bg-gradient-to-br from-[#2B3733] via-[#121C18] to-[#23312C] phone-shadow">
        {/* Side Hardware Buttons */}
        <div className="absolute -left-[3px] top-[92px] w-[3px] h-7 rounded-l bg-[#394A44]" />
        <div className="absolute -left-[3px] top-[134px] w-[3px] h-11 rounded-l bg-[#394A44]" />
        <div className="absolute -right-[3px] top-[118px] w-[3px] h-14 rounded-r bg-[#394A44]" />

        {/* Inner Black Bezel */}
        <div className="relative rounded-[36px] overflow-hidden bg-gradient-to-b from-[#071A14] via-[#09231B] to-[#05140F] text-white border border-white/10">
          {/* Status Bar + Dynamic Island */}
          <div className="flex items-center justify-between px-6 pt-3 pb-1.5 text-[10.5px] font-semibold tracking-tight text-white/90">
            <span>9:41</span>
            <div className="w-[78px] h-[21px] rounded-full bg-black border border-white/10 flex items-center justify-end pr-2">
              <span className="w-2 h-2 rounded-full bg-[#102F24] ring-1 ring-emerald-400/20" />
            </div>
            <div className="flex items-center gap-1">
              <div className="flex items-end gap-[1.5px] h-2.5">
                <span className="w-[2px] h-1 bg-white rounded-full" />
                <span className="w-[2px] h-1.5 bg-white rounded-full" />
                <span className="w-[2px] h-2 bg-white rounded-full" />
                <span className="w-[2px] h-2.5 bg-white rounded-full" />
              </div>
              <Wifi className="w-3 h-3" />
              <div className="w-4 h-2.5 rounded-[3px] border border-white/60 p-[1px] flex items-center">
                <div className="w-full h-full bg-white rounded-[1px]" />
              </div>
            </div>
          </div>

          {/* App Header */}
          <div className="flex items-center justify-between px-4 py-2">
            <div className="flex items-center gap-1.5">
              <TaxiMark className="w-5 h-5" />
              <span className="text-[13.5px] font-bold tracking-tight">
                <span className="text-white">Taxi</span>
                <span className="text-[#5EE79C]">Ledger</span>
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab((t) => (t === 'settings' ? 'home' : 'settings'))}
              aria-label="App Menu"
              className="p-1 rounded-lg text-emerald-100/80 hover:bg-white/10 transition cursor-pointer"
            >
              <Menu className="w-4 h-4" />
            </button>
          </div>

          {/* Main Interactive Screen Body */}
          <div className="px-3.5 pb-2 space-y-2.5 min-h-[395px]">
            {activeTab === 'home' && (
              <>
                {/* Association Header Card */}
                <div className="rounded-2xl p-3 bg-gradient-to-br from-[#0F3126] to-[#09211A] border border-emerald-400/15">
                  <div className="text-[12.5px] font-semibold leading-snug text-white">
                    Johannesburg Central
                    <br />
                    Taxi Association
                  </div>
                  <div className="mt-1.5 inline-flex items-center gap-1.5 text-[10px] font-medium text-[#7EF0AE]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#4ADE80] animate-pulse" />
                    On-Chain
                  </div>
                </div>

                {/* 2 Stat Cards */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl p-2.5 bg-[#0C2920]/90 border border-emerald-400/15">
                    <div className="flex items-start justify-between">
                      <span className="text-[19px] font-bold leading-none text-white">
                        {operatorCount}
                      </span>
                      <div className="w-6 h-6 rounded-lg bg-[#164433] flex items-center justify-center text-[#86EFAC]">
                        <Users className="w-3.5 h-3.5" />
                      </div>
                    </div>
                    <div className="mt-1 text-[10px] text-emerald-100/70">Operators</div>
                  </div>

                  <div className="rounded-xl p-2.5 bg-[#0C2920]/90 border border-emerald-400/15">
                    <div className="flex items-start justify-between">
                      <span className="text-[19px] font-bold leading-none text-white">
                        {contributionCount}
                      </span>
                      <div className="w-6 h-6 rounded-lg bg-[#164433] flex items-center justify-center text-[#86EFAC]">
                        <FileText className="w-3.5 h-3.5" />
                      </div>
                    </div>
                    <div className="mt-1 text-[10px] text-emerald-100/70">Contributions</div>
                  </div>
                </div>

                {/* Primary CTA Button */}
                <button
                  type="button"
                  onClick={onOpenRecordModal}
                  className="w-full py-2.5 px-3 rounded-full bg-[#9AF5B4] hover:bg-[#B2FAC6] active:scale-[0.98] text-[#062018] font-semibold text-[12px] flex items-center justify-center gap-1.5 shadow-[0_6px_16px_rgba(154,245,180,0.25)] transition cursor-pointer"
                >
                  <span className="w-4 h-4 rounded-full bg-[#062018] text-[#9AF5B4] flex items-center justify-center">
                    <Plus className="w-2.5 h-2.5 stroke-[3]" />
                  </span>
                  Record Contribution
                </button>

                {/* Recent Contributions List */}
                <div className="pt-0.5">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-semibold text-white/95">
                      Recent Contributions
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveTab('verify')}
                      className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#7EF0AE] hover:underline cursor-pointer"
                    >
                      View All <ArrowRight className="w-2.5 h-2.5" />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {contributions.slice(0, 3).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => onSelectReceipt(item)}
                        className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#0B241C]/90 hover:bg-[#11352A] border border-emerald-400/10 transition text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-lg bg-[#164433] flex items-center justify-center text-[#7EF0AE] shrink-0">
                            <FileText className="w-3 h-3" />
                          </div>
                          <div>
                            <div className="text-[10.5px] font-semibold text-white leading-tight">
                              {item.id}
                            </div>
                            <div className="text-[9px] text-emerald-100/60 leading-tight">
                              {item.plate}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="text-[10.5px] font-semibold text-white">
                            R{item.amountZar.toFixed(2)}
                          </span>
                          <span className="px-1.5 py-0.5 rounded-full bg-[#154A34] border border-emerald-400/25 text-[#86EFAC] text-[8.5px] font-semibold">
                            {item.status}
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {activeTab === 'verify' && (
              <div className="space-y-2.5">
                <div className="text-[12px] font-semibold text-white">Verify Payment Receipt</div>
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0C2920] border border-emerald-400/20">
                  <Search className="w-3.5 h-3.5 text-emerald-300/70" />
                  <input
                    type="text"
                    value={verifySearch}
                    onChange={(e) => setVerifySearch(e.target.value)}
                    placeholder="Search TL-000086 or GP 0021"
                    className="w-full bg-transparent text-[10.5px] text-white placeholder:text-emerald-100/40 focus:outline-none"
                  />
                </div>
                <div className="space-y-1.5 max-h-[310px] overflow-y-auto pr-0.5">
                  {filteredRecords.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectReceipt(item)}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#0B241C] hover:bg-[#12382B] border border-emerald-400/15 transition text-left cursor-pointer"
                    >
                      <div>
                        <div className="text-[10.5px] font-semibold text-white">{item.id}</div>
                        <div className="text-[9px] text-emerald-100/60">
                          {item.plate} · {item.operatorName}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10.5px] font-semibold text-[#86EFAC]">
                          R{item.amountZar.toFixed(2)}
                        </div>
                        <div className="text-[8.5px] text-emerald-200/70">Tap to inspect</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'operators' && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-white">Registered Operators</span>
                  <span className="text-[10px] text-[#7EF0AE]">{operatorCount} Total</span>
                </div>
                <div className="space-y-1.5">
                  {OPERATORS.map((op) => (
                    <div
                      key={op.id}
                      className="px-2.5 py-2 rounded-xl bg-[#0B241C] border border-emerald-400/12 flex items-center justify-between"
                    >
                      <div>
                        <div className="text-[10.5px] font-semibold text-white">{op.name}</div>
                        <div className="text-[9px] text-emerald-100/60">
                          {op.plate} · {op.route}
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-0.5 text-[9px] text-[#86EFAC] font-medium">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        {op.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="space-y-2.5">
                <div className="text-[12px] font-semibold text-white">Network & Ledger</div>
                <div className="rounded-xl p-3 bg-[#0B241C] border border-emerald-400/15 space-y-2 text-[10px]">
                  <div className="flex justify-between">
                    <span className="text-emerald-100/60">Network</span>
                    <span className="text-[#86EFAC] font-semibold">Avalanche Fuji (43113)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-100/60">Association</span>
                    <span className="text-white font-medium">JHB Central</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-emerald-100/60">Consensus</span>
                    <span className="text-white font-medium">Sub-second finality</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Tab Bar */}
          <div className="grid grid-cols-4 border-t border-emerald-400/15 bg-[#051510]/95 px-2 py-2">
            {(
              [
                { id: 'home', label: 'Home', icon: Home },
                { id: 'verify', label: 'Verify', icon: ShieldCheck },
                { id: 'operators', label: 'Operators', icon: Users },
                { id: 'settings', label: 'Settings', icon: Settings },
              ] as const
            ).map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`flex flex-col items-center gap-0.5 py-0.5 transition cursor-pointer ${
                    active ? 'text-[#86EFAC]' : 'text-emerald-100/50 hover:text-emerald-100/80'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-medium">{label}</span>
                </button>
              );
            })}
          </div>

          {/* iOS Home Indicator */}
          <div className="flex justify-center pb-1.5 pt-0.5 bg-[#051510]">
            <div className="w-24 h-1 rounded-full bg-white/30" />
          </div>
        </div>
      </div>
    </div>
  );
};
