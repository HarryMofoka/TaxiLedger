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
    <div className="min-h-screen w-full bg-[#001B18] flex flex-col">
      {/* Full-Screen Edge-to-Edge Application Shell */}
      <div className="flex-1 flex min-h-screen w-full bg-[#001B18] overflow-hidden">
        <Sidebar
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <div className="flex-1 flex flex-col min-w-0 bg-[#001B18] min-h-screen">
          <Topbar
            onOpenMobileMenu={() => setMobileMenuOpen(true)}
            onOpenSearch={() => setSearchOpen(true)}
          />

          <main className="flex-1 overflow-y-auto tl-scroll p-4 lg:p-6">
            {children}
          </main>
        </div>
      </div>

      <GlobalSearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
      <ToastContainer />
    </div>
  );
};
