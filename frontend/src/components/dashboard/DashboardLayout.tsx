import React, { useState } from 'react';
import { GlobalSearchModal } from '../shared/GlobalSearchModal';
import { ToastContainer } from '../shared/ToastContainer';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ children }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <div className="min-h-screen w-full tl-app-backdrop lg:p-3 flex flex-col">
      {/* Main LittleBee Rounded Dark Forest Application Shell */}
      <div className="flex-1 flex min-h-screen lg:min-h-[calc(100vh-1.5rem)] lg:max-h-[calc(100vh-1.5rem)] w-full max-w-[1440px] mx-auto bg-[#001B18] lg:rounded-[20px] lg:border lg:border-[#1E473D]/80 lg:shadow-[0_28px_70px_-20px_rgba(0,14,11,0.8)] overflow-hidden">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0 bg-[#001B18]">
          <Topbar
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
          />

          <main className="flex-1 overflow-y-auto tl-scroll p-4 lg:p-5">
            {children}
          </main>
        </div>
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ToastContainer />
    </div>
  );
};
