import React from 'react';
import {
  Activity,
  BarChart3,
  Building2,
  CarFront,
  LayoutDashboard,
  LogOut,
  Receipt,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useLedger } from '../../context/LedgerContext';
import { useRouter } from '../../lib/router';
import { RoutePath } from '../../types/ledger';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  label: string;
  path: RoutePath;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Array<'admin' | 'operator' | 'public'>;
}

const MAIN_NAV: NavItem[] = [
  { label: 'Overview', path: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'operator'] },
  { label: 'Operators', path: '/operators', icon: Users, roles: ['admin'] },
  { label: 'Contributions', path: '/contributions', icon: Receipt, roles: ['admin', 'operator'] },
  { label: 'Verify Records', path: '/verify', icon: ShieldCheck, roles: ['admin', 'operator', 'public'] },
  { label: 'Reports', path: '/reports', icon: BarChart3, roles: ['admin'] },
];

const MANAGEMENT_NAV: NavItem[] = [
  { label: 'Association', path: '/association', icon: Building2, roles: ['admin', 'operator'] },
  { label: 'Activity Log', path: '/activity', icon: Activity, roles: ['admin', 'operator'] },
  { label: 'Settings', path: '/settings', icon: Settings, roles: ['admin', 'operator', 'public'] },
];

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { pathname, navigate } = useRouter();
  const { association, user, addToast } = useLedger();

  const handleGo = (path: RoutePath) => {
    navigate(path);
    onCloseMobile();
  };

  const renderSection = (title: string, items: NavItem[]) => {
    const visible = items.filter((item) => !item.roles || item.roles.includes(user.role));
    if (visible.length === 0) return null;

    return (
      <div>
        <div className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#5B756D]">
          {title}
        </div>
        <nav className="space-y-0.5" aria-label={title}>
          {visible.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.path;
            return (
              <button
                key={item.path}
                type="button"
                onClick={() => handleGo(item.path)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-[10px] text-[13px] font-medium transition-all cursor-pointer ${
                  active
                    ? 'tl-nav-active text-[#F4F8F5]'
                    : 'text-[#899C95] hover:text-[#F4F8F5] hover:bg-[#07211D] border border-transparent'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    active ? 'text-[#B5FF43]' : 'text-[#6A837B]'
                  }`}
                />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    );
  };

  const initials = user.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const sidebarContent = (
    <aside className="flex flex-col h-full w-[224px] shrink-0 bg-[#001310] border-r border-[#183A32] select-none no-print">
      {/* Top Logo & Wordmark */}
      <div className="h-[58px] px-4 flex items-center justify-between border-b border-[#183A32]/70 shrink-0">
        <button
          type="button"
          onClick={() => handleGo('/')}
          className="flex items-center gap-2.5 group cursor-pointer"
          title="Return to TaxiLedger landing page"
        >
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#B5FF43] to-[#70ECA3] flex items-center justify-center text-[#001B18] shadow-[0_0_16px_rgba(181,255,67,0.2)]">
            <CarFront className="w-4.5 h-4.5 stroke-[2.3]" />
          </div>
          <div className="text-left">
            <div className="text-[16px] font-bold tracking-tight leading-none">
              <span className="text-[#F4F8F5]">Taxi</span>
              <span className="text-[#B5FF43]">Ledger</span>
            </div>
            <div className="text-[9.5px] font-medium text-[#6A837B] mt-0.5 tracking-wide">
              AVALANCHE FUJI
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-lg text-[#899C95] hover:text-[#F4F8F5] hover:bg-[#0B2924] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Scrollable Navigation + Promo Card */}
      <div className="flex-1 overflow-y-auto tl-scroll px-3 py-4 space-y-5">
        {renderSection('Main', MAIN_NAV)}
        {renderSection('Management', MANAGEMENT_NAV)}

        {/* Quick Transparency Promo Card (matches reference sidebar card) */}
        <div className="tl-promo-card rounded-2xl p-3.5 mt-2">
          <div className="w-7 h-7 rounded-lg bg-[#B5FF43]/15 border border-[#B5FF43]/30 flex items-center justify-center text-[#B5FF43] mb-2.5">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <h4 className="text-[12.5px] font-semibold text-[#F4F8F5] leading-snug">
            Every Contribution. Verifiable.
          </h4>
          <p className="mt-1 text-[11px] text-[#899C95] leading-relaxed">
            Give association members access to transparent and independently verifiable payment records.
          </p>
          <button
            type="button"
            onClick={() => handleGo('/verify')}
            className="mt-3 w-full py-1.5 px-3 rounded-lg bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[11.5px] font-semibold transition cursor-pointer"
          >
            Explore Verification
          </button>
        </div>
      </div>

      {/* Bottom Association Identity + User Profile + Logout */}
      <div className="p-3 border-t border-[#183A32] bg-[#00100E] shrink-0 space-y-2.5">
        <div className="px-2 py-1.5 rounded-lg bg-[#061F1C] border border-[#183A32] flex items-center gap-2">
          <Building2 className="w-3.5 h-3.5 text-[#70ECA3] shrink-0" />
          <span className="text-[11px] font-medium text-[#C8DBD3] truncate" title={association.name}>
            {association.shortName}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <button
            type="button"
            onClick={() => handleGo('/settings')}
            className="flex items-center gap-2.5 min-w-0 text-left hover:opacity-90 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-full bg-[#0B2924] border border-[#245946] text-[#B5FF43] flex items-center justify-center text-[11px] font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-[12px] font-semibold text-[#F4F8F5] truncate leading-tight">
                {user.name}
              </div>
              <div className="text-[10.5px] text-[#899C95] truncate leading-tight mt-0.5">
                {user.title}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => {
              addToast({
                variant: 'info',
                title: 'Returned to TaxiLedger Home',
                description: 'You exited the association dashboard view.',
              });
              handleGo('/');
            }}
            title="Sign out to Landing Page"
            aria-label="Logout"
            className="p-1.5 rounded-lg text-[#899C95] hover:text-[#F27676] hover:bg-[#0B2924] transition shrink-0 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <div className="hidden lg:block h-full">{sidebarContent}</div>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 h-full shadow-2xl">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
