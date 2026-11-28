import React, { useState } from 'react';
import {
  Bell,
  Building2,
  Database,
  LogOut,
  RefreshCw,
  RotateCcw,
  Save,
  Shield,
  User,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLedger } from '../context/LedgerContext';
import { useWallet } from '../context/WalletContext';
import {
  AVALANCHE_FUJI,
  IS_CONTRACT_DEPLOYED,
  TAXILEDGER_CONTRACT_ADDRESS,
} from '../lib/avalanche';
import { useRouter } from '../lib/router';
import { UserRole } from '../types/ledger';

type SettingsTab = 'account' | 'association' | 'wallet' | 'notifications' | 'security';

export const SettingsPage: React.FC = () => {
  const { authUser, profile, signOut } = useAuth();
  const {
    user,
    association,
    notifications,
    workspaceMode,
    setWorkspaceMode,
    updateUserProfile,
    updateNotificationSettings,
    resetDemoWorkspace,
  } = useLedger();
  const { address, status, isFuji, error, connect, disconnect, switchToFuji } = useWallet();
  const { navigate } = useRouter();

  const [tab, setTab] = useState<SettingsTab>('account');
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [title, setTitle] = useState(user.title);

  const tabs: Array<{ id: SettingsTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'account', label: 'Account', icon: User },
    { id: 'association', label: 'Association', icon: Building2 },
    { id: 'wallet', label: 'Wallet & Network', icon: Wallet },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security & Roles', icon: Shield },
  ];

  const handleSaveAccount = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({
      name: name.trim() || user.name,
      email: email.trim() || user.email,
      title: title.trim() || user.title,
    });
  };

  return (
    <div className="space-y-4 w-full">
      <div>
        <h2 className="text-[20px] font-bold text-[#F4F8F5]">Settings</h2>
        <p className="text-[12.5px] text-[#899C95]">
          Manage account details, workspace dataset isolation, Avalanche Fuji wallet settings, notifications, and access roles.
        </p>
      </div>

      {/* Tab Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-[12.5px] font-medium border whitespace-nowrap transition cursor-pointer ${
                active
                  ? 'bg-[#B5FF43]/15 border-[#B5FF43]/40 text-[#B5FF43]'
                  : 'bg-[#061F1C] border-[#183A32] text-[#899C95] hover:text-[#F4F8F5]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Account */}
      {tab === 'account' && (
        <form onSubmit={handleSaveAccount} className="tl-card p-6 space-y-4 w-full">
          <h3 className="text-[15px] font-semibold text-[#F4F8F5]">Account Profile</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block space-y-1">
              <span className="text-[11.5px] text-[#899C95]">Full Name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] focus:outline-none focus:border-[#B5FF43]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11.5px] text-[#899C95]">Email Address</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] focus:outline-none focus:border-[#B5FF43]"
              />
            </label>
            <label className="block space-y-1 sm:col-span-2">
              <span className="text-[11.5px] text-[#899C95]">Role Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl bg-[#001310] border border-[#183A32] px-3 py-2 text-[13px] text-[#F4F8F5] focus:outline-none focus:border-[#B5FF43]"
              />
            </label>
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[12.5px] font-bold cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> Save Account
            </button>
          </div>
        </form>
      )}

      {/* Association & Data Workspace */}
      {tab === 'association' && (
        <div className="space-y-4 w-full">
          <div className="tl-card p-5 space-y-3">
            <h3 className="text-[15px] font-semibold text-[#F4F8F5]">Association Details</h3>
            <p className="text-[12.5px] text-[#899C95]">
              Active Association: <strong className="text-[#F4F8F5]">{association.name}</strong> ({association.id})
            </p>
            <button
              type="button"
              onClick={() => navigate('/association')}
              className="px-4 py-2 rounded-xl bg-[#0B2924] hover:bg-[#10362F] border border-[#1E473D] text-[#B5FF43] text-[12.5px] font-semibold cursor-pointer"
            >
              Open Association Management
            </button>
          </div>

          <div className="tl-card p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <Database className="w-4 h-4 text-[#B5FF43]" />
              <h3 className="text-[15px] font-semibold text-[#F4F8F5]">
                Workspace Data Isolation (Demo vs. Live)
              </h3>
            </div>
            <p className="text-[12.5px] text-[#899C95] leading-relaxed">
              Demonstration records and live association records are strictly separated so sample data is never mixed with real financial statements.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setWorkspaceMode('demo')}
                className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                  workspaceMode === 'demo'
                    ? 'bg-[#B5FF43]/10 border-[#B5FF43]/40'
                    : 'bg-[#001815] border-[#183A32] hover:bg-[#0B2924]'
                }`}
              >
                <div className="text-[13px] font-semibold text-[#F4F8F5]">Demo Dataset</div>
                <p className="text-[11.5px] text-[#899C95] mt-1">
                  Sample South African taxi association operators & charts clearly tagged as Demo.
                </p>
              </button>
              <button
                type="button"
                onClick={() => setWorkspaceMode('live')}
                className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                  workspaceMode === 'live'
                    ? 'bg-[#63E99B]/10 border-[#63E99B]/40'
                    : 'bg-[#001815] border-[#183A32] hover:bg-[#0B2924]'
                }`}
              >
                <div className="text-[13px] font-semibold text-[#F4F8F5]">Live Workspace</div>
                <p className="text-[11.5px] text-[#899C95] mt-1">
                  Clean empty ledger for actual association entries with zero demo data mixed in.
                </p>
              </button>
            </div>
            {workspaceMode === 'demo' && (
              <button
                type="button"
                onClick={resetDemoWorkspace}
                className="inline-flex items-center gap-1.5 text-[12px] text-[#899C95] hover:text-[#F4F8F5] cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset demo dataset to defaults
              </button>
            )}
          </div>
        </div>
      )}

      {/* Wallet & Network */}
      {tab === 'wallet' && (
        <div className="tl-card p-6 space-y-4 w-full">
          <h3 className="text-[15px] font-semibold text-[#F4F8F5]">Wallet & Avalanche Fuji Network</h3>
          <div className="space-y-2.5 text-[12.5px]">
            <div className="flex justify-between p-3 rounded-xl bg-[#001815] border border-[#183A32]">
              <span className="text-[#899C95]">Connection Status</span>
              <span className="font-semibold text-[#F4F8F5] capitalize">
                {status.replace('_', ' ')}
              </span>
            </div>
            <div className="flex justify-between gap-3 p-3 rounded-xl bg-[#001815] border border-[#183A32]">
              <span className="text-[#899C95]">Wallet Address</span>
              <span className="font-mono text-[#B5FF43] break-all text-right">
                {address || 'Not connected'}
              </span>
            </div>
            <div className="flex justify-between p-3 rounded-xl bg-[#001815] border border-[#183A32]">
              <span className="text-[#899C95]">Target Network</span>
              <span className="text-[#70ECA3] font-medium">
                {AVALANCHE_FUJI.name} (Chain ID {AVALANCHE_FUJI.chainId})
              </span>
            </div>
            <div className="flex justify-between gap-3 p-3 rounded-xl bg-[#001815] border border-[#183A32]">
              <span className="text-[#899C95]">Smart Contract</span>
              <span className="font-mono text-[#F4F8F5] text-right break-all">
                {IS_CONTRACT_DEPLOYED && TAXILEDGER_CONTRACT_ADDRESS
                  ? TAXILEDGER_CONTRACT_ADDRESS
                  : 'Not deployed (configure VITE_TAXILEDGER_CONTRACT_ADDRESS)'}
              </span>
            </div>
          </div>

          {error && (
            <p className="text-[12px] text-[#F5CA67] bg-[#F5CA67]/10 border border-[#F5CA67]/25 rounded-xl p-3">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2.5 flex-wrap">
            {!address ? (
              <button
                type="button"
                onClick={() => void connect()}
                className="px-4 py-2 rounded-xl bg-[#B5FF43] text-[#001B18] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Wallet className="w-4 h-4" /> Connect Browser Wallet
              </button>
            ) : (
              <>
                {!isFuji && (
                  <button
                    type="button"
                    onClick={() => void switchToFuji()}
                    className="px-4 py-2 rounded-xl bg-[#F5CA67] text-[#001B18] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" /> Switch to Avalanche Fuji
                  </button>
                )}
                <button
                  type="button"
                  onClick={disconnect}
                  className="px-4 py-2 rounded-xl border border-[#183A32] hover:bg-[#0B2924] text-[#F27676] text-[12.5px] font-medium cursor-pointer"
                >
                  Disconnect Wallet
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Notifications */}
      {tab === 'notifications' && (
        <div className="tl-card p-6 space-y-3.5 w-full">
          <h3 className="text-[15px] font-semibold text-[#F4F8F5]">Notification Preferences</h3>
          {(
            [
              {
                key: 'txConfirmations',
                label: 'Transaction confirmations',
                desc: 'Notify when an Avalanche Fuji contribution transaction confirms on-chain.',
              },
              {
                key: 'txFailures',
                label: 'Failed transactions',
                desc: 'Alert immediately if a wallet signature or on-chain transaction reverts.',
              },
              {
                key: 'newOperators',
                label: 'New operator registrations',
                desc: 'Log an alert whenever a taxi operator is added to the association directory.',
              },
              {
                key: 'importantActivity',
                label: 'Important association activity',
                desc: 'Notify on association profile updates and collection target changes.',
              },
            ] as const
          ).map((item) => (
            <label
              key={item.key}
              className="flex items-start justify-between gap-4 p-3.5 rounded-xl bg-[#001815] border border-[#183A32] cursor-pointer"
            >
              <div>
                <div className="text-[13px] font-medium text-[#F4F8F5]">{item.label}</div>
                <div className="text-[11.5px] text-[#899C95] mt-0.5">{item.desc}</div>
              </div>
              <input
                type="checkbox"
                checked={notifications[item.key]}
                onChange={(e) =>
                  updateNotificationSettings({ [item.key]: e.target.checked })
                }
                className="mt-1 accent-[#B5FF43] w-4 h-4"
              />
            </label>
          ))}
        </div>
      )}

      {/* Security & Roles */}
      {tab === 'security' && (
        <div className="tl-card p-6 space-y-5 w-full">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#183A32] pb-4">
            <div>
              <h3 className="text-[16px] font-semibold text-[#F4F8F5]">
                Authenticated Session & Database Access Control
              </h3>
              <p className="text-[12.5px] text-[#899C95] mt-1 leading-relaxed">
                Roles and association isolation are enforced at the Postgres Row-Level Security (RLS) layer in Supabase.
              </p>
            </div>
            {authUser && (
              <button
                type="button"
                onClick={async () => {
                  await signOut();
                  navigate('/signin');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[#F27676]/40 bg-[#F27676]/10 hover:bg-[#F27676]/20 text-[#F27676] text-[12.5px] font-semibold cursor-pointer shrink-0"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-[13px]">
            <div className="p-4 rounded-xl bg-[#001815] border border-[#183A32]">
              <div className="text-[11px] text-[#899C95]">Signed-In Account</div>
              <div className="mt-1 font-semibold text-[#F4F8F5] break-all">
                {authUser?.email || user.email || 'Not signed in'}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#001815] border border-[#183A32]">
              <div className="text-[11px] text-[#899C95]">Authoritative Role</div>
              <div className="mt-1 font-semibold text-[#B5FF43]">
                {profile?.role === 'admin'
                  ? 'Association Administrator'
                  : profile?.role === 'operator'
                    ? 'Taxi Operator'
                    : user.title}
              </div>
            </div>
            <div className="p-4 rounded-xl bg-[#001815] border border-[#183A32]">
              <div className="text-[11px] text-[#899C95]">Association Tenant</div>
              <div className="mt-1 font-semibold text-[#70ECA3] truncate">{association.name}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {(
              [
                {
                  role: 'admin' as UserRole,
                  title: 'Association Administrator',
                  desc: 'Full dashboard, register operators, record contributions, reports, and association settings (enforced via Postgres RLS).',
                },
                {
                  role: 'operator' as UserRole,
                  title: 'Taxi Operator',
                  desc: 'Scoped via Postgres RLS strictly to own operator profile, personal contribution history, and receipt verification.',
                },
                {
                  role: 'public' as UserRole,
                  title: 'Public Visitor',
                  desc: 'Public landing page and independent Avalanche Fuji payment verification without access to private dashboards.',
                },
              ]
            ).map((opt) => {
              const active = user.role === opt.role;
              return (
                <div
                  key={opt.role}
                  className={`p-4 rounded-xl border text-left ${
                    active
                      ? 'bg-[#B5FF43]/12 border-[#B5FF43]/40'
                      : 'bg-[#001815] border-[#183A32]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-semibold text-[#F4F8F5]">{opt.title}</span>
                    {active && (
                      <span className="text-[10px] font-bold uppercase text-[#B5FF43]">Current</span>
                    )}
                  </div>
                  <p className="mt-1.5 text-[12px] text-[#899C95] leading-relaxed">{opt.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
