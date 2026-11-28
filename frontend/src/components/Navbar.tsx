import React, { useState } from 'react';
import { Home, LayoutDashboard, LogIn, Menu, UserPlus, Wallet, X, CheckCircle2 } from 'lucide-react';
import { TaxiMark } from './Icons';

interface NavbarProps {
  activeSection: string;
  isAuthenticated: boolean;
  onNavigate: (sectionId: string) => void;
  onOpenDashboard: () => void;
  onOpenSignIn: () => void;
  onOpenSignUp: () => void;
  onOpenVerifyPage: () => void;
  walletAddress: string | null;
  onConnectWallet: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  isAuthenticated,
  onNavigate,
  onOpenDashboard,
  onOpenSignIn,
  onOpenSignUp,
  onOpenVerifyPage,
  walletAddress,
  onConnectWallet,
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
      onOpenVerifyPage();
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
          <div className="hidden md:flex items-center gap-1.5 lg:gap-2">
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

          {/* Right Auth & Wallet CTAs */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={onOpenDashboard}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[13px] font-bold transition cursor-pointer"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenSignIn}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-emerald-400/25 text-white text-[13px] font-semibold transition cursor-pointer"
                >
                  <LogIn className="w-3.5 h-3.5 text-[#9AF5B4]" />
                  <span>Sign In</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenSignUp}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B5FF43] hover:bg-[#c5ff66] text-[#001B18] text-[13px] font-bold transition cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Sign Up</span>
                </button>
              </>
            )}

            {shortAddress && (
              <button
                type="button"
                onClick={onConnectWallet}
                className="hidden xl:inline-flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/10 border border-emerald-400/25 text-white text-[12px] font-mono cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#63E99B]" />
                <span>{shortAddress}</span>
              </button>
            )}

            {!shortAddress && isAuthenticated && (
              <button
                type="button"
                onClick={onConnectWallet}
                className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-emerald-400/25 text-white text-[12.5px] font-semibold cursor-pointer"
              >
                <Wallet className="w-3.5 h-3.5 text-[#9AF5B4]" />
                <span>Connect Wallet</span>
              </button>
            )}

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
            {isAuthenticated ? (
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenDashboard();
                }}
                className="w-full flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#B5FF43] text-[#001B18] text-sm font-bold cursor-pointer"
              >
                <LayoutDashboard className="w-4 h-4" /> Open Dashboard
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSignIn();
                  }}
                  className="py-2.5 rounded-xl border border-emerald-400/25 text-white text-sm font-semibold cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenSignUp();
                  }}
                  className="py-2.5 rounded-xl bg-[#B5FF43] text-[#001B18] text-sm font-bold cursor-pointer"
                >
                  Sign Up
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};
