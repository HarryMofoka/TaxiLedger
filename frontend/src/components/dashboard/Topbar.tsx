import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  ChevronDown,
  ChevronRight,
  Database,
  LogOut,
  Menu,
  RefreshCw,
  Search,
  Wallet,
} from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { useWallet } from '../../context/WalletContext';
import { formatRelativeTime, shortenAddress } from '../../lib/format';
import { useRouter } from '../../lib/router';
import { RoutePath } from '../../types/ledger';

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onOpenSearch: () => void;
}

const ROUTE_TITLES: Record<RoutePath, string> = {
  '/': 'Home',
  '/signin': 'Sign In',
  '/signup': 'Sign Up',
  '/dashboard': 'Overview',
  '/operators': 'Operators',
  '/contributions': 'Contributions',
  '/verify': 'Verify Records',
  '/reports': 'Reports',
  '/association': 'Association',
  '/activity': 'Activity Log',
  '/settings': 'Settings',
};

export const Topbar: React.FC<TopbarProps> = ({ onOpenMobileMenu, onOpenSearch }) => {
  const { pathname, navigate } = useRouter();
  const {
    association,
    user,
    activities,
    unreadNotifications,
    markNotificationsRead,
    workspaceMode,
    setWorkspaceMode,
    addToast,
  } = useLedger();
  const { address, status, isFuji, error, connect, disconnect, switchToFuji } = useWallet();

  const [notifOpen, setNotifOpen] = useState(false);
  const [walletMenuOpen, setWalletMenuOpen] = useState(false);

  const pageTitle = ROUTE_TITLES[pathname] ?? 'Overview';

  const handleWalletClick = async () => {
    if (status === 'connected' || status === 'wrong_network') {
      setWalletMenuOpen((prev) => !prev);
      return;
    }
    const ok = await connect();
    if (ok) {
      addToast({
        variant: 'success',
        title: 'Wallet connected',
        description: 'Browser wallet connected. Check network badge for Avalanche Fuji (43113).',
      });
    } else if (error) {
      addToast({ variant: 'warning', title: 'Wallet unavailable', description: error });
    } else {
      addToast({
        variant: 'warning',
        title: 'No Web3 wallet connected',
        description:
          'Install Core Wallet or MetaMask to connect a real Avalanche Fuji wallet. TaxiLedger never simulates wallet connections.',
      });
    }
  };

  return (
    <header className="h-[58px] px-4 lg:px-5 bg-[#001B18] border-b border-[#183A32] flex items-center justify-between gap-3 shrink-0 no-print">
      {/* Left: Mobile trigger + Breadcrumb & Association identity */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl bg-[#061F1C] border border-[#183A32] text-[#F4F8F5] hover:bg-[#0B2924] cursor-pointer"
        >
          <Menu className="w-4 h-4" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-[11px] text-[#899C95]">
            <span className="truncate max-w-[140px] sm:max-w-none">{association.shortName}</span>
            <ChevronRight className="w-3 h-3 text-[#48685E] shrink-0" />
            <span className="text-[#F4F8F5] font-medium truncate">{pageTitle}</span>
          </div>
          <h1 className="text-[15px] font-semibold text-[#F4F8F5] leading-tight truncate">
            {pageTitle}
          </h1>
        </div>

        {/* Explicit Workspace Dataset Badge (Demo vs Live separation) */}
        <button
          type="button"
          onClick={() => setWorkspaceMode(workspaceMode === 'demo' ? 'live' : 'demo')}
          title="Switch between Demo Dataset and Clean Live Workspace (never mixed)"
          className={`hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-medium transition cursor-pointer shrink-0 ${
            workspaceMode === 'demo'
              ? 'bg-[#F5CA67]/10 border-[#F5CA67]/30 text-[#F5CA67] hover:bg-[#F5CA67]/18'
              : 'bg-[#63E99B]/10 border-[#63E99B]/30 text-[#63E99B] hover:bg-[#63E99B]/18'
          }`}
        >
          <Database className="w-3 h-3" />
          <span>{workspaceMode === 'demo' ? 'Demo Dataset' : 'Live Workspace'}</span>
        </button>
      </div>

      {/* Right: Search, Notifications, User pill, Real Wallet Control */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="Search TaxiLedger"
          className="h-9 px-2.5 sm:px-3 rounded-xl bg-[#061F1C] hover:bg-[#0B2924] border border-[#183A32] text-[#899C95] hover:text-[#F4F8F5] flex items-center gap-2 transition cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden xl:inline text-[12px]">Search...</span>
        </button>

        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setWalletMenuOpen(false);
              if (unreadNotifications > 0) markNotificationsRead();
            }}
            aria-label="Notifications"
            className="relative h-9 w-9 rounded-xl bg-[#061F1C] hover:bg-[#0B2924] border border-[#183A32] text-[#899C95] hover:text-[#F4F8F5] flex items-center justify-center transition cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#B5FF43]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-[#061F1C] border border-[#1E473D] shadow-2xl z-40 overflow-hidden">
              <div className="px-4 py-3 border-b border-[#183A32] flex items-center justify-between">
                <span className="text-[12.5px] font-semibold text-[#F4F8F5]">Recent Alerts</span>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    navigate('/activity');
                  }}
                  className="text-[11px] text-[#B5FF43] hover:underline cursor-pointer"
                >
                  View Activity Log
                </button>
              </div>
              <div className="max-h-64 overflow-y-auto tl-scroll divide-y divide-[#183A32]/60">
                {activities.length === 0 ? (
                  <p className="p-4 text-[12px] text-[#899C95]">No recent notifications yet.</p>
                ) : (
                  activities.slice(0, 5).map((act) => (
                    <div key={act.id} className="px-4 py-2.5 hover:bg-[#0B2924]/70">
                      <div className="text-[12px] font-medium text-[#F4F8F5]">{act.title}</div>
                      <p className="text-[11px] text-[#899C95] line-clamp-2 mt-0.5">
                        {act.description}
                      </p>
                      <span className="text-[10px] text-[#5F7B72] mt-1 block">
                        {formatRelativeTime(act.timestamp)}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Wrong Network Quick Switcher */}
        {status === 'wrong_network' && (
          <button
            type="button"
            onClick={() => void switchToFuji()}
            className="h-9 px-3 rounded-xl bg-[#F5CA67]/15 hover:bg-[#F5CA67]/25 border border-[#F5CA67]/40 text-[#F5CA67] text-[12px] font-semibold flex items-center gap-1.5 transition cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Switch to Fuji</span>
          </button>
        )}

        {/* Real Wallet Connect / Status Control */}
        <div className="relative">
          <button
            type="button"
            onClick={() => void handleWalletClick()}
            className={`h-9 px-3 rounded-xl text-[12px] font-semibold flex items-center gap-2 transition cursor-pointer ${
              status === 'connected'
                ? 'bg-[#0B2924] hover:bg-[#10362F] border border-[#245946] text-[#F4F8F5]'
                : status === 'wrong_network'
                  ? 'bg-[#0B2924] border border-[#F5CA67]/40 text-[#F5CA67]'
                  : 'bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18]'
            }`}
          >
            {status === 'connected' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#63E99B] shrink-0" />
                <span className="hidden sm:inline text-[11px] text-[#70ECA3]">Fuji</span>
                <span className="font-mono text-[11.5px]">{shortenAddress(address)}</span>
                <ChevronDown className="w-3.5 h-3.5 text-[#899C95]" />
              </>
            ) : status === 'wrong_network' ? (
              <>
                <span className="w-2 h-2 rounded-full bg-[#F5CA67] shrink-0" />
                <span className="font-mono text-[11.5px]">{shortenAddress(address)}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <Wallet className="w-3.5 h-3.5 shrink-0" />
                <span>{status === 'connecting' ? 'Connecting...' : 'Connect Wallet'}</span>
              </>
            )}
          </button>

          {walletMenuOpen && address && (
            <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-[#061F1C] border border-[#1E473D] shadow-2xl z-40 p-3 space-y-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#899C95]">Network</span>
                <span className={isFuji ? 'text-[#63E99B] font-medium' : 'text-[#F5CA67] font-medium'}>
                  {isFuji ? 'Avalanche Fuji (43113)' : 'Wrong Network'}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-[#001310] border border-[#183A32] font-mono text-[11px] text-[#F4F8F5] break-all">
                {address}
              </div>
              {!isFuji && (
                <button
                  type="button"
                  onClick={() => {
                    setWalletMenuOpen(false);
                    void switchToFuji();
                  }}
                  className="w-full py-2 px-3 rounded-xl bg-[#B5FF43] text-[#001B18] text-[12px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Switch to Avalanche Fuji
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  disconnect();
                  setWalletMenuOpen(false);
                  addToast({ variant: 'info', title: 'Wallet disconnected' });
                }}
                className="w-full py-2 px-3 rounded-xl border border-[#183A32] hover:bg-[#0B2924] text-[#F27676] text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Disconnect
              </button>
            </div>
          )}
        </div>

        {/* Compact User Info (Desktop) */}
        <button
          type="button"
          onClick={() => navigate('/settings')}
          className="hidden xl:flex items-center gap-2 pl-2 ml-1 border-l border-[#183A32] hover:opacity-90 cursor-pointer"
          title="Account & Role Settings"
        >
          <div className="text-right">
            <div className="text-[12px] font-medium text-[#F4F8F5] leading-tight">{user.name}</div>
            <div className="text-[10px] text-[#70ECA3] leading-tight uppercase tracking-wide">
              {user.role}
            </div>
          </div>
        </button>
      </div>
    </header>
  );
};
