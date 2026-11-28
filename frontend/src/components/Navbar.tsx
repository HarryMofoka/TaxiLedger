import React, { useState } from 'react';
import { Home, Menu, Wallet, X, CheckCircle2 } from 'lucide-react';
import { TaxiMark } from './Icons';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  walletAddress: string | null;
  onOpenWalletModal: () => void;
  onOpenVerifyModal: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  walletAddress,
  onOpenWalletModal,
  onOpenVerifyModal,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Home' },
    { id: 'features', label: 'Features' },
    { id: 'about', label: 'About' },
    { id: 'verify', label: 'Verify' },
    { id: 'contact', label: 'Contact' },
  ];

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    if (id === 'verify') {
      onOpenVerifyModal();
      return;
    }
    onNavigate(id);
  };

  const shortAddress = walletAddress
    ? `${walletAddress.slice(0, 6)}...${walletAddress.slice(-4)}`
    : null;

  return (
    <header className="sticky top-0 z-40 pt-3 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1220px] mx-auto">
        <nav
          aria-label="Primary Navigation"
          className="flex items-center justify-between rounded-[18px] px-4 sm:px-5 py-2.5 bg-gradient-to-r from-[#061813]/95 via-[#09241B]/95 to-[#082018]/95 backdrop-blur-md border border-emerald-400/15 shadow-[0_14px_34px_-12px_rgba(4,20,14,0.5)]"
        >
          {/* Left Logo */}
          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick('home');
            }}
            className="flex items-center gap-2.5 group shrink-0"
          >
            <TaxiMark className="w-8 h-8 transition-transform duration-200 group-hover:scale-105" />
            <span className="text-[20px] font-bold tracking-[-0.02em] leading-none">
              <span className="text-white">Taxi</span>
              <span className="text-[#5EE79C]">Ledger</span>
            </span>
          </a>

          {/* Center Links (Desktop) */}
          <div className="hidden md:flex items-center gap-1.5 lg:gap-3">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={
                    isActive
                      ? 'inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#9AF5B4] text-[#062018] text-[13.5px] font-semibold shadow-[0_4px_14px_rgba(154,245,180,0.3)] transition cursor-pointer'
                      : 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[13.5px] font-medium text-emerald-50/85 hover:text-[#9AF5B4] hover:bg-white/5 transition cursor-pointer'
                  }
                >
                  {item.id === 'home' && <Home className="w-3.5 h-3.5 stroke-[2.3]" />}
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Right CTA + Mobile Toggle */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenWalletModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#9AF5B4] hover:bg-[#AEF9C3] active:scale-[0.98] text-[#062018] text-[13px] sm:text-[13.5px] font-semibold shadow-[0_6px_18px_rgba(154,245,180,0.28)] transition cursor-pointer"
            >
              {shortAddress ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-[#0D6E41]" />
                  <span>{shortAddress}</span>
                </>
              ) : (
                <>
                  <Wallet className="w-4 h-4 stroke-[2.2]" />
                  <span>Connect Wallet</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-xl text-emerald-100 hover:bg-white/10 transition cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden mt-2 rounded-2xl p-3 bg-[#071D16]/95 backdrop-blur-lg border border-emerald-400/20 shadow-xl space-y-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? 'bg-[#9AF5B4] text-[#062018] font-semibold'
                      : 'text-emerald-50/90 hover:bg-white/10'
                  }`}
                >
                  {item.id === 'home' && <Home className="w-4 h-4" />}
                  {item.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </header>
  );
};
